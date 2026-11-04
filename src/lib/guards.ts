import { APIError, type PayloadRequest } from 'payload'

import { findAll, mediaIdsOf } from './media'
import { relationId, type Loose } from './records'

const globalLabels: Record<string, string> = {
  home: 'Accueil',
  about: 'À propos',
  'site-settings': 'Réglages du site',
}

function statusLabel(doc: Loose): string {
  return doc._status === 'published' ? 'publié' : 'brouillon'
}

function titleOf(doc: Loose, fallback: string): string {
  const title = doc.title ?? doc.name ?? doc.displayName
  return typeof title === 'string' && title.trim() ? title.trim() : fallback
}

async function readGlobal(req: PayloadRequest, slug: string, draft: boolean): Promise<Loose | null> {
  try {
    const doc = (await req.payload.findGlobal({
      slug: slug as never,
      depth: 0,
      draft,
      overrideAccess: true,
    })) as Loose
    if (!doc || Object.keys(doc).length === 0) return null
    return doc
  } catch {
    return null
  }
}

export async function mediaUsageLabels(req: PayloadRequest, mediaId: string): Promise<string[]> {
  const labels = new Set<string>()
  const remember = (label: string) => labels.add(label)

  for (const draft of [false, true]) {
    const projects = await findAll(req.payload, 'projects', undefined, draft)
    for (const project of projects) {
      if (mediaIdsOf(project, 'project').includes(mediaId)) {
        remember(`Projet « ${titleOf(project, 'sans titre')} » (${statusLabel(project)})`)
      }
    }
    const services = await findAll(req.payload, 'services', undefined, draft)
    for (const service of services) {
      if (mediaIdsOf(service, 'service').includes(mediaId)) {
        remember(`Prestation « ${titleOf(service, 'sans nom')} » (${statusLabel(service)})`)
      }
    }
    const testimonials = await findAll(req.payload, 'testimonials', undefined, draft)
    for (const item of testimonials) {
      if (relationId(item.image) === mediaId) {
        remember(`Témoignage « ${titleOf(item, 'sans nom')} » (${statusLabel(item)})`)
      }
    }
    const references = await findAll(req.payload, 'references', undefined, draft)
    for (const reference of references) {
      if (mediaIdsOf(reference, 'reference').includes(mediaId)) {
        remember(`Référence « ${titleOf(reference, 'sans nom')} » (${statusLabel(reference)})`)
      }
    }
    for (const [slug, label] of Object.entries(globalLabels)) {
      const doc = await readGlobal(req, slug, draft)
      if (!doc) continue
      const kind = slug === 'home' ? 'home' : slug === 'about' ? 'about' : 'settings'
      if (mediaIdsOf(doc, kind).includes(mediaId)) remember(`${label} (${statusLabel(doc)})`)
    }
  }
  return [...labels]
}

export async function refuseMediaDelete(req: PayloadRequest, id: unknown): Promise<void> {
  const mediaId = relationId(id)
  if (!mediaId) return
  const labels = await mediaUsageLabels(req, mediaId)
  if (labels.length === 0) return
  const shown = labels.slice(0, 20).join(' ; ')
  const more = labels.length > 20 ? ' ; et d’autres contenus' : ''
  throw new APIError(`Ce média est utilisé : ${shown}${more}. Retirez-le avant de le supprimer.`, 400)
}

export async function refuseCategoryDelete(req: PayloadRequest, id: unknown): Promise<void> {
  const categoryId = relationId(id)
  if (!categoryId) return
  const labels = new Set<string>()
  for (const draft of [false, true]) {
    const projects = await findAll(req.payload, 'projects', undefined, draft)
    for (const project of projects) {
      if (relationId(project.category) === categoryId) {
        labels.add(`Projet « ${titleOf(project, 'sans titre')} » (${statusLabel(project)})`)
      }
    }
  }
  if (labels.size === 0) return
  throw new APIError(
    `Cette catégorie est utilisée : ${[...labels].slice(0, 20).join(' ; ')}. Réaffectez ces projets avant de la supprimer.`,
    400,
  )
}

export async function assertMediaReady(req: PayloadRequest, ids: string[]): Promise<void> {
  const unique = [...new Set(ids)]
  if (unique.length === 0) return
  const docs = await findAll(req.payload, 'media', { id: { in: unique } })
  const byId = new Map(docs.map((doc) => [relationId(doc.id), doc]))
  const problems: string[] = []
  for (const id of unique) {
    const doc = byId.get(id)
    const name = doc ? titleOf({ title: doc.filename ?? doc.alt }, id) : id
    if (!doc) {
      problems.push(name)
      continue
    }
    const alt = typeof doc.alt === 'string' ? doc.alt.trim() : ''
    if (doc.decorative !== true && alt.length === 0) problems.push(`${name} (texte alternatif manquant)`)
    else if (doc.rightsConfirmed !== true) problems.push(`${name} (droits non confirmés)`)
  }
  if (problems.length > 0) {
    throw new APIError(`Publication refusée : ${problems.join(' ; ')}.`, 400)
  }
}
