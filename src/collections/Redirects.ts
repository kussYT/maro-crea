import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { adminOnly, staffOnly } from '../access/content'
import { assertRedirect } from '../lib/redirects'
import { asLoose, merged, type Loose } from '../lib/records'

const prepareRedirect: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const next = { ...data } as Loose
  if (req.context.skipRedirectGuard === true) return next
  const previous = asLoose(originalDoc)
  const fromPath = String(merged(next, previous, 'fromPath') ?? '')
  const toPath = String(merged(next, previous, 'toPath') ?? '')
  await assertRedirect(req, fromPath, toPath, originalDoc?.id)
  next.statusCode = 308
  next.reason = 'slug-change'
  return next
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Redirection', plural: 'Redirections' },
  admin: {
    useAsTitle: 'fromPath',
    defaultColumns: ['fromPath', 'toPath', 'statusCode', 'reason'],
    description: 'Écrites lors d’un changement de slug publié. Romane peut les lire, pas les modifier.',
  },
  access: {
    create: adminOnly,
    read: staffOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: { beforeChange: [prepareRedirect] },
  fields: [
    {
      name: 'fromPath',
      label: 'Ancien chemin',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'toPath',
      label: 'Nouveau chemin',
      type: 'text',
      required: true,
    },
    {
      name: 'statusCode',
      label: 'Code',
      type: 'number',
      defaultValue: 308,
      admin: { readOnly: true },
    },
    {
      name: 'reason',
      label: 'Raison',
      type: 'select',
      defaultValue: 'slug-change',
      options: [{ label: 'Changement de slug', value: 'slug-change' }],
      admin: { readOnly: true },
    },
  ],
}
