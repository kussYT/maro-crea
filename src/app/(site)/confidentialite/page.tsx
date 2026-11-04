import type { Metadata } from 'next'

import { PageFrame } from '@/components/PageFrame'
import { loadLegal } from '@/lib/content/public'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Confidentialité' }

export default async function PrivacyPage() {
  const legal = await loadLegal()
  return (
    <PageFrame
      title="Confidentialité"
      intro={legal.privacy ? undefined : 'Texte non publié. L’information sur les données traitées n’est pas encore rédigée.'}
      introPending={!legal.privacy}
    >
      {legal.privacy ? <div className="legal-text">{legal.privacy}</div> : null}
    </PageFrame>
  )
}
