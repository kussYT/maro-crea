import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { isAdmin, isStaff } from '../access/roles'

const lockRole: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  const next = { ...data }
  const existing = await req.payload.count({
    collection: 'users',
    overrideAccess: true,
  })

  if (operation === 'create' && existing.totalDocs === 0) {
    next.role = 'admin'
    return next
  }

  if (!isAdmin(req.user)) {
    next.role = operation === 'update' ? originalDoc?.role : 'editor'
  }

  return next
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Compte',
    plural: 'Comptes',
  },
  auth: true,
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
    hidden: ({ user }) => !isAdmin(user),
  },
  access: {
    admin: ({ req }) => isStaff(req.user),
    create: async ({ req }) => {
      if (isAdmin(req.user)) return true
      const existing = await req.payload.count({
        collection: 'users',
        overrideAccess: true,
      })
      return existing.totalDocs === 0
    },
    read: ({ req }) => isAdmin(req.user),
    update: ({ req }) => isAdmin(req.user),
    delete: ({ req }) => isAdmin(req.user),
  },
  hooks: {
    beforeChange: [lockRole],
  },
  fields: [
    {
      name: 'name',
      label: 'Nom',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      label: 'Rôle',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'VersaTech', value: 'admin' },
        { label: 'Romane', value: 'editor' },
      ],
      access: {
        create: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
      admin: {
        description:
          'Seul un compte VersaTech peut attribuer un rôle. Le premier compte local devient VersaTech.',
      },
    },
  ],
}
