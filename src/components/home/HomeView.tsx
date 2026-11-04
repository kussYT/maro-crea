import Link from 'next/link'

import { RevealedImage } from '@/components/RevealedImage'
import type { CoordinatesContent } from '@/lib/content/public'
import type { HomeAudienceCard, HomeViewModel } from '@/lib/home/compose'

import { HomeGallery } from './HomeGallery'
import { HomeOpening } from './HomeOpening'
import { HomeTrust } from './HomeTrust'

function AudienceCard({ card }: { card: HomeAudienceCard }) {
  return (
    <article className="audience-card">
      {card.image.image ? (
        <RevealedImage image={card.image.image} sizes="(min-width: 981px) 24vw, (min-width: 641px) 46vw, 100vw" />
      ) : (
        <p className="audience-empty">Photographie à venir</p>
      )}
      <div className="audience-copy">
        <p className="kicker">{card.kicker}</p>
        <h2>{card.title}</h2>
        <p>{card.text}</p>
        <Link className="audience-link" href={card.href}>
          {card.action}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}

export function HomeView({ view, coordinates }: { view: HomeViewModel; coordinates: CoordinatesContent }) {
  return (
    <article className="home">
      <HomeOpening title={view.title} intro={view.intro} family={view.family} couple={view.couple} pro={view.pro} />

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
