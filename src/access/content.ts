import type { Access, Where } from 'payload'

import { isAdmin, isStaff } from './roles'

export const staffOnly: Access = ({ req }) => isStaff(req.user)

export const adminOnly: Access = ({ req }) => isAdmin(req.user)

export function publishedRead(extra?: Where): Access {
  return ({ req }) => {
    if (isStaff(req.user)) return true
    const published: Where = {
      and: [
        { _status: { equals: 'published' } },
        { publicationAuthorized: { equals: true } },
        ...(extra ? [extra] : []),
      ],
    }
    return published
  }
}

export const visiblePublishedRead = publishedRead({ visible: { equals: true } })

export const editorialGlobalAccess = {
  read: () => true,
  readVersions: staffOnly,
  update: staffOnly,
}
