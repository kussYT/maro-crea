import type { Metadata } from 'next'

import { PageFrame } from '@/components/PageFrame'
import { loadLegal } from '@/lib/content/public'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Mentions légales' }

export default async function MentionsPage() {
  const legal = await loadLegal()
  return (
    <PageFrame
      title="Mentions légales"
      intro={legal.mentions ? undefined : 'Texte non publié. Les informations de l’éditeur et de l’hébergement ne sont pas encore fournies.'}
      introPending={!legal.mentions}
    >
      {legal.mentions ? <div className="legal-text">{legal.mentions}</div> : null}
    </PageFrame>
  )
}
