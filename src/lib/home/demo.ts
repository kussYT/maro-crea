import type { PublicImage } from '@/lib/content/public'

import type { HomeGalleryItem, HomeQuote } from './compose'

const illustrativeAlt = 'Photographie'

function picture(src: string, focalX: number, focalY: number, width = 1152, height = 864): PublicImage {
  return {
    src,
    srcSet: '',
    alt: illustrativeAlt,
    width,
    height,
    focalX,
    focalY,
  }
}

export const demoHero = {
  family: picture('/demo/particulier.jpg', 58, 42),
  couple: picture('/demo/ouverture.jpg', 70, 36),
  pro: picture('/demo/ouverture-pro.jpg', 78, 48, 1280, 720),
}

export const demoCards = {
  particuliers: picture('/demo/particulier.jpg', 48, 44),
  professionnels: picture('/demo/professionnel.jpg', 50, 58),
}

export const demoGallery: HomeGalleryItem[] = [
  {
    id: 'demo-couple',
    href: '/particuliers',
    audience: 'particuliers',
    category: null,
    image: picture('/demo/ouverture.jpg', 34, 42),
    label: 'Photographie illustrative, particuliers',
    title: null,
  },
  {
    id: 'demo-famille',
    href: '/particuliers',
    audience: 'particuliers',
    category: null,
    image: picture('/demo/particulier.jpg', 48, 42),
    label: 'Photographie illustrative, particuliers',
    title: null,
  },
  {
    id: 'demo-creation',
    href: '/professionnels',
    audience: 'professionnels',
    category: null,
    image: picture('/demo/ouverture-pro.jpg', 72, 48, 1280, 720),
    label: 'Photographie illustrative, professionnels',
    title: null,
  },
  {
    id: 'demo-atelier',
    href: '/professionnels',
    audience: 'professionnels',
    category: null,
    image: picture('/demo/professionnel.jpg', 50, 58),
    label: 'Photographie illustrative, professionnels',
    title: null,
  },
]

export const demoQuotes: HomeQuote[] = [
  {
    id: 'demo-quote-1',
    quote: 'Les retours autorisés s’afficheront ici.',
    detail: 'Cette présentation est locale et illustrative. Ce n’est pas un avis client.',
    name: 'Exemple',
    service: 'Présentation',
    image: picture('/demo/particulier.jpg', 46, 42),
    illustrative: true,
  },
  {
    id: 'demo-quote-2',
    quote: 'Le visiteur choisit l’avis à lire.',
    detail: 'Aucun défilement automatique. Les flèches restent sous son contrôle.',
    name: 'Exemple',
    service: 'Présentation',
    image: picture('/demo/ouverture.jpg', 58, 38),
    illustrative: true,
  },
]

const previewHost = 'maro-preview.versatech-dev.fr'

function isExplicitPreview(): boolean {
  if (process.env.MARO_PREVIEW !== 'true') return false
  if (process.env.SITE_INDEXABLE === 'true') return false
  try {
    return new URL(process.env.NEXT_PUBLIC_SERVER_URL || '').hostname === previewHost
  } catch {
    return false
  }
}

export function isHomeDemoEnabled(): boolean {
  if (isExplicitPreview()) return true
  if (process.env.NODE_ENV === 'production') return false
  return process.env.HOME_DEMO === 'true'
}
