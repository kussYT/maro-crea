import Link from 'next/link'

import { RevealedImage } from '@/components/RevealedImage'
import type { HomeOpeningVisual, HomeTitle } from '@/lib/home/compose'

function Title({ title }: { title: HomeTitle }) {
  if (title.plain) return <h1 className="hero-title">{title.plain}</h1>
  return (
    <h1 className="hero-title">
      <span className="title-lead">{title.lead}</span>
      <span className="is-sand">{title.emphasis}</span>
    </h1>
  )
}

function Photo({
  visual,
  variant,
  priority = false,
  sizes,
}: {
  visual: HomeOpeningVisual
  variant: 'family' | 'couple' | 'pro'
  priority?: boolean
  sizes: string
}) {
  if (!visual.image) {
    return (
      <div className={`hero-photo is-${variant} is-empty`}>
        <p>Photographie à venir</p>
      </div>
    )
  }

  return (
    <div className={`hero-photo is-${variant}`}>
      <RevealedImage image={visual.image} priority={priority} sizes={sizes} />
    </div>
  )
}

export function HomeOpening({
  title,
  intro,
  family,
  couple,
  pro,
}: {
  title: HomeTitle
  intro: string
  family: HomeOpeningVisual
  couple: HomeOpeningVisual
  pro: HomeOpeningVisual
}) {
  return (
    <section className="hero">
      <div className="hero-stain" aria-hidden="true" />
      <div className="hero-copy">
        <Title title={title} />
        {intro ? <p className="hero-intro">{intro}</p> : null}
        <div className="hero-actions">
          <Link className="pill is-solid" href="/realisations">
            Découvrir mes réalisations
            <span aria-hidden="true">→</span>
          </Link>
          <Link className="pill" href="/contact">
            Parler de votre projet
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <div className="hero-photos">
        <Photo visual={family} variant="family" priority sizes="(min-width: 801px) 34vw, 50vw" />
        <Photo visual={couple} variant="couple" priority sizes="(min-width: 801px) 40vw, 100vw" />
        <Photo visual={pro} variant="pro" sizes="(min-width: 801px) 30vw, 50vw" />
      </div>
    </section>
  )
}
