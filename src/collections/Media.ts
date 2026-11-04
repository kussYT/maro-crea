import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { isAdmin, isStaff } from '../access/roles'
import { refuseMediaDelete } from '../lib/guards'
import { uploadsDir } from '../lib/paths'
import { asLoose, type Loose } from '../lib/records'
import { maxLength } from '../lib/validation'

const FILE_LIMIT = 25 * 1024 * 1024

const prepareMedia: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const next = { ...data } as Loose
  const previous = asLoose(originalDoc)
  if (typeof req.file?.size === 'number' && req.file.size > FILE_LIMIT) {
    throw new APIError('Fichier trop lourd. Le maximum local est de 25 Mo.', 400)
  }
  if (next.decorative === true) next.alt = ''
  const alt = typeof next.alt === 'string' ? next.alt : previous.alt
  if (typeof alt === 'string' && alt.length > 180) {
    throw new APIError('Le texte alternatif dépasse 180 caractères.', 400)
  }
  const syncing = req.context.mediaSync === true
  if (!syncing && !isAdmin(req.user)) {
    next.distribution = previous.distribution === 'public' ? 'public' : 'private'
  }
  const rights = next.rightsConfirmed ?? previous.rightsConfirmed
  if (rights !== true) next.distribution = 'private'
  return next
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  access: {
    create: ({ req }) => isStaff(req.user),
    read: ({ req }) => {
      if (isStaff(req.user)) return true
      return { distribution: { equals: 'public' } }
    },
    update: ({ req }) => isStaff(req.user),
    delete: ({ req }) => isStaff(req.user),
  },
  admin: {
    description: 'Les fichiers restent privés tant qu’un contenu publié et autorisé ne les utilise pas.',
  },
  upload: {
    staticDir: uploadsDir(),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    filesRequiredOnCreate: true,
    focalPoint: true,
    adminThumbnail: 'small',
    imageSizes: [
      { name: 'small', width: 480, withoutEnlargement: true, formatOptions: { format: 'webp' } },
      { name: 'card', width: 960, withoutEnlargement: true, formatOptions: { format: 'webp' } },
      { name: 'large', width: 1600, withoutEnlargement: true, formatOptions: { format: 'webp' } },
    ],
  },
  hooks: {
    beforeChange: [prepareMedia],
    beforeDelete: [async ({ id, req }) => refuseMediaDelete(req, id)],
  },
  fields: [
    {
      name: 'alt',
      label: 'Texte alternatif',
      type: 'text',
      validate: maxLength(180),
      admin: {
        description: 'Obligatoire pour publier une image informative. Laisser vide si l’image est décorative.',
      },
    },
    {
      name: 'decorative',
      label: 'Image décorative',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Une image décorative n’est pas informative et n’a pas de texte alternatif.',
      },
    },
    {
      name: 'caption',
      label: 'Légende',
      type: 'text',
      validate: maxLength(180),
    },
    {
      name: 'credit',
      label: 'Crédit',
      type: 'text',
      validate: maxLength(120),
    },
    {
      name: 'distribution',
      label: 'Diffusion',
      type: 'select',
      defaultValue: 'private',
      options: [
        { label: 'Privée', value: 'private' },
        { label: 'Publique', value: 'public' },
      ],
      access: {
        create: ({ req }) => isAdmin(req.user) || req.context.mediaSync === true,
        update: ({ req }) => isAdmin(req.user) || req.context.mediaSync === true,
      },
      admin: {
        description:
          'Privée par défaut. Elle devient publique quand un contenu publié l’utilise et que les droits sont confirmés. Une correction manuelle est réalignée à la prochaine publication.',
      },
    },
    {
      name: 'rightsConfirmed',
      label: 'Droits confirmés',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Requis avant qu’un contenu publié puisse utiliser ce fichier.',
      },
    },
  ],
}
