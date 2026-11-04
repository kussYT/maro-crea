'use server'

import { loadPortfolio, type PublicProjectCard } from '@/lib/content/public'

export async function moreProjects(input: {
  audience: 'particuliers' | 'professionnels' | null
  offering: string | null
  sort: 'recents' | 'anciens'
  page: number
}): Promise<{ projects: PublicProjectCard[]; total: number }> {
  const audience = input.audience === 'particuliers' || input.audience === 'professionnels' ? input.audience : null
  const sort = input.sort === 'anciens' ? 'anciens' : 'recents'
  const offering = typeof input.offering === 'string' && input.offering.length > 0 && input.offering.length < 40 ? input.offering : null
  const page = Number.isInteger(input.page) && input.page > 1 && input.page < 100 ? input.page : 1
  const result = await loadPortfolio({ audience, offering, sort, page })
  return { projects: result.projects, total: result.total }
}
