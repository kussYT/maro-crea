import { getPayloadClient } from '@/lib/payload'
import { optionalHttps } from '@/lib/validation'

type Loose = Record<string, unknown>

export type PublicImage = {
  src: string
  srcSet: string
  alt: string
  width: number | null
  height: number | null
  focalX: number | null
  focalY: number | null
}

export type PublicProjectCard = {
  id: string
  title: string
  slug: string
  summary: string | null
  audience: 'particuliers' | 'professionnels' | null
  category: { name: string; slug: string } | null
  formats: string[]
  offerings: string[]
  illustrative: boolean
  cover: PublicImage | null
}

export type PublicService = {
  id: string
  key: string
  name: string
  audience: 'particuliers' | 'professionnels'
  promise: string
  shortDescription: string
  benefits: string[]
  included: string[]
  options: string[]
  terms: string | null
  price: string | null
  image: PublicImage | null
  contactHref: string
}

export type PublicTestimonial = {
  id: string
  displayName: string
  company: string | null
  quote: string
  detail: string | null
  serviceLabel: string | null
  image: PublicImage | null
  rating: number | null
  sourceLabel: string | null
  sourceUrl: string | null
}

export type PublicReference = {
  id: string
  name: string
  alt: string
  href: string | null
  logo: PublicImage | null
}

export type HomeContent = {
  promise: string | null
  intro: string | null
  hero: PublicImage | null
  heroSecondary: PublicImage | null
  particuliersTitle: string
  particuliersText: string | null
  professionnelsTitle: string
  professionnelsText: string | null
  featuredProjects: PublicProjectCard[]
  references: PublicReference[]
  testimonials: PublicTestimonial[]
  aboutTeaser: string | null
  contactInvitation: string | null
  contactImage: PublicImage | null
  seoTitle: string | null
  seoDescription: string | null
}

const emptyHome: HomeContent = {
  promise: null,
  intro: null,
  hero: null,
  heroSecondary: null,
  particuliersTitle: 'Particuliers',
  particuliersText: null,
  professionnelsTitle: 'Professionnels',
  professionnelsText: null,
  featuredProjects: [],
  references: [],
  testimonials: [],
  aboutTeaser: null,
  contactInvitation: null,
  contactImage: null,
  seoTitle: null,
  seoDescription: null,
}

function text(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function lines(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const line = text((item as Loose).text)
    return line ? [line] : []
  })
}

function numberOf(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export function imageOf(value: unknown, allowPrivate = false): PublicImage | null {
  if (!value || typeof value !== 'object') return null
  const media = value as Loose
  if (!allowPrivate && media.distribution !== 'public') return null
  const sizes = media.sizes && typeof media.sizes === 'object' ? (media.sizes as Loose) : {}
  const variants = ['small', 'card', 'large'].flatMap((name) => {
    const size = sizes[name]
    if (!size || typeof size !== 'object') return []
    const item = size as Loose
    if (typeof item.url !== 'string' || typeof item.width !== 'number') return []
    return [{ url: item.url, width: item.width }]
  })
  const src = variants.find((item) => item.width === 1600)?.url ?? variants.at(-1)?.url ?? text(media.url)
  if (!src) return null
  const large = variants.find((item) => item.width === 1600)
  return {
    src,
    srcSet: variants.map((item) => `${item.url} ${item.width}w`).join(', '),
    alt: media.decorative === true ? '' : (text(media.alt) ?? ''),
    width: large?.width ?? numberOf(media.width),
    height: numberOf((sizes.large as Loose | undefined)?.height) ?? numberOf(media.height),
    focalX: numberOf(media.focalX),
    focalY: numberOf(media.focalY),
  }
}

function published(doc: Loose | null | undefined): doc is Loose {
  return Boolean(doc && doc._status === 'published' && doc.publicationAuthorized === true)
}

async function publishedGlobal(slug: string): Promise<Loose | null> {
  const payload = await getPayloadClient()
  try {
    const doc = (await payload.findGlobal({
      slug: slug as never,
      depth: 1,
      draft: false,
      overrideAccess: false,
    })) as Loose
    return published(doc) ? doc : null
  } catch {
    return null
  }
}

function categoryOf(value: unknown): { name: string; slug: string } | null {
  if (!value || typeof value !== 'object') return null
  const doc = value as Loose
  if (doc._status && doc._status !== 'published') return null
  if (doc.visible === false || doc.publicationAuthorized === false) return null
  const name = text(doc.name)
  const slug = text(doc.slug)
  if (!name || !slug) return null
  return { name, slug }
}

function cardOf(doc: Loose): PublicProjectCard | null {
  const title = text(doc.title)
  const slug = text(doc.slug)
  if (!title || !slug || doc.id == null) return null
  const audience = doc.audience === 'particuliers' || doc.audience === 'professionnels' ? doc.audience : null
  const formats = Array.isArray(doc.formats)
    ? doc.formats.flatMap((format) => (typeof format === 'string' ? [format] : []))
    : []
  const offerings = Array.isArray(doc.offerings)
    ? doc.offerings.flatMap((item) => (typeof item === 'string' ? [item] : []))
    : []
  return {
    id: String(doc.id),
    title,
    slug,
    summary: text(doc.summary),
    audience,
    category: categoryOf(doc.category),
    formats,
    offerings,
    illustrative: false,
    cover: imageOf(doc.cover),
  }
}

function serviceOf(doc: Loose): PublicService | null {
  const key = text(doc.key)
  const name = text(doc.name)
  const audience = doc.audience === 'particuliers' || doc.audience === 'professionnels' ? doc.audience : null
  const promise = text(doc.promise)
  const shortDescription = text(doc.shortDescription)
  if (!key || !name || !audience || !promise || !shortDescription || doc.id == null) return null
  const mode = doc.pricingMode
  const priceValue = text(doc.pricingValue)
  const price = (mode === 'fixe' || mode === 'a-partir-de') && priceValue ? priceValue : null
  const profil = audience === 'particuliers' ? 'particulier' : 'professionnel'
  return {
    id: String(doc.id),
    key,
    name,
    audience,
    promise,
    shortDescription,
    benefits: lines(doc.benefits),
    included: lines(doc.included),
    options: lines(doc.options),
    terms: text(doc.terms),
    price,
    image: imageOf(doc.image),
    contactHref: `/contact?profil=${profil}&offre=${encodeURIComponent(key)}`,
  }
}

function testimonialOf(doc: Loose): PublicTestimonial | null {
  const displayName = text(doc.displayName)
  const quote = text(doc.quote)
  if (!displayName || !quote || doc.id == null) return null
  const rating = numberOf(doc.rating)
  const sourceUrl = text(doc.sourceUrl)
  return {
    id: String(doc.id),
    displayName,
    company: text(doc.company),
    quote,
    detail: text(doc.detail),
    serviceLabel: text(doc.serviceLabel),
    image: imageOf(doc.image),
    rating: rating != null && rating >= 1 && rating <= 5 ? rating : null,
    sourceLabel: text(doc.sourceLabel),
    sourceUrl: sourceUrl && optionalHttps(sourceUrl) === true ? sourceUrl : null,
  }
}

function referenceOf(doc: Loose): PublicReference | null {
  const name = text(doc.name)
  const alt = text(doc.alt)
  if (!name || !alt || doc.id == null) return null
  const link = text(doc.link)
  return {
    id: String(doc.id),
    name,
    alt,
    href: link && optionalHttps(link) === true ? link : null,
    logo: imageOf(doc.logo),
  }
}

export async function loadHomeContent(): Promise<HomeContent> {
  const [home, projects, references, testimonials] = await Promise.all([
    publishedGlobal('home'),
    loadProjects({ featured: true }),
    loadReferences(),
    loadTestimonials({ featured: true }),
  ])
  if (!home) return { ...emptyHome, featuredProjects: projects, references, testimonials }
  return {
    promise: text(home.promise),
    intro: text(home.intro),
    hero: imageOf(home.heroImage),
    heroSecondary: imageOf(home.heroSecondary),
    particuliersTitle: text(home.particuliersTitle) ?? 'Particuliers',
    particuliersText: text(home.particuliersText),
    professionnelsTitle: text(home.professionnelsTitle) ?? 'Professionnels',
    professionnelsText: text(home.professionnelsText),
    featuredProjects: projects,
    references,
    testimonials,
    aboutTeaser: text(home.aboutTeaser),
    contactInvitation: text(home.contactInvitation),
    contactImage: imageOf(home.contactImage),
    seoTitle: text(home.seoTitle),
    seoDescription: text(home.seoDescription),
  }
}

const projectCardSelect = {
  title: true,
  slug: true,
  summary: true,
  audience: true,
  formats: true,
  offerings: true,
  category: true,
  cover: true,
} as const

export async function loadPortfolio(options?: {
  audience?: 'particuliers' | 'professionnels' | null
  offering?: string | null
  sort?: 'recents' | 'anciens'
  page?: number
  limit?: number
}): Promise<{ projects: PublicProjectCard[]; total: number; page: number; pageSize: number }> {
  const payload = await getPayloadClient()
  const page = options?.page && options.page > 0 ? Math.floor(options.page) : 1
  const limit = options?.limit && options.limit > 0 ? Math.min(Math.floor(options.limit), 24) : 9
  const where = []
  if (options?.audience) where.push({ audience: { equals: options.audience } })
  if (options?.offering) where.push({ offerings: { equals: options.offering } })
  const result = await payload.find({
    collection: 'projects',
    depth: 1,
    draft: false,
    limit,
    page,
    overrideAccess: false,
    select: projectCardSelect,
    sort: options?.sort === 'anciens' ? 'publishedAt' : '-publishedAt',
    where: where.length > 0 ? { and: where } : undefined,
  })
  return {
    projects: result.docs.flatMap((doc) => {
      const card = cardOf(doc as unknown as Loose)
      return card ? [card] : []
    }),
    total: result.totalDocs,
    page,
    pageSize: limit,
  }
}

export async function loadPortfolioCounts(): Promise<{ all: number; particuliers: number; professionnels: number }> {
  const payload = await getPayloadClient()
  const count = (audience?: 'particuliers' | 'professionnels') =>
    payload.count({
      collection: 'projects',
      overrideAccess: false,
      where: audience ? { audience: { equals: audience } } : undefined,
    })
  const [all, particuliers, professionnels] = await Promise.all([count(), count('particuliers'), count('professionnels')])
  return {
    all: all.totalDocs,
    particuliers: particuliers.totalDocs,
    professionnels: professionnels.totalDocs,
  }
}

export async function loadProjects(options?: { audience?: string; featured?: boolean }): Promise<PublicProjectCard[]> {
  const payload = await getPayloadClient()
  const where = []
  if (options?.audience) where.push({ audience: { equals: options.audience } })
  if (options?.featured) where.push({ featured: { equals: true } })
  const result = await payload.find({
    collection: 'projects',
    depth: 1,
    draft: false,
    limit: 24,
    overrideAccess: false,
    select: projectCardSelect,
    sort: ['sortOrder', '-publishedAt'],
    where: where.length > 0 ? { and: where } : undefined,
  })
  return result.docs.flatMap((doc) => {
    const card = cardOf(doc as unknown as Loose)
    return card ? [card] : []
  })
}

export async function loadServices(audience?: 'particuliers' | 'professionnels'): Promise<PublicService[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'services',
    depth: 1,
    draft: false,
    limit: 24,
    overrideAccess: false,
    sort: 'sortOrder',
    where: audience ? { audience: { equals: audience } } : undefined,
  })
  return result.docs.flatMap((doc) => {
    const service = serviceOf(doc as unknown as Loose)
    return service ? [service] : []
  })
}

export async function loadServiceByKey(key: string): Promise<PublicService | null> {
  const services = await loadServices()
  return services.find((service) => service.key === key) ?? null
}

export async function loadTestimonials(options?: {
  audience?: 'particuliers' | 'professionnels'
  featured?: boolean
}): Promise<PublicTestimonial[]> {
  const payload = await getPayloadClient()
  const where = []
  if (options?.audience) {
    where.push({
      or: [{ audience: { equals: options.audience } }, { audience: { equals: 'toutes' } }],
    })
  }
  if (options?.featured) where.push({ featured: { equals: true } })
  const result = await payload.find({
    collection: 'testimonials',
    depth: 1,
    draft: false,
    limit: 24,
    overrideAccess: false,
    sort: 'sortOrder',
    where: where.length > 0 ? { and: where } : undefined,
  })
  return result.docs.flatMap((doc) => {
    const item = testimonialOf(doc as unknown as Loose)
    return item ? [item] : []
  })
}

export async function loadReferences(): Promise<PublicReference[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'references',
    depth: 1,
    draft: false,
    limit: 24,
    overrideAccess: false,
    sort: 'sortOrder',
  })
  return result.docs.flatMap((doc) => {
    const item = referenceOf(doc as unknown as Loose)
    return item ? [item] : []
  })
}

export async function loadProjectBySlug(slug: string) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'projects',
    depth: 0,
    draft: false,
    limit: 1,
    overrideAccess: false,
    where: { slug: { equals: slug } },
  })
  const doc = result.docs[0]
  if (!doc) return null
  return { title: text((doc as unknown as Loose).title), slug }
}

export type PageCopy = {
  intro: string | null
  seoTitle: string | null
  seoDescription: string | null
  sessionTypes: Array<{ title: string; text: string | null; categorySlug: string | null }>
  steps: Array<{ title: string; text: string | null }>
  options: string | null
  method: Array<{ title: string; text: string | null }>
}

function stepsOf(value: unknown): Array<{ title: string; text: string | null }> {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const title = text((item as Loose).title)
    if (!title) return []
    return [{ title, text: text((item as Loose).text) }]
  })
}

export async function loadParticuliersPage(): Promise<PageCopy> {
  const doc = await publishedGlobal('particuliers-page')
  const sessionTypes = Array.isArray(doc?.sessionTypes)
    ? doc.sessionTypes.flatMap((item) => {
        if (!item || typeof item !== 'object') return []
        const title = text((item as Loose).title)
        if (!title) return []
        return [{ title, text: text((item as Loose).text), categorySlug: text((item as Loose).categorySlug) }]
      })
    : []
  return {
    intro: text(doc?.intro),
    seoTitle: text(doc?.seoTitle),
    seoDescription: text(doc?.seoDescription),
    sessionTypes,
    steps: stepsOf(doc?.steps),
    options: text(doc?.options),
    method: [],
  }
}

export async function loadProfessionnelsPage(): Promise<PageCopy> {
  const doc = await publishedGlobal('professionnels-page')
  return {
    intro: text(doc?.intro),
    seoTitle: text(doc?.seoTitle),
    seoDescription: text(doc?.seoDescription),
    sessionTypes: [],
    steps: [],
    options: null,
    method: stepsOf(doc?.method),
  }
}

export type AboutContent = {
  portrait: PublicImage | null
  headline: string | null
  presentation: string | null
  visionImage: PublicImage | null
  story: string | null
  approach: string | null
  activities: string | null
  seoTitle: string | null
  seoDescription: string | null
}

export async function loadAbout(): Promise<AboutContent> {
  const doc = await publishedGlobal('about')
  return {
    portrait: imageOf(doc?.portrait),
    headline: text(doc?.headline),
    presentation: text(doc?.presentation),
    visionImage: imageOf(doc?.visionImage),
    story: text(doc?.story),
    approach: text(doc?.approach),
    activities: text(doc?.activities),
    seoTitle: text(doc?.seoTitle),
    seoDescription: text(doc?.seoDescription),
  }
}

export type CoordinatesContent = {
  email: string | null
  phone: string | null
  area: string | null
  googleUrl: string | null
  socials: Array<{ platform: string; url: string }>
}

export type ContactPageContent = {
  headline: string | null
  intro: string | null
  aside: string | null
  faqs: Array<{ question: string; answer: string }>
  seoTitle: string | null
  seoDescription: string | null
}

export async function loadContactPage(): Promise<ContactPageContent> {
  const doc = await publishedGlobal('contact-page')
  const faqs = Array.isArray(doc?.faqs)
    ? doc.faqs.flatMap((item) => {
        if (!item || typeof item !== 'object') return []
        const question = text((item as Loose).question)
        const answer = text((item as Loose).answer)
        if (!question || !answer) return []
        return [{ question, answer }]
      })
    : []
  return {
    headline: text(doc?.headline),
    intro: text(doc?.intro),
    aside: text(doc?.aside),
    faqs,
    seoTitle: text(doc?.seoTitle),
    seoDescription: text(doc?.seoDescription),
  }
}

export async function loadCoordinates(): Promise<CoordinatesContent> {
  const doc = await publishedGlobal('coordinates')
  const socials = Array.isArray(doc?.socials)
    ? doc.socials.flatMap((item) => {
        if (!item || typeof item !== 'object') return []
        const platform = text((item as Loose).platform)
        const url = text((item as Loose).url)
        if (!platform || !url || optionalHttps(url) !== true) return []
        return [{ platform, url }]
      })
    : []
  const googleUrl = text(doc?.googleUrl)
  return {
    email: text(doc?.publicEmail),
    phone: text(doc?.publicPhone),
    area: text(doc?.area),
    googleUrl: googleUrl && optionalHttps(googleUrl) === true ? googleUrl : null,
    socials,
  }
}

export async function loadLegal(): Promise<{ mentions: string | null; privacy: string | null }> {
  const doc = await publishedGlobal('legal')
  return { mentions: text(doc?.mentions), privacy: text(doc?.privacy) }
}

export async function loadSiteSettings(): Promise<{ title: string | null; description: string | null; shareImage: PublicImage | null }> {
  const doc = await publishedGlobal('site-settings')
  return {
    title: text(doc?.title),
    description: text(doc?.description),
    shareImage: imageOf(doc?.shareImage),
  }
}
