import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { getPayload } from 'payload'
import config from '../src/payload.config'

type Series = {
  slug: string
  title: string
  offering: 'grossesse' | 'famille' | 'evenements'
  photos: Array<{ file: string; alt: string }>
}

const manifest = process.argv[2]
if (!manifest) throw new Error('Indiquez le chemin du manifeste des galeries.')
const series = JSON.parse(await readFile(manifest, 'utf8')) as Series[]
const payload = await getPayload({ config })

try {
  for (const entry of series) {
    const existing = await payload.find({
      collection: 'projects',
      where: { slug: { equals: entry.slug } },
      draft: true,
      limit: 1,
    })
    if (existing.totalDocs > 0) {
      console.log(`Déjà présent : ${entry.slug}`)
      continue
    }
    if (entry.photos.length < 2 || entry.photos.length > 40) {
      throw new Error(`Nombre d’images invalide : ${entry.slug}`)
    }
    const gallery = []
    for (const photo of entry.photos) {
      const filePath = path.resolve(path.dirname(manifest), photo.file)
      const matching = await payload.find({
        collection: 'media',
        where: { filename: { equals: path.basename(filePath) } },
        limit: 1,
      })
      const media = matching.docs[0] ?? await payload.create({
        collection: 'media',
        filePath,
        data: { alt: photo.alt, rightsConfirmed: false, distribution: 'private' },
      })
      gallery.push({ media: media.id })
    }
    await payload.create({
      collection: 'projects',
      draft: true,
      data: {
        title: entry.title,
        slug: entry.slug,
        audience: 'particuliers',
        offerings: [entry.offering],
        formats: ['photo'],
        cover: gallery[0].media,
        gallery,
        publicationAuthorized: false,
      },
    })
    console.log(`Brouillon créé : ${entry.slug} (${gallery.length} images)`)
  }
} finally {
  await payload.db.destroy?.()
}
