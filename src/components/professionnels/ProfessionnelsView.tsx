import Link from 'next/link'

import { RevealedImage } from '@/components/RevealedImage'
import { OfferBoard } from '@/components/realisations/OfferBoard'
import { ServiceSummary } from '@/components/ServiceSummary'
import type { PageCopy, PublicImage, PublicProjectCard, PublicReference, PublicService, PublicTestimonial } from '@/lib/content/public'
import { proOfferings } from '@/lib/galleries/offers'

const illustrativeAlt = 'Photographie'
const wheel = '/demo/professionnel.jpg'
const bench = '/demo/ouverture-pro.jpg'

const offers = [
  {
    id: 'photographie',
    title: 'Photographie',
    text: 'Mettez en lumière votre savoir-faire, vos produits et votre univers.',
    still: bench,
    focalX: 78,
    focalY: 54,
  },
  {
    id: 'video',
    title: 'Vidéo',
    text: 'Racontez votre histoire en mouvement et captez l’attention de votre audience.',
    still: wheel,
    focalX: 46,
    focalY: 42,
  },
  {
    id: 'contenu',
    title: 'Création de contenu',
    text: 'Des photos et vidéos pensées pour vos réseaux et votre communication.',
    still: bench,
    focalX: 58,
    focalY: 40,
  },
  {
    id: 'evenementiel',
    title: 'Événementiel',
    text: 'Immortalisez vos événements professionnels, lancements et rencontres.',
    still: wheel,
    focalX: 62,
    focalY: 58,
  },
] as const

const proposedSteps = [
  {
    title: 'On échange',
    text: 'Nous parlons de vos besoins, de vos objectifs et de votre univers.',
  },
  {
    title: 'On imagine ensemble',
    text: 'Nous définissons le format, le déroulement et les contenus les plus pertinents.',
  },
  {
    title: 'On crée',
    text: 'Place au tournage et à la prise de vue, dans une ambiance naturelle et collaborative.',
  },
]

const heroText =
  'Photographie, vidéo et création de contenu pour les marques, entreprises et artisans qui veulent raconter leur savoir-faire, leurs projets et leurs valeurs.'

const points = [
  {
    title: 'Valoriser votre savoir-faire',
    text: 'Des images qui mettent en avant ce qui vous rend unique.',
    icon: 'mark',
  },
  {
    title: 'Des contenus authentiques',
    text: 'Un regard humain et sensible, fidèle à vos valeurs.',
    icon: 'heart',
  },
  {
    title: 'Un accompagnement sur mesure',
    text: 'Une écoute attentive, des idées et une vraie collaboration.',
    icon: 'layers',
  },
] as const

function contactHref(prestation?: string) {
  const params = new URLSearchParams({ profil: 'professionnel' })
  if (prestation) params.set('prestation', prestation)
  return `/contact?${params.toString()}`
}

function galleryHref(prestation: string) {
  return `/professionnels?prestation=${prestation}#projets`
}

function still(demo: boolean, src: string, focalX: number, focalY: number): PublicImage | null {
  if (!demo) return null
  return { src, srcSet: '', alt: illustrativeAlt, width: 1280, height: 720, focalX, focalY }
}

function Photo({ image, priority = false, sizes }: { image: PublicImage | null; priority?: boolean; sizes: string }) {
  if (!image) return <p className="pro-empty">Photographie à venir</p>
  return <RevealedImage image={image} priority={priority} sizes={sizes} />
}

function Mark({ name }: { name: (typeof points)[number]['icon'] }) {
  if (name === 'heart') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
      </svg>
    )
  }
  if (name === 'layers') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 4l8 4.5L12 13 4 8.5 12 4zM6 12.2l6 3.3 6-3.3M6 15.5l6 3.3 6-3.3" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

export function ProfessionnelsView({
  page,
  services,
  portfolio,
  hasProjects,
  references,
  testimonials,
  demo,
  prestation,
}: {
  page: PageCopy
  services: PublicService[]
  portfolio: { projects: PublicProjectCard[]; total: number }
  hasProjects: boolean
  references: PublicReference[]
  testimonials: PublicTestimonial[]
  demo: boolean
  prestation: string | null
}) {
  const steps = page.method.length > 0 ? page.method : proposedSteps

  const hero = portfolio.projects.find((project) => project.cover)?.cover ?? still(demo, wheel, 68, 42)

  return (
    <article className="pro">
      <section className={hero ? 'pro-hero' : 'pro-hero is-text-only'}>
        {hero ? (
          <div className="pro-photo pro-hero-photo">
            <Photo image={hero} priority sizes="(min-width: 800px) 68vw, 100vw" />
          </div>
        ) : null}
        {hero ? <div className="pro-hero-shade" aria-hidden="true" /> : null}
        <div className="pro-hero-copy">
          <p className="pro-kicker">
            Professionnels
            <span aria-hidden="true" />
          </p>
          <h1>
            Des images qui
            <span>
              valorisent <em>votre activité.</em>
            </span>
          </h1>
          <p>{page.intro ?? heroText}</p>
          <div className="pro-hero-actions">
            <a className="pro-button" href={hasProjects || prestation ? '#projets' : '#prestations'}>
              {hasProjects || prestation ? 'Voir les réalisations' : 'Voir les prestations'}
              <span aria-hidden="true">↓</span>
            </a>
            <Link className="pro-quiet" href={contactHref()}>Discuter de votre projet</Link>
          </div>
        </div>
      </section>

      <section className="pro-offers" id="prestations">
        <div className="pro-offers-head">
          <div>
            <p className="pro-kicker">
              Mes prestations
              <span aria-hidden="true" />
            </p>
            <h2>
              Des contenus sur mesure
              <span>pour votre activité.</span>
            </h2>
          </div>
          <p>Des images authentiques et soignées pour présenter, faire rayonner et développer votre marque.</p>
        </div>
        <ul>
          {offers.map((offer) => (
            <li key={offer.id}>
              <a className="pro-card" href={hasProjects ? galleryHref(offer.id) : contactHref(offer.id)}>
                {demo ? (
                  <span className="pro-photo pro-card-photo">
                    <Photo image={still(demo, offer.still, offer.focalX, offer.focalY)} sizes="(min-width: 1100px) 22vw, (min-width: 700px) 46vw, 100vw" />
                  </span>
                ) : null}
                <span className="pro-card-copy">
                  <h3>{offer.title}</h3>
                  <p>{offer.text}</p>
                  <span className="pro-more">
                    {hasProjects ? 'Découvrir les réalisations' : 'Parler de votre projet'}
                    <span aria-hidden="true">→</span>
                  </span>
                </span>
              </a>
              {hasProjects ? <a className="pro-follow" href={contactHref(offer.id)}>Discuter de votre projet</a> : null}
            </li>
          ))}
        </ul>
      </section>

      {services.length > 0 ? (
        <section className="pro-published">
          <p className="pro-kicker">Publié</p>
          <h2>Précisions déjà en ligne</h2>
          {services.map((service) => (
            <ServiceSummary key={service.id} service={service} />
          ))}
        </section>
      ) : null}

      <section className={demo ? 'pro-approach' : 'pro-approach is-text-only'}>
        {demo ? (
          <div className="pro-photo pro-approach-photo">
            <Photo image={still(demo, bench, 70, 48)} sizes="(min-width: 900px) 46vw, 100vw" />
          </div>
        ) : null}
        <div className="pro-approach-copy">
          <p className="pro-kicker">
            Mon approche
            <span aria-hidden="true" />
          </p>
          <h2>Un regard créatif et engagé.</h2>
          <p>
            Plus qu’une simple prestation, je vous accompagne dans la création de contenus qui ont du sens et qui
            reflètent réellement votre activité.
          </p>
          <ul>
            {points.map((point) => (
              <li key={point.title}>
                <span className="pro-icon">
                  <Mark name={point.icon} />
                </span>
                <span>
                  <strong>{point.title}</strong>
                  <p>{point.text}</p>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pro-steps" aria-labelledby="methode-titre">
        <div className="pro-band">
          <p className="pro-kicker">
            Comment on travaille ensemble ?
            <span aria-hidden="true" />
          </p>
          <h2 id="methode-titre">Un accompagnement simple et efficace.</h2>
          <ol>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="pro-num">{String(index + 1).padStart(2, '0')}</span>
                <h3>{step.title}</h3>
                {step.text ? <p>{step.text}</p> : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {hasProjects || prestation ? (
        <section className="pro-projects is-board" id="projets">
          <div className="pro-projects-copy">
            <p className="pro-kicker">
              Quelques projets
              <span aria-hidden="true" />
            </p>
            <h2>{portfolio.total ? 'Des collaborations en images.' : 'Réalisations par prestation'}</h2>
            {portfolio.total ? <p>Ouvrez un dossier pour voir les photographies.</p> : null}
            {hasProjects ? <Link className="pro-button is-ink" href="/realisations?categorie=professionnels">
              Explorer les réalisations
              <span aria-hidden="true">→</span>
            </Link> : null}
          </div>
          <OfferBoard
            base="/professionnels"
            param="prestation"
            anchor="projets"
            active={prestation}
            options={proOfferings}
            items={portfolio.projects}
            total={portfolio.total}
            audience="professionnels"
            contactLabel="Discuter de votre projet"
            emptyMessage="Aucune réalisation publiée pour cette prestation. Parlons de ce que vous souhaitez créer."
          />
        </section>
      ) : null}

      {references.length > 0 ? (
        <section className="pro-published">
          <h2>Références publiées</h2>
          <ul className="logo-list">
            {references.map((reference) => (
              <li key={reference.id}>{reference.name}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {testimonials.length > 0 ? (
        <section className="pro-published">
          <h2>Retours publiés</h2>
          <ul className="quote-list">
            {testimonials.map((item) => (
              <li key={item.id}>
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="pro-close">
        <div className="pro-band is-center">
          <h2>Et si on imaginait votre prochain projet ?</h2>
          <p>Parlons de vos idées, de vos besoins et des contenus à créer ensemble.</p>
          <Link className="pro-button is-light" href={contactHref()}>
            Discuter de votre projet
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </article>
  )
}
