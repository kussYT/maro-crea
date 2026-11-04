import type { Metadata } from 'next'

import { ContactView } from '@/components/contact/ContactView'
import { loadContactPage, loadCoordinates, loadProjectBySlug, loadServiceByKey } from '@/lib/content/public'
import { emptyValues, selectionFromParams, type ContactValues } from '@/lib/contact/logic'
import { validateSlug } from '@/lib/validation'

import './contact.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadContactPage()
  return { title: page.seoTitle || 'Contact', description: page.seoDescription || page.intro || undefined }
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ profil?: string; offre?: string; projet?: string; seance?: string; prestation?: string }>
}) {
  const params = await searchParams
  const selection = selectionFromParams(params)
  const offre = params.offre && validateSlug(params.offre) === true ? params.offre : ''
  const projet = params.projet && validateSlug(params.projet) === true ? params.projet : ''
  const [page, coordinates, service, project] = await Promise.all([
    loadContactPage(),
    loadCoordinates(),
    offre ? loadServiceByKey(offre) : Promise.resolve(null),
    projet ? loadProjectBySlug(projet) : Promise.resolve(null),
  ])
  const values: ContactValues = { ...emptyValues(selection.profile), service: selection.service }

  return (
    <ContactView
      headline={page.headline}
      intro={page.intro}
      aside={page.aside}
      values={values}
      offre={service ? offre : ''}
      projet={project?.title ? projet : ''}
      email={coordinates.email}
      phone={coordinates.phone}
      area={coordinates.area}
      socials={coordinates.socials}
      faqs={page.faqs}
    />
  )
}
