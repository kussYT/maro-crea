import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { publishedRead, staffOnly } from '../access/content'
import { publicationAuthorizedField, sortOrderField } from './fields'
import { assertMediaReady } from '../lib/guards'
import { syncPublicMedia } from '../lib/media'
import { asLoose, isPublishing, relationId, textOf, type Loose } from '../lib/records'
import { maxLength, optionalHttps } from '../lib/validation'

const prepareReference: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const next = { ...data } as Loose
  const previous = asLoose(originalDoc)
  if (!isPublishing(next, previous)) return next
  const name = textOf(next, previous, 'name')
  const alt = textOf(next, previous, 'alt')
  const link = textOf(next, previous, 'link')
  const logo = relationId(next.logo !== undefined ? next.logo : previous.logo)
  if (name.length < 1 || name.length > 80) throw new APIError('Le nom de la référence doit contenir 1 à 80 caractères.', 400)
  if (!logo) throw new APIError('Le logo de la référence est requis.', 400)
  if (alt.length < 1 || alt.length > 120) throw new APIError('Le texte alternatif du logo doit contenir 1 à 120 caractères.', 400)
  if (link && optionalHttps(link) !== true) throw new APIError('Le lien doit être une adresse https.', 400)
  if ((next.publicationAuthorized ?? previous.publicationAuthorized) !== true) {
    throw new APIError('La publication exige la confirmation des droits.', 400)
  }
  await assertMediaReady(req, [logo])
  return next
}

export const References: CollectionConfig = {
  slug: 'references',
  labels: { singular: 'Référence', plural: 'Références' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', '_status', 'sortOrder'],
    description: 'Aucune référence n’est préchargée.',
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
    beforeChange: [prepareReference],
    afterChange: [async ({ req }) => syncPublicMedia(req)],
    afterDelete: [async ({ req }) => syncPublicMedia(req)],
  },
  fields: [
    {
      name: 'name',
      label: 'Nom',
      type: 'text',
      required: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 80) {
          return 'Entre 1 et 80 caractères.'
        }
        return true
      },
    },
    { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
    { name: 'alt', label: 'Texte alternatif', type: 'text', validate: maxLength(120) },
    { name: 'link', label: 'Lien', type: 'text', validate: optionalHttps },
    publicationAuthorizedField(),
    sortOrderField(),
  ],
}
