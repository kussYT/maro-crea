import type { Metadata } from 'next'

import { AboutView, type AboutPhoto } from '@/components/about/AboutView'
import { loadAbout, loadPortfolio, type PublicImage } from '@/lib/content/public'
import { isHomeDemoEnabled } from '@/lib/home/demo'

import './about.css'

export const dynamic = 'force-dynamic'

const still = (src: string, width: number, height: number): PublicImage => ({
  src,
  srcSet: '',
  alt: 'Photographie',
  width,
  height,
  focalX: null,
  focalY: null,
})

export async function generateMetadata(): Promise<Metadata> {
  const about = await loadAbout()
  return {
    title: about.seoTitle || 'À propos',
    description: about.seoDescription || about.presentation || undefined,
  }
}

export default async function AboutPage() {
  const [about, portfolio] = await Promise.all([loadAbout(), loadPortfolio({ limit: 3 })])
  const demo = isHomeDemoEnabled()
  const published = portfolio.projects.flatMap((project) =>
    project.cover
      ? [
          {
            image: { ...project.cover, alt: project.cover.alt || project.title },
            href: `/realisations/${project.slug}`,
            label: project.title,
          } satisfies AboutPhoto,
        ]
      : [],
  )
  const photos: AboutPhoto[] =
    published.length > 0
      ? published
      : demo
        ? [
            { image: still('/demo/folio-couple.jpg', 864, 1152), label: 'Photographie' },
            { image: still('/demo/folio-vase.jpg', 864, 1152), label: 'Photographie' },
            { image: still('/demo/folio-evenement.jpg', 1280, 720), label: 'Photographie' },
          ]
        : []

  return (
    <AboutView
      about={about}
      demo={demo}
      visionImage={about.visionImage ?? (demo ? still('/demo/folio-vase.jpg', 864, 1152) : null)}
      familyImage={demo ? still('/demo/folio-famille.jpg', 1152, 864) : null}
      craftImage={demo ? still('/demo/folio-ceramique.jpg', 1152, 864) : null}
      photos={photos}
    />
  )
}
