import type { Payload, PayloadRequest } from 'payload'

import { relationId, relationIds, type Loose } from './records'

export async function findAll(
  payload: Payload,
  collection: 'projects' | 'services' | 'references' | 'media' | 'categories' | 'testimonials' | 'redirects',
  where?: Loose,
  draft?: boolean,
): Promise<Loose[]> {
  const docs: Loose[] = []
  let page = 1
  for (;;) {
    const result = await payload.find({
      collection,
      depth: 0,
      draft: draft ?? false,
      limit: 100,
      overrideAccess: true,
      page,
      pagination: true,
      where: where as never,
    })
    docs.push(...(result.docs as unknown as Loose[]))
    if (!result.hasNextPage || page > 50) break
    page += 1
  }
  return docs
}

async function readGlobal(payload: Payload, slug: string, draft: boolean): Promise<Loose | null> {
  try {
    const doc = (await payload.findGlobal({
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

function add(ids: Set<string>, value: unknown) {
  const id = relationId(value)
  if (id) ids.add(id)
}

function addMany(ids: Set<string>, value: unknown) {
  for (const id of relationIds(value)) ids.add(id)
}

function galleryIds(project: Loose): string[] {
  if (!Array.isArray(project.gallery)) return []
  return project.gallery.flatMap((item) => relationIds(item && typeof item === 'object' ? (item as Loose).media : item))
}

export function mediaIdsOf(doc: Loose, kind: 'project' | 'service' | 'reference' | 'home' | 'about' | 'settings'): string[] {
  const ids = new Set<string>()
  if (kind === 'project') {
    add(ids, doc.cover)
    add(ids, doc.videoPoster)
    for (const id of galleryIds(doc)) ids.add(id)
  }
  if (kind === 'service') add(ids, doc.image)
  if (kind === 'reference') add(ids, doc.logo)
  if (kind === 'home') {
    add(ids, doc.heroImage)
    add(ids, doc.heroSecondary)
    add(ids, doc.contactImage)
  }
  if (kind === 'about') {
    add(ids, doc.portrait)
    add(ids, doc.visionImage)
  }
  if (kind === 'settings') add(ids, doc.shareImage)
  return [...ids]
}

function published(doc: Loose | null): doc is Loose {
  return Boolean(doc && doc._status === 'published' && doc.publicationAuthorized === true)
}

export async function publishedMediaIds(payload: Payload): Promise<Set<string>> {
  const ids = new Set<string>()
  const projects = await findAll(payload, 'projects', {
    and: [{ _status: { equals: 'published' } }, { publicationAuthorized: { equals: true } }],
  })
  for (const project of projects) {
    for (const id of mediaIdsOf(project, 'project')) ids.add(id)
  }

  const services = await findAll(payload, 'services', {
    and: [
      { _status: { equals: 'published' } },
      { publicationAuthorized: { equals: true } },
      { visible: { equals: true } },
    ],
  })
  for (const service of services) add(ids, service.image)

  const references = await findAll(payload, 'references', {
    and: [{ _status: { equals: 'published' } }, { publicationAuthorized: { equals: true } }],
  })
  for (const reference of references) add(ids, reference.logo)

  const testimonials = await findAll(payload, 'testimonials', {
    and: [{ _status: { equals: 'published' } }, { publicationAuthorized: { equals: true } }],
  })
  for (const item of testimonials) add(ids, item.image)

  const globals: Array<{ slug: string; kind: 'home' | 'about' | 'settings' }> = [
    { slug: 'home', kind: 'home' },
    { slug: 'about', kind: 'about' },
    { slug: 'site-settings', kind: 'settings' },
  ]
  for (const global of globals) {
    const doc = await readGlobal(payload, global.slug, false)
    if (!published(doc)) continue
    for (const id of mediaIdsOf(doc, global.kind)) ids.add(id)
  }
  return ids
}

export async function syncPublicMedia(req: PayloadRequest): Promise<void> {
  if (req.context.skipMediaSync) return
  const ids = await publishedMediaIds(req.payload)
  const media = await findAll(req.payload, 'media')
  for (const doc of media) {
    const id = relationId(doc.id)
    if (!id) continue
    const alt = typeof doc.alt === 'string' ? doc.alt.trim() : ''
    const usable = doc.rightsConfirmed === true && (doc.decorative === true || alt.length > 0)
    const shouldPublic = ids.has(id) && usable
    const next = shouldPublic ? 'public' : 'private'
    if (doc.distribution === next) continue
    await req.payload.update({
      collection: 'media',
      id: doc.id as never,
      context: { mediaSync: true, skipMediaSync: true },
      depth: 0,
      overrideAccess: true,
      data: { distribution: next },
    })
  }
}
