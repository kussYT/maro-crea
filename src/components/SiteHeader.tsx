'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

const links = [
  { href: '/', label: 'Accueil' },
  { href: '/particuliers', label: 'Particuliers' },
  { href: '/professionnels', label: 'Professionnels' },
  { href: '/realisations', label: 'Réalisations' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
]

const labels: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  autre: 'Réseau',
}

function Icon({ platform }: { platform: string }) {
  if (platform === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="4" />
        <circle cx="12" cy="12" r="3.2" />
        <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (platform === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (platform === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="9" width="3.2" height="11" fill="currentColor" stroke="none" />
        <circle cx="5.6" cy="5.5" r="1.6" fill="currentColor" stroke="none" />
        <path d="M10 9h3v1.6c.6-1 1.7-1.8 3.2-1.8 2.4 0 3.8 1.5 3.8 4.4V20h-3.2v-6.2c0-1.3-.5-2.2-1.7-2.2s-1.9.9-1.9 2.2V20H10V9z" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (platform === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="7" width="18" height="10" rx="3" />
        <path d="M11 10.5v3l3-1.5-3-1.5z" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M4 12h16M12 4c2.4 2.6 2.4 13.4 0 16M12 4c-2.4 2.6-2.4 13.4 0 16" />
    </svg>
  )
}

export function SiteHeader({
  socials = [],
  email = null,
}: {
  socials?: Array<{ platform: string; url: string }>
  email?: string | null
}) {
  const pathname = usePathname()
  const floating =
    pathname === '/' ||
    pathname === '/particuliers' ||
    pathname === '/professionnels' ||
    pathname === '/realisations' ||
    pathname.startsWith('/realisations/') ||
    pathname === '/a-propos' ||
    pathname === '/contact'
  const [open, setOpen] = useState(false)
  const [desktopHidden, setDesktopHidden] = useState(false)
  const panelId = useId()
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 901px)')
    let previousY = window.scrollY

    function reset() {
      previousY = window.scrollY
      setDesktopHidden(false)
    }

    function onScroll() {
      const y = Math.max(0, window.scrollY)
      if (!desktop.matches || y <= 8) {
        reset()
        return
      }

      if (Math.abs(y - previousY) < 6) return
      setDesktopHidden(y > previousY && y > 72)
      previousY = y
    }

    reset()
    window.addEventListener('scroll', onScroll, { passive: true })
    desktop.addEventListener('change', reset)
    return () => {
      window.removeEventListener('scroll', onScroll)
      desktop.removeEventListener('change', reset)
    }
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`site-header${floating ? ' is-home' : ''}${desktopHidden ? ' is-desktop-hidden' : ''}`}>
      <div className="header-bar">
        <Link className="brand" href="/" aria-label="Maro Créa, accueil">
          <img src="/brand/logo.png" alt="" width={720} height={747} />
        </Link>
        <button
          type="button"
          className="menu-toggle"
          ref={menuButton}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
        <nav id={panelId} className={open ? 'site-nav is-open' : 'site-nav'} aria-label="Navigation principale">
          {links.map((link) => {
            const current = link.href === '/' ? pathname === '/' : pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link key={link.href} href={link.href} aria-current={current ? 'page' : undefined}>
                {link.label}
              </Link>
            )
          })}
          <div className="header-tools">
            {socials.map((social) => (
              <a key={social.url} className="icon-link" href={social.url} aria-label={labels[social.platform] ?? social.platform}>
                <Icon platform={social.platform} />
              </a>
            ))}
            {email ? (
              <a className="icon-link" href={`mailto:${email}`} aria-label="Écrire par e-mail">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                  <path d="M4 7l8 6 8-6" />
                </svg>
              </a>
            ) : null}
            <Link className="nav-cta" href="/contact">
              Parler de votre projet
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
