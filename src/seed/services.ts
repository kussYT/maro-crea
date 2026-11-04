import type { Payload } from 'payload'

import { serviceSeed } from './service-keys'

export async function seedServices(payload: Payload): Promise<void> {
  try {
    for (const item of serviceSeed) {
      const existing = await payload.find({
        collection: 'services',
        depth: 0,
        draft: true,
        limit: 1,
        overrideAccess: true,
        where: { key: { equals: item.key } },
      })
      if (existing.docs.length > 0) continue
      await payload.create({
        collection: 'services',
        draft: true,
        overrideAccess: true,
        data: {
          name: item.name,
          key: item.key,
          audience: item.audience,
          promise: '',
          shortDescription: '',
          pricingMode: 'masque',
          pricingValue: '',
          visible: false,
          publicationAuthorized: false,
          sortOrder: item.sortOrder,
          _status: 'draft',
        },
      })
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (/no such table|does not exist|SQLITE_ERROR/i.test(message)) return
    throw error
  }
}
