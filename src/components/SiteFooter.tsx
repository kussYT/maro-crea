import Link from 'next/link'

import { BackToTop } from '@/components/BackToTop'

const pages = [
  { href: '/', label: 'Accueil' },
  { href: '/particuliers', label: 'Particuliers' },
  { href: '/professionnels', label: 'Professionnels' },
  { href: '/realisations', label: 'Réalisations' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
]

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Link href="/" aria-label="Maro Créa, accueil">
          <img src="/brand/logo.png" alt="" width={720} height={747} />
        </Link>
        <p>Photographie & création visuelle</p>
      </div>
      <nav className="footer-nav" aria-label="Pages">
        {pages.map((page) => (
          <Link key={page.href} href={page.href}>
            {page.label}
          </Link>
        ))}
      </nav>
      <div className="footer-end">
        <nav aria-label="Informations">
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/confidentialite">Confidentialité</Link>
        </nav>
        <BackToTop />
      </div>
    </footer>
  )
}
