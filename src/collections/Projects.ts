import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionBeforeValidateHook,
  CollectionConfig,
} from 'payload'
import { APIError } from 'payload'

import { publishedRead, staffOnly } from '../access/content'
import { audienceField, publicationAuthorizedField, seoFields, sortOrderField } from './fields'
import { assertMediaReady } from '../lib/guards'
import { syncPublicMedia } from '../lib/media'
import { asLoose, isPublishing, merged, relationId, relationIds, textOf, type Loose } from '../lib/records'
import { removeRedirectsTo, writeSlugRedirect } from '../lib/redirects'
import { offeringOptions } from '../lib/galleries/offers'
import { maxLength, optionalHttps, projectPath, validateSlug } from '../lib/validation'

function slugify(value: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')
  return slug || 'realisation'
}

const fillSlug: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!data) return data
  const current = typeof data.slug === 'string' ? data.slug.trim() : ''
  if (current) return data
  const title = typeof data.title === 'string' && data.title.trim() ? data.title : ''
  if (!title) return data
  const base = slugify(title)
  let candidate = base
  for (let index = 2; index < 20; index += 1) {
    const existing = await req.payload.find({
      collection: 'projects',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: { slug: { equals: candidate } },
    })
    const found = existing.docs[0]
    if (!found || String(found.id) === String(originalDoc?.id ?? '')) break
    candidate = `${base}-${index}`.replace(/-+$/g, '').slice(0, 80)
  }
  data.slug = candidate
  return data
}

function galleryMediaIds(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    return relationIds((item as Loose).media)
  })
}

const prepareProject: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const next = { ...data } as Loose
  const previous = asLoose(originalDoc)
  if (previous._status === 'published' && typeof previous.slug === 'string') {
    ;(req.context as Record<string, unknown>).previousPublishedSlug = previous.slug
  }
  if (!isPublishing(next, previous)) return next

  const title = textOf(next, previous, 'title')
  const slug = textOf(next, previous, 'slug')
  const summary = textOf(next, previous, 'summary')
  const audience = merged(next, previous, 'audience')
  const category = relationId(merged(next, previous, 'category'))
  const cover = relationId(merged(next, previous, 'cover'))
  const gallery = merged(next, previous, 'gallery')
  const galleryIds = galleryMediaIds(gallery)
  const year = merged(next, previous, 'year')
  const videoUrl = textOf(next, previous, 'videoUrl')
  const poster = relationId(merged(next, previous, 'videoPoster'))

  const story = textOf(next, previous, 'story')
  if (title.length < 1 || title.length > 120) throw new APIError('Le titre doit contenir 1 à 120 caractères.', 400)
  if (validateSlug(slug) !== true) throw new APIError('Le slug du projet est invalide.', 400)
  if (summary.length > 280) throw new APIError('Le résumé doit contenir au maximum 280 caractères.', 400)
  if (story.length > 4000) throw new APIError('La description complète doit contenir au maximum 4000 caractères.', 400)
  if (audience !== 'particuliers' && audience !== 'professionnels') throw new APIError('Choisissez Particuliers ou Professionnels.', 400)
  if (!cover) throw new APIError('L’image de couverture est requise pour publier.', 400)
  if (galleryIds.length > 40) throw new APIError('La galerie est limitée à 40 images.', 400)
  if (year != null && year !== '') {
    const numeric = typeof year === 'number' ? year : Number(year)
    const max = new Date().getFullYear() + 1
    if (!Number.isInteger(numeric) || numeric < 1990 || numeric > max) {
      throw new APIError(`L’année doit être un entier entre 1990 et ${max}.`, 400)
    }
  }
  if (videoUrl && optionalHttps(videoUrl) !== true) throw new APIError('L’URL vidéo doit être une adresse https.', 400)
  if ((next.publicationAuthorized ?? previous.publicationAuthorized) !== true) {
    throw new APIError('La publication exige la confirmation des droits.', 400)
  }

  if (category) {
    const categoryDoc = await req.payload.findByID({
      collection: 'categories',
      id: category,
      depth: 0,
      draft: false,
      overrideAccess: true,
    })
    const categoryAudiences = Array.isArray(categoryDoc.audiences) ? categoryDoc.audiences : []
    if (categoryDoc._status !== 'published' || categoryDoc.publicationAuthorized !== true || categoryDoc.visible !== true) {
      throw new APIError('La catégorie doit être publiée et visible.', 400)
    }
    if (!categoryAudiences.includes(audience)) {
      throw new APIError('La catégorie n’accepte pas l’audience de ce projet.', 400)
    }
  }

  await assertMediaReady(req, [cover, ...galleryIds, ...(poster ? [poster] : [])])
  return next
}

const afterProjectChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  const previousSlug = (req.context as Record<string, unknown>).previousPublishedSlug
  const slug = typeof doc.slug === 'string' ? doc.slug : ''
  if (doc._status === 'published' && typeof previousSlug === 'string' && previousSlug !== slug && slug) {
    await writeSlugRedirect(req, previousSlug, slug)
  }
  if (doc._status !== 'published' && slug) {
    await removeRedirectsTo(req, projectPath(slug))
    if (typeof previousSlug === 'string' && previousSlug !== slug) {
      await removeRedirectsTo(req, projectPath(previousSlug))
    }
  }
  await syncPublicMedia(req)
}

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Réalisation', plural: 'Réalisations' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'audience', 'offerings', '_status', 'featured', 'sortOrder'],
    description:
      'Ajoutez une réalisation : un titre, Particuliers ou Professionnels, la prestation, la couverture, puis les photographies. Glissez les images pour les remettre dans l’ordre. Enregistrez en brouillon, puis publiez. Le maximum technique est 40 images.',
    preview: (doc) => {
      const slug = typeof doc?.slug === 'string' ? doc.slug : ''
      if (!slug) return null
      const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
      return `${base}/apercu?path=${encodeURIComponent(`/realisations/${slug}`)}`
    },
  },
  versions: { drafts: true },
  access: {
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
    readVersions: staffOnly,
    read: publishedRead(),
  },
  hooks: {
    beforeValidate: [fillSlug],
    beforeChange: [prepareProject],
    afterChange: [afterProjectChange],
    afterDelete: [
      async ({ doc, req }) => {
        if (typeof doc?.slug === 'string') await removeRedirectsTo(req, projectPath(doc.slug))
        await syncPublicMedia(req)
      },
    ],
  },
  fields: [
    {
      name: 'title',
      label: 'Titre du projet',
      type: 'text',
      required: true,
      admin: { description: 'Le nom affiché sur le site, par exemple le sujet de la séance ou de la collaboration.' },
      validate: (value: unknown) => {
        if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 120) {
          return 'Entre 1 et 120 caractères.'
        }
        return true
      },
    },
    {
      name: 'slug',
      label: 'Adresse de la page',
      type: 'text',
      required: true,
      admin: { description: 'Laissez vide : elle est créée à partir du titre. Modifiez-la seulement si elle est déjà utilisée.' },
      unique: true,
      index: true,
      validate: validateSlug,
    },
    {
      ...publicationAuthorizedField(),
      admin: {
        description: 'Cochez cette case au moment de publier, pour confirmer que vous avez le droit d’utiliser ces images. Elle n’apparaît pas sur le site.',
      },
    },
    {
      ...audienceField(),
      admin: { description: 'Particuliers ou Professionnels. Ce choix alimente les filtres du portfolio.' },
    },
    {
      name: 'offerings',
      label: 'Prestation',
      type: 'select',
      hasMany: true,
      options: offeringOptions,
      admin: {
        description:
          'Facultatif. Mariage, grossesse, photographie… Une réalisation peut en avoir plusieurs. Sans choix, elle reste visible dans « Toutes ».',
      },
    },
    {
      name: 'category',
      label: 'Série',
      type: 'relationship',
      relationTo: 'categories',
      admin: { description: 'Facultatif. Le filtre public utilise Particuliers / Professionnels, pas cette série.' },
    },
    {
      name: 'formats',
      label: 'Format',
      type: 'select',
      admin: { description: 'Facultatif. Photo, vidéo, drone ou contenu. La prestation (mariage, famille…) se choisit au-dessus.' },
      hasMany: true,
      options: [
        { label: 'Photo', value: 'photo' },
        { label: 'Vidéo', value: 'video' },
        { label: 'Drone', value: 'drone' },
        { label: 'Contenu', value: 'contenu' },
      ],
    },
    {
      name: 'summary',
      label: 'Description courte',
      type: 'textarea',
      validate: maxLength(280),
      admin: { description: 'Facultatif. Quelques lignes affichées sur la page du projet.' },
    },
    {
      name: 'story',
      label: 'Description complète',
      type: 'textarea',
      validate: maxLength(4000),
      admin: { description: 'Facultatif. Le texte plus long de la page du projet. Laissez vide s’il n’y a rien à ajouter.' },
    },
    {
      name: 'clientLabel',
      label: 'Libellé client',
      type: 'text',
      validate: maxLength(120),
      admin: { description: 'Affiché seulement s’il est rempli.' },
    },
    {
      name: 'location',
      label: 'Lieu',
      type: 'text',
      validate: maxLength(120),
    },
    {
      name: 'year',
      label: 'Année du projet',
      type: 'number',
      admin: { description: 'Facultatif.' },
      validate: (value: unknown) => {
        if (value == null || value === '') return true
        const year = typeof value === 'number' ? value : Number(value)
        const max = new Date().getFullYear() + 1
        if (!Number.isInteger(year) || year < 1990 || year > max) return `Entier entre 1990 et ${max}.`
        return true
      },
    },
    {
      name: 'cover',
      label: 'Image de couverture',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Obligatoire pour publier. C’est la photographie de la grille.' },
    },
    {
      name: 'gallery',
      label: 'Galerie',
      type: 'array',
      maxRows: 40,
      labels: { singular: 'Image', plural: 'Images' },
      admin: {
        description: 'Importez plusieurs photographies et glissez-les pour choisir leur ordre. Cet ordre est celui de la galerie publique.',
      },
      fields: [
        {
          name: 'media',
          label: 'Média',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          label: 'Légende',
          type: 'text',
          validate: maxLength(180),
        },
      ],
    },
    {
      name: 'services',
      label: 'Prestations',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      admin: { hidden: true },
    },
    {
      name: 'videoUrl',
      label: 'URL vidéo',
      type: 'text',
      validate: optionalHttps,
      admin: { description: 'Enregistrée, non affichée tant qu’un fournisseur n’est pas allowlisté.' },
    },
    {
      name: 'videoPoster',
      label: 'Image vidéo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'featured',
      label: 'Mettre en avant sur l’accueil',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'La réalisation publiée peut aussi apparaître dans la sélection de la page d’accueil.' },
    },
    sortOrderField(),
    ...seoFields(),
  ],
}
