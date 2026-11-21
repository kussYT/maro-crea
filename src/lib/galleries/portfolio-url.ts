import { lifeOfferings, proOfferings } from './offers'

export type PortfolioAudience = 'particuliers' | 'professionnels'

export function isPortfolioAudience(value: string | undefined | null): value is PortfolioAudience {
  return value === 'particuliers' || value === 'professionnels'
}

export function isPortfolioOffering(audience: PortfolioAudience | null, value: string | null | undefined): value is string {
  if (!value) return false
  const list =
    audience === 'professionnels' ? proOfferings : audience === 'particuliers' ? lifeOfferings : [...lifeOfferings, ...proOfferings]
  return list.some((item) => item.id === value)
}

export function portfolioHref(input: {
  categorie?: PortfolioAudience | null
  prestation?: string | null
  tri?: 'recents' | 'anciens'
}) {
  const params = new URLSearchParams()
  if (input.categorie) params.set('categorie', input.categorie)
  if (input.prestation && isPortfolioOffering(input.categorie ?? null, input.prestation)) {
    params.set('prestation', input.prestation)
  }
  if (input.tri === 'anciens') params.set('tri', 'anciens')
  const value = params.toString()
  return value ? `/realisations?${value}` : '/realisations'
}

export function returnToken(input: {
  categorie?: PortfolioAudience | null
  prestation?: string | null
  tri?: 'recents' | 'anciens'
}) {
  if (!input.categorie && !input.prestation && input.tri !== 'anciens') return null
  return [input.categorie ?? '', input.prestation && isPortfolioOffering(input.categorie ?? null, input.prestation) ? input.prestation : '', input.tri === 'anciens' ? 'anciens' : ''].join(':')
}

export function hrefFromToken(token: string | undefined) {
  if (typeof token !== 'string' || !token) return '/realisations'
  if (token.startsWith('univers:')) {
    const [, audience, offering] = token.split(':')
    if (!isPortfolioAudience(audience)) return '/realisations'
    const param = audience === 'particuliers' ? 'seance' : 'prestation'
    const query = isPortfolioOffering(audience, offering) ? `?${param}=${encodeURIComponent(offering)}` : ''
    return `/${audience}${query}#${audience === 'particuliers' ? 'galeries' : 'projets'}`
  }
  const [categorie, prestation, tri] = token.split(':')
  return portfolioHref({
    categorie: isPortfolioAudience(categorie) ? categorie : null,
    prestation: prestation || null,
    tri: tri === 'anciens' ? 'anciens' : 'recents',
  })
}

export function projectHref(slug: string, token: string | null) {
  if (!token) return `/realisations/${slug}`
  return `/realisations/${slug}?depuis=${encodeURIComponent(token)}`
}
