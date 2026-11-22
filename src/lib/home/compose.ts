import type { HomeContent, PublicImage, PublicProjectCard, PublicTestimonial } from '@/lib/content/public'

import { demoCards, demoGallery, demoHero, demoQuotes } from './demo'

export type HomeTitle = {
  lead: string | null
  emphasis: string | null
  plain: string | null
}

export type HomeOpeningVisual = {
  image: PublicImage | null
  illustrative: boolean
}

export type HomeAudienceCard = {
  kicker: string
  title: string
  text: string
  href: string
  action: string
  image: HomeOpeningVisual
}

export type HomeGalleryItem = {
  id: string
  href: string
  audience: 'particuliers' | 'professionnels' | null
  category: string | null
  image: PublicImage | null
  label: string
  title: string | null
}

export type HomeFilter = {
  id: string
  label: string
}

export type HomeQuote = {
  id: string
  quote: string
  detail: string | null
  name: string
  service: string | null
  image: PublicImage | null
  illustrative: boolean
}

export type HomeViewModel = {
  title: HomeTitle
  intro: string
  family: HomeOpeningVisual
  openingSlides: HomeOpeningVisual[]
  pro: HomeOpeningVisual
  particuliers: HomeAudienceCard
  professionnels: HomeAudienceCard
  gallery: HomeGalleryItem[]
  galleryIntro: string
  filters: HomeFilter[]
  quotes: HomeQuote[]
  references: HomeContent['references']
  contactText: string
  contactImage: PublicImage | null
}

const fallbackIntro = 'Photographie, vidéo et création de contenu.\nPour vos histoires et vos marques.'

function titleFrom(promise: string | null): HomeTitle {
  if (!promise) return { lead: 'Des images\nqui vivent', emphasis: 'avec vous.', plain: null }
  const words = promise.split(/\s+/).filter(Boolean)
  if (words.length > 1 && words.length <= 8) {
    const emphasis = words.slice(-2).join(' ')
    const lead = words.slice(0, -2).join(' ')
    if (lead) return { lead, emphasis, plain: null }
  }
  return { lead: null, emphasis: null, plain: promise }
}

function visual(image: PublicImage | null, demo: PublicImage, demoEnabled: boolean): HomeOpeningVisual {
  if (image) return { image, illustrative: false }
  if (demoEnabled) return { image: demo, illustrative: true }
  return { image: null, illustrative: false }
}

function galleryItem(project: PublicProjectCard): HomeGalleryItem {
  return {
    id: project.id,
    href: `/realisations/${project.slug}`,
    audience: project.audience,
    category: project.category?.name ?? null,
    image: project.cover,
    label: project.title,
    title: project.title,
  }
}

function filtersFor(items: HomeGalleryItem[]): HomeFilter[] {
  const categories = [...new Set(items.flatMap((item) => (item.category ? [item.category] : [])))]
  if (categories.length > 0) {
    return [{ id: 'tout', label: 'Tous' }, ...categories.map((name) => ({ id: name, label: name }))]
  }
  const audiences = new Set(items.flatMap((item) => (item.audience ? [item.audience] : [])))
  if (audiences.size < 2) return []
  return [
    { id: 'tout', label: 'Tous' },
    { id: 'particuliers', label: 'Particuliers' },
    { id: 'professionnels', label: 'Professionnels' },
  ]
}

function cardCopy(title: string, generic: string, proposal: string, text: string | null, fallback: string) {
  const useProposal = !text && (title === generic || title.trim().length === 0)
  return {
    title: useProposal ? proposal : title,
    text: text || fallback,
  }
}

export function composeHome(cms: HomeContent, projects: PublicProjectCard[], demoEnabled: boolean): HomeViewModel {
  const covers = projects.flatMap((project) => project.cover ? [project.cover] : [])
  const hero = cms.hero ?? covers[0] ?? null
  const alternatives = covers.filter((cover) => cover.src !== hero?.src)
  const family = visual(alternatives[0] ?? null, demoHero.family, demoEnabled)
  const pro = visual(cms.heroSecondary ?? alternatives[1] ?? null, demoHero.pro, demoEnabled)
  const opening = visual(hero, demoHero.couple, demoEnabled)
  const sideSources = new Set([family.image?.src, pro.image?.src])
  const slideImages = [
    ...alternatives.filter((cover) => !sideSources.has(cover.src)),
    ...alternatives.filter((cover) => sideSources.has(cover.src)),
  ]
  const openingSlides = opening.image
    ? [opening, ...slideImages.slice(0, 2).map((image) => ({ image, illustrative: false }))]
    : []
  const particuliersCopy = cardCopy(
    cms.particuliersTitle,
    'Particuliers',
    'Vos plus beaux moments de vie',
    cms.particuliersText,
    'Mariage, grossesse, famille, couple et tous les instants qui comptent.',
  )
  const professionnelsCopy = cardCopy(
    cms.professionnelsTitle,
    'Professionnels',
    'Valorisez votre image de marque',
    cms.professionnelsText,
    'Portrait, entreprise, événement, vidéo et création de contenu pour vos réseaux.',
  )
  const gallery = projects.length > 0 ? projects.map(galleryItem) : demoEnabled ? demoGallery : []

  return {
    title: titleFrom(cms.promise),
    intro: cms.intro?.replace(/\s*\n+\s*/g, ' ').trim() || fallbackIntro,
    family,
    openingSlides,
    pro,
    particuliers: {
      kicker: 'Particuliers',
      title: particuliersCopy.title,
      text: particuliersCopy.text,
      href: '/particuliers',
      action: 'Découvrir les séances',
      image: visual(alternatives[0] ?? hero, demoCards.particuliers, demoEnabled),
    },
    professionnels: {
      kicker: 'Professionnels',
      title: professionnelsCopy.title,
      text: professionnelsCopy.text,
      href: '/professionnels',
      action: 'Découvrir les prestations',
      image: cms.heroSecondary ? pro : visual(null, demoCards.professionnels, demoEnabled),
    },
    gallery,
    galleryIntro:
      cms.aboutTeaser ||
      'Mariages, portraits, familles, entreprises, événements... Chaque projet est une rencontre, une histoire et une vision unique à raconter.',
    filters: filtersFor(gallery),
    quotes: cms.testimonials.length > 0 ? cms.testimonials.map(quoteFrom) : demoEnabled ? demoQuotes : [],
    references: cms.references.filter((item) => item.logo),
    contactText:
      cms.contactInvitation ||
      'Une question, une envie, un projet ? Je serais ravie d’échanger avec vous et de découvrir votre histoire.',
    contactImage: cms.contactImage,
  }
}

function quoteFrom(item: PublicTestimonial): HomeQuote {
  return {
    id: item.id,
    quote: item.quote,
    detail: item.detail,
    name: item.displayName,
    service: item.serviceLabel || item.company,
    image: item.image,
    illustrative: false,
  }
}
