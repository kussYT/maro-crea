import type { PublicImage, PublicProjectCard } from '@/lib/content/public'
import { isHomeDemoEnabled } from '@/lib/home/demo'

export type DemoPhoto = {
  id: string
  image: PublicImage
  caption: string | null
}

export type DemoGallery = {
  slug: string
  title: string
  audience: 'particuliers' | 'professionnels'
  photos: DemoPhoto[]
}

const alt = 'Photographie provisoire'

function picture(src: string, focalX: number, focalY: number, width = 1152, height = 864): PublicImage {
  return { src, srcSet: '', alt, width, height, focalX, focalY }
}

const ouverture = picture('/demo/ouverture.jpg', 70, 36)
const particulier = picture('/demo/particulier.jpg', 48, 42)
const ouverturePro = picture('/demo/ouverture-pro.jpg', 78, 48, 1280, 720)
const professionnel = picture('/demo/professionnel.jpg', 50, 58)

const galleries: DemoGallery[] = [
  {
    slug: 'apercu-particuliers',
    title: 'Aperçu d’une galerie',
    audience: 'particuliers',
    photos: [
      { id: 'apercu-particuliers-1', image: ouverture, caption: null },
      { id: 'apercu-particuliers-2', image: particulier, caption: null },
    ],
  },
  {
    slug: 'apercu-professionnels',
    title: 'Aperçu d’une galerie',
    audience: 'professionnels',
    photos: [
      { id: 'apercu-professionnels-1', image: ouverturePro, caption: null },
      { id: 'apercu-professionnels-2', image: professionnel, caption: null },
    ],
  },
]

export const universePictures = {
  particuliers: ouverture,
  professionnels: professionnel,
}

export function demoFolders(audience: 'particuliers' | 'professionnels' | null): PublicProjectCard[] {
  if (!isHomeDemoEnabled()) return []
  return galleries
    .filter((gallery) => (audience ? gallery.audience === audience : true))
    .map((gallery) => ({
      id: gallery.slug,
      title: gallery.title,
      slug: gallery.slug,
      summary: null,
      audience: gallery.audience,
      category: null,
      formats: [],
      offerings: [],
      illustrative: true,
      cover: gallery.photos[0]?.image ?? null,
    }))
}

export function demoGallery(slug: string): DemoGallery | null {
  if (!isHomeDemoEnabled()) return null
  return galleries.find((gallery) => gallery.slug === slug) ?? null
}
