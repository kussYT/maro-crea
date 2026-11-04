import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { publishedRead, staffOnly } from '../access/content'
import { audienceField, publicationAuthorizedField, sortOrderField } from './fields'
import { assertMediaReady } from '../lib/guards'
import { syncPublicMedia } from '../lib/media'
import { asLoose, isPublishing, relationId, textOf, type Loose } from '../lib/records'
import { maxLength, optionalHttps } from '../lib/validation'

const prepareTestimonial: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const next = { ...data } as Loose
  const previous = asLoose(originalDoc)
  if (!isPublishing(next, previous)) return next
  const name = textOf(next, previous, 'displayName')
  const quote = textOf(next, previous, 'quote')
  const detail = textOf(next, previous, 'detail')
  const serviceLabel = textOf(next, previous, 'serviceLabel')
  const audience = next.audience ?? previous.audience
  const sourceUrl = textOf(next, previous, 'sourceUrl')
  const rating = next.rating ?? previous.rating
  const image = relationId(next.image !== undefined ? next.image : previous.image)
  if (name.length < 1 || name.length > 80) throw new APIError('Le nom affiché doit contenir 1 à 80 caractères.', 400)
  if (quote.length < 1 || quote.length > 600) throw new APIError('La citation doit contenir 1 à 600 caractères.', 400)
  if (detail.length > 500) throw new APIError('Le texte complémentaire doit contenir au plus 500 caractères.', 400)
  if (serviceLabel.length > 80) throw new APIError('La prestation doit contenir au plus 80 caractères.', 400)
  if (!['particuliers', 'professionnels', 'toutes'].includes(String(audience))) {
    throw new APIError('L’audience du témoignage est requise.', 400)
  }
  if (sourceUrl && optionalHttps(sourceUrl) !== true) throw new APIError('L’URL source doit être une adresse https.', 400)
  if (rating != null && rating !== '') {
    const numeric = typeof rating === 'number' ? rating : Number(rating)
    if (!Number.isInteger(numeric) || numeric < 1 || numeric > 5) {
      throw new APIError('La note doit être un entier de 1 à 5, seulement si la source la contient.', 400)
    }
  }
  if ((next.publicationAuthorized ?? previous.publicationAuthorized) !== true) {
    throw new APIError('La publication exige la confirmation des droits.', 400)
  }
  if (image) await assertMediaReady(req, [image])
  return next
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Témoignage', plural: 'Témoignages' },
  admin: {
    useAsTitle: 'displayName',
    defaultColumns: ['displayName', 'audience', 'featured', '_status', 'sortOrder'],
    description: 'Aucun témoignage n’est préchargé. La note n’est saisie que si la source la contient.',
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
    beforeChange: [prepareTestimonial],
    afterChange: [async ({ req }) => syncPublicMedia(req)],
    afterDelete: [async ({ req }) => syncPublicMedia(req)],
  },
  fields: [
    {
      name: 'displayName',
      label: 'Nom affiché',
      type: 'text',
      required: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 80) {
          return 'Entre 1 et 80 caractères.'
        }
        return true
      },
    },
    { name: 'company', label: 'Entreprise', type: 'text', validate: maxLength(80) },
    audienceField(true),
    {
      name: 'quote',
      label: 'Citation',
      type: 'textarea',
      validate: maxLength(600),
      admin: { description: 'La phrase mise en grand. Le développement éventuel va dans le texte complémentaire.' },
    },
    { name: 'detail', label: 'Texte complémentaire', type: 'textarea', validate: maxLength(500) },
    {
      name: 'serviceLabel',
      label: 'Prestation',
      type: 'text',
      validate: maxLength(80),
      admin: { description: 'Nature de la séance ou de la prestation, affichée sous le nom.' },
    },
    {
      name: 'image',
      label: 'Photographie',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Facultative. Visuel de la prestation, pas un portrait attribué au client sans lien établi.' },
    },
    { name: 'sourceLabel', label: 'Source', type: 'text', validate: maxLength(80) },
    { name: 'sourceUrl', label: 'URL source', type: 'text', validate: optionalHttps },
    {
      name: 'rating',
      label: 'Note',
      type: 'number',
      min: 1,
      max: 5,
      admin: { description: 'Laisser vide s’il n’existe pas de note dans la source. Aucune moyenne n’est calculée.' },
    },
    publicationAuthorizedField(),
    {
      name: 'project',
      label: 'Projet',
      type: 'relationship',
      relationTo: 'projects',
    },
    { name: 'featured', label: 'Mis en avant', type: 'checkbox', defaultValue: false },
    sortOrderField(),
  ],
}
