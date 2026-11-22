import type { Metadata } from 'next'

import { ProfessionnelsView } from '@/components/professionnels/ProfessionnelsView'
import {
  loadProfessionnelsPage,
  loadPortfolio,
  loadReferences,
  loadServices,
  loadTestimonials,
} from '@/lib/content/public'
import { offeringFromParam } from '@/lib/galleries/offers'
import { isHomeDemoEnabled } from '@/lib/home/demo'

import './professionnels.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadProfessionnelsPage()
  return {
    title: page.seoTitle || 'Professionnels',
    description: page.seoDescription || page.intro || undefined,
  }
}

type Args = {
  searchParams: Promise<{ prestation?: string }>
}

export default async function ProfessionnelsPage({ searchParams }: Args) {
  const params = await searchParams
  const prestation = offeringFromParam(params.prestation, 'professionnels')
  const [page, services, portfolio, unfiltered, references, testimonials] = await Promise.all([
    loadProfessionnelsPage(),
    loadServices('professionnels'),
    loadPortfolio({ audience: 'professionnels', offering: prestation }),
    prestation ? loadPortfolio({ audience: 'professionnels', limit: 1 }) : null,
    loadReferences(),
    loadTestimonials({ audience: 'professionnels' }),
  ])

  return (
    <ProfessionnelsView
      page={page}
      services={services}
      portfolio={portfolio}
      hasProjects={(unfiltered ?? portfolio).total > 0}
      references={references}
      testimonials={testimonials}
      demo={isHomeDemoEnabled()}
      prestation={prestation}
    />
  )
}
