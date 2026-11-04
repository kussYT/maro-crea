'use client'

import Link from 'next/link'
import { useState } from 'react'

import { RevealedImage } from '@/components/RevealedImage'
import type { CoordinatesContent, PublicImage, PublicReference } from '@/lib/content/public'
import type { HomeQuote } from '@/lib/home/compose'

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function bareQuote(value: string) {
  return value.replace(/^[«“"]\s*/, '').replace(/\s*[»”"]$/, '')
}

const socialLabels: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  autre: 'Réseau',
}

function telHref(phone: string) {
  const compact = phone.replace(/[^\d+]/g, '')
  return compact ? `tel:${compact}` : null
}

function SocialIcon({ platform }: { platform: string }) {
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

function Arrow({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
      {direction === 'left' ? (
        <>
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </>
      ) : (
        <>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </>
      )}
    </svg>
  )
}

export function HomeTrust({
  quotes,
  references,
  contactText,
  contactImage,
  coordinates,
}: {
  quotes: HomeQuote[]
  references: PublicReference[]
  contactText: string
  contactImage: PublicImage | null
  coordinates: CoordinatesContent
}) {
  const [index, setIndex] = useState(0)
  const count = quotes.length
  const current = count > 0 ? quotes[index % count] : null
  const showNav = count > 1
  const phoneLink = coordinates.phone ? telHref(coordinates.phone) : null
  const hasLines = Boolean(coordinates.email || phoneLink || coordinates.area)
  const hasFacts = hasLines || coordinates.socials.length > 0
  const contactClass = [
    'studio-contact',
    contactImage ? 'has-photo' : '',
    hasFacts ? 'has-facts' : '',
    !contactImage && !hasFacts ? 'is-invite' : '',
  ]
    .filter(Boolean)
    .join(' ')

  function step(direction: number) {
    setIndex((value) => (value + direction + count) % count)
  }

  return (
    <section className="studio" aria-labelledby={current ? 'temoignages-titre' : 'contact-titre'}>
      {current ? (
        <div className="studio-quote">
          <article className={current.image ? 'studio-slide' : 'studio-slide is-text'} key={current.id}>
            <div className="studio-copy">
              <p className="kicker">Témoignages</p>
              <h2 id="temoignages-titre">“{bareQuote(current.quote)}”</h2>
              {current.detail ? <p>{current.detail}</p> : null}
              <p className="studio-person">
                <span>{current.name}</span>
                {current.service ? <span>{current.service}</span> : null}
              </p>
              {showNav ? (
                <div className="studio-nav">
                  <button type="button" aria-label="Témoignage précédent" onClick={() => step(-1)}>
                    <Arrow direction="left" />
                  </button>
                  <button type="button" aria-label="Témoignage suivant" onClick={() => step(1)}>
                    <Arrow direction="right" />
                  </button>
                  <p aria-live="polite">
                    {pad((index % count) + 1)} / {pad(count)}
                  </p>
                </div>
              ) : null}
            </div>
            {current.image ? (
              <div className="studio-photo">
                <RevealedImage
                  image={current.image}
                  sizes="(min-width: 981px) 42vw, 100vw"
                />
              </div>
            ) : null}
          </article>
        </div>
      ) : null}

      {references.length > 0 ? (
        <div className="studio-refs">
          <div>
            <p className="kicker">Ils m&apos;ont fait confiance</p>
            <h2>
              Des particuliers
              <br />
              et des entreprises variées
            </h2>
          </div>
          <ul>
            {references.map((item) => {
              const logo = item.logo ? <RevealedImage image={{ ...item.logo, alt: item.alt }} sizes="120px" /> : null
              return (
                <li key={item.id}>
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noreferrer">
                      {logo}
                      <span className="is-sr">{item.name}</span>
                    </a>
                  ) : (
                    logo
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      <div className={contactClass}>
        <div className="studio-lead">
          <p className="kicker">Contact</p>
          <h2 id="contact-titre">Parlons de votre projet</h2>
          <p>{contactText}</p>
          <Link className="studio-cta" href="/contact">
            Discutons de votre projet
            <Arrow direction="right" />
          </Link>
        </div>
        {contactImage ? (
          <div className="studio-still">
            <RevealedImage image={contactImage} sizes="(min-width: 981px) 28vw, (min-width: 641px) 46vw, 100vw" />
          </div>
        ) : null}
        {hasFacts ? (
          <div className="studio-facts">
            {coordinates.email ? (
              <a className="studio-fact" href={`mailto:${coordinates.email}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                <span>{coordinates.email}</span>
              </a>
            ) : null}
            {phoneLink && coordinates.phone ? (
              <a className="studio-fact" href={phoneLink}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8.5 3.5h2.2l1.2 3-1.7 1a12.5 12.5 0 0 0 5.3 5.3l1-1.7 3 1.2v2.2a1.8 1.8 0 0 1-2 1.8A16.2 16.2 0 0 1 3.7 5.5a1.8 1.8 0 0 1 1.8-2h3z" />
                </svg>
                <span>{coordinates.phone}</span>
              </a>
            ) : null}
            {coordinates.area ? (
              coordinates.googleUrl ? (
                <a className="studio-fact" href={coordinates.googleUrl}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 21s6.5-5.8 6.5-10.2a6.5 6.5 0 1 0-13 0C5.5 15.2 12 21 12 21z" />
                    <circle cx="12" cy="10.6" r="2.1" />
                  </svg>
                  <span>{coordinates.area}</span>
                </a>
              ) : (
                <p className="studio-fact">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 21s6.5-5.8 6.5-10.2a6.5 6.5 0 1 0-13 0C5.5 15.2 12 21 12 21z" />
                    <circle cx="12" cy="10.6" r="2.1" />
                  </svg>
                  <span>{coordinates.area}</span>
                </p>
              )
            ) : null}
            {coordinates.socials.length > 0 ? (
              <div className={hasLines ? 'studio-follow' : 'studio-follow is-first'}>
                <p>Suivez mon travail</p>
                <div className="studio-socials">
                  {coordinates.socials.map((social) => (
                    <a key={social.url} href={social.url} target="_blank" rel="noreferrer" aria-label={socialLabels[social.platform] ?? social.platform}>
                      <SocialIcon platform={social.platform} />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
