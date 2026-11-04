import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { publishedRead, staffOnly } from '../access/content'
import { publicationAuthorizedField, sortOrderField, visibleField } from './fields'
import { refuseCategoryDelete } from '../lib/guards'
import { asLoose, isPublishing, merged, textOf, type Loose } from '../lib/records'
import { validateSlug } from '../lib/validation'

const prepareCategory: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const next = { ...data } as Loose
  const previous = asLoose(originalDoc)
  if (!isPublishing(next, previous)) return next
  const name = textOf(next, previous, 'name')
  const slug = textOf(next, previous, 'slug')
  const audiences = merged(next, previous, 'audiences')
  if (name.length < 1 || name.length > 40) throw new APIError('Le nom de la catégorie doit contenir 1 à 40 caractères.', 400)
  if (validateSlug(slug) !== true) throw new APIError('Le slug de la catégorie est invalide.', 400)
  if (!Array.isArray(audiences) || audiences.length === 0) {
    throw new APIError('La catégorie doit accepter au moins une audience.', 400)
  }
  if ((next.publicationAuthorized ?? previous.publicationAuthorized) !== true) {
    throw new APIError('La publication exige la confirmation des droits.', 400)
  }
  return next
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Catégorie', plural: 'Catégories' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'audiences', 'visible', '_status', 'sortOrder'],
    description: 'Aucune catégorie n’est préchargée. Elles suivent les premières séries réelles.',
  },
  versions: { drafts: true },
  access: {
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
    readVersions: staffOnly,
    read: publishedRead({ visible: { equals: true } }),
  },
  hooks: {
    beforeChange: [prepareCategory],
    beforeDelete: [async ({ id, req }) => refuseCategoryDelete(req, id)],
  },
  fields: [
    {
      name: 'name',
      label: 'Nom',
      type: 'text',
      required: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 40) {
          return 'Entre 1 et 40 caractères.'
        }
        return true
      },
    },
    {
      name: 'slug',
      label: 'Slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: validateSlug,
    },
    {
      name: 'audiences',
      label: 'Audiences',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Particuliers', value: 'particuliers' },
        { label: 'Professionnels', value: 'professionnels' },
      ],
    },
    sortOrderField(),
    visibleField(),
    publicationAuthorizedField(),
  ],
}
