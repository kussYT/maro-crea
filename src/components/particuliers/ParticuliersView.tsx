import Link from 'next/link'

import { RevealedImage } from '@/components/RevealedImage'
import { OfferBoard } from '@/components/realisations/OfferBoard'
import { ServiceSummary } from '@/components/ServiceSummary'
import type { PageCopy, PublicImage, PublicProjectCard, PublicService, PublicTestimonial } from '@/lib/content/public'
import { lifeOfferings } from '@/lib/galleries/offers'
const illustrativeAlt = 'Photographie'

const family = '/demo/particulier.jpg'
const couple = '/demo/ouverture.jpg'

const proposals = [
  {
    id: 'mariage',
    index: '01',
    category: 'Mariage',
    title: 'Votre histoire d’amour',
    text: 'Des préparatifs aux émotions partagées, des images pour revivre les instants qui ont fait votre journée.',
    seance: 'mariage',
    still: couple,
    focalX: 68,
    focalY: 38,
  },
  {
    id: 'grossesse',
    index: '02',
    category: 'Grossesse & naissance',
    title: 'Les premiers chapitres',
    text: 'La douceur de l’attente, les premiers jours et ces moments précieux qui passent si vite.',
    seance: 'grossesse',
    still: family,
    focalX: 42,
    focalY: 46,
  },
  {
    id: 'famille',
    index: '03',
    category: 'Couple & famille',
    title: 'Juste vous, ensemble',
    text: 'Des rires, des gestes spontanés, des moments simples qui racontent ce qui vous unit.',
    seance: 'famille',
    still: family,
    focalX: 62,
    focalY: 36,
  },
  {
    id: 'evenements',
    index: '04',
    category: 'Événements de vie',
    title: 'Les moments à célébrer',
    text: 'Baptêmes, anniversaires et autres occasions de réunir ceux qui comptent.',
    seance: 'evenements',
    still: couple,
    focalX: 34,
    focalY: 52,
  },
] as const

const proposedSteps = [
  {
    title: 'On échange',
    text: 'Vous me racontez votre envie, votre occasion et ce que vous aimeriez garder en images.',
  },
  {
    title: 'On prépare ensemble',
    text: 'Nous imaginons ensemble une séance qui vous correspond, dans une ambiance où vous pouvez rester vous-même.',
  },
  {
    title: 'On crée vos souvenirs',
    text: 'Le moment venu, place aux émotions, aux échanges et à des images naturelles.',
  },
]

const heroText =
  'Une grossesse, un mariage, des moments en famille ou simplement l’envie de garder une trace. Je photographie vos histoires avec naturel, sensibilité et attention.'

const approachText =
  'Pas besoin d’en faire trop. Les plus belles images naissent souvent des gestes spontanés, des regards échangés et de tous ces petits instants qu’on aimerait garder pour toujours.'

function contactHref(seance?: string) {
  const params = new URLSearchParams({ profil: 'particulier' })
  if (seance) params.set('seance', seance)
  return `/contact?${params.toString()}`
}

function galleryHref(seance?: string) {
  return seance ? `/particuliers?seance=${seance}#galeries` : '/particuliers#galeries'
}

function Photo({
  image,
  priority = false,
  sizes,
}: {
  image: PublicImage | null
  priority?: boolean
  sizes: string
}) {
  if (!image) return <p className="life-empty">Photographie à venir</p>
  return <RevealedImage image={image} priority={priority} sizes={sizes} />
}

export function ParticuliersView({
  page,
  services,
  portfolio,
  projects,
  testimonials,
  demo,
  seance,
}: {
  page: PageCopy
  services: PublicService[]
  portfolio: { projects: PublicProjectCard[]; total: number }
  projects: PublicProjectCard[]
  testimonials: PublicTestimonial[]
  demo: boolean
  seance: string | null
}) {
  const still = (src: string, focalX: number, focalY: number): PublicImage | null =>
    demo
      ? { src, srcSet: '', alt: illustrativeAlt, width: 1152, height: 864, focalX, focalY }
      : null

  const coverFor = (offering: string) =>
    projects.find((project) => project.cover && project.offerings.includes(offering))?.cover ?? null

  const offers =
    page.sessionTypes.length > 0
      ? page.sessionTypes.slice(0, 8).map((item, index) => ({
          id: `${item.title}-${index}`,
          index: String(index + 1).padStart(2, '0'),
          category: null as string | null,
          title: item.title,
          text: item.text,
          href: galleryHref(),
          contact: contactHref(),
          image: still(index % 2 === 0 ? couple : family, 50, 45),
        }))
      : proposals.map((item) => ({
          id: item.id,
          index: `${item.index} — ${item.category}`,
          category: null as string | null,
          title: item.title,
          text: item.text,
          href: galleryHref(item.seance),
          contact: contactHref(item.seance),
          image: coverFor(item.seance) ?? still(item.still, item.focalX, item.focalY),
        }))

  const steps = page.steps.length > 0 ? page.steps : proposedSteps
  const realFrames = projects.flatMap((project) => (project.cover ? [project.cover] : [])).slice(0, 3)
  const illustrative = realFrames.length === 0
  const frames: Array<PublicImage | null> = illustrative
    ? [
        still(family, 58, 42),
        still(couple, 72, 34),
        still(family, 36, 58),
      ]
    : realFrames
  const glanceCount = frames.length >= 3 ? 'is-3' : frames.length === 2 ? 'is-2' : 'is-1'

  return (
    <article className="life">
      <section className="life-hero">
        <div className="life-hero-copy">
          <p className="life-kicker">Photographie pour les particuliers</p>
          <h1>
            Les instants qui comptent
            <span>méritent de rester.</span>
          </h1>
          <p className="life-lead">{page.intro ?? heroText}</p>
          <div className="life-actions">
            <a className="life-button" href="#prestations">
              Voir les séances
              <span aria-hidden="true">↓</span>
            </a>
            <Link className="life-quiet" href={contactHref()}>Parlons de votre séance</Link>
          </div>
        </div>
        <figure className="life-hero-visual">
          <div className="life-photo life-hero-photo">
            <Photo image={coverFor('famille') ?? realFrames[0] ?? still(family, 64, 40)} priority sizes="(min-width: 900px) 52vw, 100vw" />
          </div>
          <figcaption>
            Des souvenirs vrais, à votre image.
          </figcaption>
        </figure>
      </section>

      <section className="life-approach">
        <div>
          <p className="life-kicker">Vos histoires, vos émotions</p>
          <h2>Des souvenirs qui vous ressemblent.</h2>
        </div>
        <div className="life-approach-copy">
          <span className="life-filet" aria-hidden="true" />
          <p>{approachText}</p>
        </div>
      </section>

      <section className="life-offers" id="prestations">
        <div className="life-offers-head">
          <div>
            <p className="life-kicker">Les prestations</p>
            <h2>À chaque histoire, ses images.</h2>
          </div>
          <p>Chaque moment mérite une attention particulière. Découvrez les séances qui peuvent raconter le vôtre.</p>
        </div>
        <ul className="life-grid">
          {offers.map((offer) => (
            <li key={offer.id}>
              <a className={offer.image ? 'life-card' : 'life-card is-text-only'} href={offer.image ? offer.href : offer.contact}>
                {offer.image ? (
                  <span className="life-photo life-card-photo">
                    <Photo image={offer.image} sizes="(min-width: 900px) 36vw, 100vw" />
                  </span>
                ) : null}
                <span className="life-card-copy">
                  <span className="life-index">{offer.index}</span>
                  {offer.category ? <span className="life-index">{offer.category}</span> : null}
                  <h3>{offer.title}</h3>
                  {offer.text ? <p>{offer.text}</p> : null}
                  <span className="life-more">
                    {offer.image ? 'Découvrir les réalisations' : 'Parler de votre séance'}
                    <span aria-hidden="true">→</span>
                  </span>
                </span>
              </a>
              {offer.image ? <a className="life-follow" href={offer.contact}>Discuter de votre séance</a> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="life-offers" id="galeries">
        <div className="life-offers-head">
          <div>
            <p className="life-kicker">Les galeries</p>
            <h2>Des séries à parcourir.</h2>
          </div>
          <p>Ouvrez un dossier pour voir les photographies, puis écrivez-moi si l’une de ces séances vous parle.</p>
        </div>
        <OfferBoard
          base="/particuliers"
          param="seance"
          anchor="galeries"
          active={seance}
          options={lifeOfferings}
          items={portfolio.projects}
          total={portfolio.total}
          audience="particuliers"
          contactLabel="Discuter de votre séance"
        />
      </section>

      {services.length > 0 ? (
        <section className="life-published">
          <p className="life-kicker">Publié</p>
          <h2>Précisions déjà en ligne</h2>
          {services.map((service) => (
            <ServiceSummary key={service.id} service={service} />
          ))}
        </section>
      ) : null}

      <section className="life-steps" aria-labelledby="deroulement-titre">
        <div className="life-band">
          <p className="life-kicker">Comment ça se passe ?</p>
          <h2 id="deroulement-titre">Une expérience simple, du premier échange aux souvenirs.</h2>
          <ol>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="life-num">{String(index + 1).padStart(2, '0')}</span>
                <h3>{step.title}</h3>
                {step.text ? <p>{step.text}</p> : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {page.options ? (
        <section className="life-note">
          <h2>Précisions</h2>
          <p>{page.options}</p>
        </section>
      ) : null}

      {illustrative && demo ? (
        <section className="life-glance">
          <div className="life-glance-head">
            <h2>Quelques instants, en images.</h2>
            <p>
              Un aperçu de ces histoires photographiées, à découvrir plus en détail dans mes réalisations.
            </p>
          </div>
          <div className={`life-mosaic ${glanceCount}`}>
            {frames.map((image, index) => (
              <div className={index === 0 ? 'life-photo is-tall' : 'life-photo'} key={`regard-${index}`}>
                <Photo image={image} sizes={index === 0 ? '(min-width: 900px) 34vw, 100vw' : '(min-width: 900px) 22vw, 50vw'} />
              </div>
            ))}
          </div>
          <Link className="life-quiet is-strong" href="/realisations?categorie=particuliers">
            Explorer les réalisations
            <span aria-hidden="true">→</span>
          </Link>
        </section>
      ) : null}

      {testimonials.length > 0 ? (
        <section className="life-notes">
          <h2>Retours publiés</h2>
          <ul className="quote-list">
            {testimonials.map((item) => (
              <li key={item.id}>
                <blockquote>
                  <p>{item.quote}</p>
                  <footer>
                    {item.displayName}
                    {item.serviceLabel ? ` · ${item.serviceLabel}` : ''}
                  </footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="life-close">
        <div className="life-band is-center">
          <h2>Et si on racontait votre histoire ?</h2>
          <p>Une idée, une occasion à immortaliser ou simplement quelques questions ? Parlons-en ensemble.</p>
          <Link className="life-button is-light" href={contactHref()}>
            Discuter de votre projet
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </article>
  )
}
