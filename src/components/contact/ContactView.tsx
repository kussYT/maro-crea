import { ContactForm } from '@/components/contact/ContactForm'
import { FaqList } from '@/components/contact/FaqList'
import type { ContactValues } from '@/lib/contact/logic'

type Way = { href?: string; label: string; value: string; icon: 'mail' | 'phone' | 'pin' | 'instagram' | 'social' }

function WayIcon({ name }: { name: Way['icon'] }) {
  if (name === 'mail') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="6" width="16" height="12" rx="2" />
        <path d="M5 8l7 5 7-5" />
      </svg>
    )
  }
  if (name === 'phone') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 4.5h2.2l1.2 3-1.6 1a12 12 0 0 0 5.7 5.7l1-1.6 3 1.2V18a1.5 1.5 0 0 1-1.6 1.5A14.5 14.5 0 0 1 4.5 6.1 1.5 1.5 0 0 1 6 4.5" />
      </svg>
    )
  }
  if (name === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="5" width="14" height="14" rx="4" />
        <circle cx="12" cy="12" r="3" />
        <circle cx="16.2" cy="7.8" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (name === 'social') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <path d="M4 12h16M12 4c2.2 2.4 2.2 11.6 0 16M12 4c-2.2 2.4-2.2 11.6 0 16" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
      <circle cx="12" cy="11" r="2" />
    </svg>
  )
}

function instagramName(url: string): string {
  try {
    const name = new URL(url).pathname.split('/').filter(Boolean)[0]
    if (name && !['p', 'reel', 'reels', 'stories'].includes(name)) return `@${name}`
  } catch {
    return 'Instagram'
  }
  return 'Instagram'
}

const socialLabels: Record<string, string> = {
  instagram: 'Sur Instagram',
  facebook: 'Sur Facebook',
  linkedin: 'Sur LinkedIn',
  youtube: 'Sur YouTube',
  tiktok: 'Sur TikTok',
  autre: 'Réseau',
}

export function ContactView({
  headline,
  intro,
  aside,
  values,
  offre,
  projet,
  email,
  phone,
  area,
  socials,
  faqs,
}: {
  headline: string | null
  intro: string | null
  aside: string | null
  values: ContactValues
  offre: string
  projet: string
  email: string | null
  phone: string | null
  area: string | null
  socials: Array<{ platform: string; url: string }>
  faqs: Array<{ question: string; answer: string }>
}) {
  const ways: Way[] = []
  if (email) ways.push({ href: `mailto:${email}`, label: 'Par e-mail', value: email, icon: 'mail' })
  if (phone) ways.push({ href: `tel:${phone.replace(/\s+/g, '')}`, label: 'Par téléphone', value: phone, icon: 'phone' })
  for (const social of socials) {
    ways.push({
      href: social.url,
      label: socialLabels[social.platform] ?? 'Réseau',
      value: social.platform === 'instagram' ? instagramName(social.url) : social.url.replace(/^https?:\/\//, ''),
      icon: social.platform === 'instagram' ? 'instagram' : 'social',
    })
  }
  if (area) ways.push({ label: 'Zone d’intervention', value: area, icon: 'pin' })

  const title = headline || 'Parlons de votre projet.'
  const italic = !headline && title.endsWith('projet.')

  return (
    <article className="contact">
      <section className="contact-hero">
        <div className="contact-hero-copy">
          <p className="contact-kicker">Contact</p>
          <h1>
            {italic ? (
              <>
                Parlons de votre <em>projet.</em>
              </>
            ) : (
              title
            )}
          </h1>
          <p>
            {intro ||
              'Une idée, un besoin ou une envie de collaboration ? Racontez-moi votre projet et échangeons ensemble.'}
          </p>
        </div>
      </section>

      <section className="contact-main">
        <div className="contact-aside">
          <p className="contact-kicker">Me contacter</p>
          <h2>Discutons ensemble de votre projet.</h2>
          <p>
            {aside ||
              'Que vous soyez un particulier ou un professionnel, n’hésitez pas à me partager votre idée, vos besoins ou vos questions.'}
          </p>
          {ways.length > 0 ? (
            <ul className="contact-ways">
              {ways.map((way) => (
                <li key={`${way.icon}-${way.value}`}>
                  <span className="contact-way-icon">
                    <WayIcon name={way.icon} />
                  </span>
                  <span>
                    {way.href ? <a href={way.href}>{way.label}</a> : <strong>{way.label}</strong>}
                    <small>{way.value}</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <ContactForm initial={values} offre={offre} projet={projet} />
      </section>

      {faqs.length > 0 ? (
        <section className="contact-faq">
          <div>
            <p className="contact-kicker">Questions fréquentes</p>
            <h2>Quelques informations utiles.</h2>
          </div>
          <FaqList items={faqs} />
        </section>
      ) : null}

      <section className="contact-close">
        <h2>Prêt à donner vie à votre projet ?</h2>
        <p>Partagez-moi votre idée et imaginons ensemble des images qui vous ressemblent.</p>
        <a className="contact-close-link" href="#formulaire">
          Me contacter
          <span aria-hidden="true">→</span>
        </a>
      </section>
    </article>
  )
}
