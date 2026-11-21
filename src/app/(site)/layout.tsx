import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { loadCoordinates, loadSiteSettings } from '@/lib/content/public'

import { displayFont, textFont } from './fonts'
import './site.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await loadSiteSettings()
  const indexable = process.env.SITE_INDEXABLE === 'true'
  const title = settings.title || 'Maro Créa'
  return {
    title: {
      default: title,
      template: `%s · ${title}`,
    },
    description: settings.description || 'Site en préparation. Les contenus publics ne sont pas encore publiés.',
    icons: { icon: '/brand/logo.png' },
    robots: indexable ? undefined : { index: false, follow: false },
  }
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const coordinates = await loadCoordinates()

  return (
    <html lang="fr" className={`${displayFont.variable} ${textFont.variable}`}>
      <body>
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <SiteHeader socials={coordinates.socials} email={coordinates.email} />
        <main id="contenu">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
