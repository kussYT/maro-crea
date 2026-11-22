import Link from 'next/link'

import { HomeArrow } from './HomeArrow'

import { RevealedImage } from '@/components/RevealedImage'
import type { CoordinatesContent } from '@/lib/content/public'
import type { HomeAudienceCard, HomeViewModel } from '@/lib/home/compose'

import { HomeGallery } from './HomeGallery'
import { HomeOpening } from './HomeOpening'
import { HomeTrust } from './HomeTrust'

function AudienceCard({ card }: { card: HomeAudienceCard }) {
  return (
    <article className={card.image.image ? 'audience-card' : 'audience-card is-text-only'}>
      {card.image.image ? (
        <RevealedImage image={card.image.image} sizes="(min-width: 981px) 24vw, (min-width: 641px) 46vw, 100vw" />
      ) : null}
      <div className="audience-copy">
        <h2>{card.kicker}</h2>
        {card.title !== card.kicker ? <p className="audience-tagline">{card.title}</p> : null}
        <p>{card.text}</p>
        <Link className="audience-link" href={card.href}>
          {card.action}
          <HomeArrow />
        </Link>
      </div>
    </article>
  )
}

export function HomeView({ view, coordinates }: { view: HomeViewModel; coordinates: CoordinatesContent }) {
  return (
    <article className="home">
      <HomeOpening title={view.title} intro={view.intro} family={view.family} slides={view.openingSlides} pro={view.pro} />

      <section className="audiences" aria-label="Les deux parcours">
        <AudienceCard card={view.particuliers} />
        <AudienceCard card={view.professionnels} />
      </section>

      <HomeGallery items={view.gallery} filters={view.filters} intro={view.galleryIntro} />

      <HomeTrust
        quotes={view.quotes}
        references={view.references}
        contactText={view.contactText}
        contactImage={view.contactImage}
        coordinates={coordinates}
      />
    </article>
  )
}
