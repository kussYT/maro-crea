import type { Metadata } from 'next'

import { ParticuliersView } from '@/components/particuliers/ParticuliersView'
import { loadParticuliersPage, loadPortfolio, loadProjects, loadServices, loadTestimonials } from '@/lib/content/public'
import { offeringFromParam } from '@/lib/galleries/offers'
import { isHomeDemoEnabled } from '@/lib/home/demo'

import './particuliers.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadParticuliersPage()
  return { title: page.seoTitle || 'Particuliers', description: page.seoDescription || page.intro || undefined }
}

type Args = {
  searchParams: Promise<{ seance?: string }>
}

export default async function ParticuliersPage({ searchParams }: Args) {
  const params = await searchParams
  const seance = offeringFromParam(params.seance, 'particuliers')
  const [page, services, portfolio, projects, testimonials] = await Promise.all([
    loadParticuliersPage(),
    loadServices('particuliers'),
    loadPortfolio({ audience: 'particuliers', offering: seance }),
    loadProjects({ audience: 'particuliers' }),
    loadTestimonials({ audience: 'particuliers' }),
  ])

  return (
    <ParticuliersView
      page={page}
      services={services}
      portfolio={portfolio}
      projects={projects}
      testimonials={testimonials}
      demo={isHomeDemoEnabled()}
      seance={seance}
    />
  )
}
