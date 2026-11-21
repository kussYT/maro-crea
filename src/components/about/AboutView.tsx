import Link from 'next/link'

import { RevealedImage } from '@/components/RevealedImage'
import type { AboutContent, PublicImage } from '@/lib/content/public'

const intro =
  'Photographe et créatrice de contenu, j’accompagne les particuliers et les professionnels pour raconter leurs histoires en images.'

const vision =
  'J’aime les images qui racontent quelque chose de vrai : un savoir-faire, une émotion, un moment de vie, une idée. Mon approche est sensible, naturelle et tournée vers l’humain, pour créer des contenus qui vous ressemblent vraiment.'

const hook = 'Créer des images qui ont du sens, qui mettent en valeur ce qui vous anime et qui laissent une trace.'

const approach =
  'Que votre projet soit personnel ou professionnel, chaque histoire mérite une attention particulière. L’objectif est de créer ensemble des images qui vous ressemblent.'

const pillars = [
  {
    title: 'Authenticité',
    text: 'Des images sincères et naturelles.',
    icon: 'leaf',
  },
  {
    title: 'Proximité',
    text: 'Une relation simple et de confiance.',
    icon: 'people',
  },
  {
    title: 'Créativité',
    text: 'Un regard sensible et des idées sur mesure.',
    icon: 'spark',
  },
] as const

export type AboutPhoto = {
  image: PublicImage
  href?: string
  label: string
}

function Arrow() {
  return (
    <svg className="about-arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  )
}

function PillarIcon({ name }: { name: (typeof pillars)[number]['icon'] }) {
  if (name === 'leaf') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 19C8 11 13 6 20 4c-1 8-6 14-15 15z" />
        <path d="M9 14c2-1 4-3 6-6" />
      </svg>
    )
  }
  if (name === 'people') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="9" cy="9" r="2.2" />
        <circle cx="15.5" cy="9.5" r="1.8" />
        <path d="M4.8 17.5c.6-2.2 2.2-3.3 4.2-3.3s3.6 1.1 4.2 3.3" />
        <path d="M13.2 14.4c1.5-.2 2.8.5 3.5 2.1" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4.5v3M12 16.5v3M4.5 12h3M16.5 12h3" />
      <path d="M7.2 7.2l2 2M14.8 14.8l2 2M16.8 7.2l-2 2M9.2 14.8l-2 2" />
    </svg>
  )
}

function Frame({ image, priority = false, sizes }: { image: PublicImage; priority?: boolean; sizes: string }) {
  return (
    <span className="about-frame">
      <RevealedImage image={image} priority={priority} sizes={sizes} tone="ink" />
    </span>
  )
}

export function AboutView({
  about,
  demo,
  visionImage,
  familyImage,
  craftImage,
  photos,
}: {
  about: AboutContent
  demo: boolean
  visionImage: PublicImage | null
  familyImage: PublicImage | null
  craftImage: PublicImage | null
  photos: AboutPhoto[]
}) {
  const portrait = about.portrait ?? (demo ? portraitFallback : null)

  return (
    <article className="about">
      <section className={portrait ? 'about-hero' : 'about-hero is-text-only'}>
        <div className="about-hero-copy">
          <p className="about-kicker">À propos</p>
          {about.headline ? (
            <h1>{about.headline}</h1>
          ) : (
            <h1>
              Derrière Maro Créa,
              <br />
              il y a <em>Romane.</em>
            </h1>
          )}
          <p>{about.presentation || intro}</p>
          <Link className="about-btn" href="/realisations">
            Découvrir mon travail
            <Arrow />
          </Link>
        </div>
        {portrait ? (
          <div className="about-hero-photo">
            <Frame image={portrait} priority sizes="(min-width: 800px) 52vw, 100vw" />
          </div>
        ) : null}
      </section>

      <section className={visionImage ? 'about-vision' : 'about-vision is-text-only'}>
        {visionImage ? (
          <div className="about-vision-photo">
            <Frame image={visionImage} sizes="(min-width: 900px) 42vw, 100vw" />
          </div>
        ) : null}
        <div className="about-vision-copy">
          <p className="about-kicker">Ma vision</p>
          <h2>
            Une photographie
            <br />
            au plus proche <em>du réel.</em>
          </h2>
          <p>{about.story || vision}</p>
          <ul className="about-pillars">
            {pillars.map((pillar) => (
              <li key={pillar.title}>
                <span className="about-pillar-icon">
                  <PillarIcon name={pillar.icon} />
                </span>
                <span>
                  <strong>{pillar.title}</strong>
                  {pillar.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about-univers">
        <p className="about-kicker">Mon univers</p>
        <h2>Deux univers, une même approche.</h2>
        <div className="about-paths">
          <Link className={familyImage ? 'about-card' : 'about-card is-text-only'} href="/particuliers">
            {familyImage ? <Frame image={familyImage} sizes="(min-width: 800px) 46vw, 100vw" /> : null}
            <span className="about-card-copy">
              <span className="about-card-title">Particuliers</span>
              <span>Immortaliser vos moments de vie, vos liens et vos émotions.</span>
              <span className="about-card-cta">
                Découvrir les séances
                <Arrow />
              </span>
            </span>
          </Link>
          <Link className={craftImage ? 'about-card' : 'about-card is-text-only'} href="/professionnels">
            {craftImage ? <Frame image={craftImage} sizes="(min-width: 800px) 46vw, 100vw" /> : null}
            <span className="about-card-copy">
              <span className="about-card-title">Professionnels</span>
              <span>Mettre en lumière votre savoir-faire, vos projets et votre activité.</span>
              <span className="about-card-cta">
                Découvrir les prestations
                <Arrow />
              </span>
            </span>
          </Link>
        </div>
      </section>

      <section className="about-note">
        <p className="about-lead">
          <span className="about-mark" aria-hidden="true">
            “
          </span>
          {about.activities || hook}
        </p>
        <p className="about-aside">{about.approach || approach}</p>
      </section>

      <section className="about-work">
        {photos.length > 0 ? (
          <div className="about-shots">
            {photos.map((photo) =>
              photo.href ? (
                <Link key={photo.href} className="about-shot" href={photo.href} aria-label={photo.label}>
                  <Frame image={photo.image} sizes="(min-width: 800px) 18vw, 30vw" />
                </Link>
              ) : (
                <div key={photo.image.src} className="about-shot">
                  <Frame image={photo.image} sizes="(min-width: 800px) 18vw, 30vw" />
                </div>
              ),
            )}
          </div>
        ) : null}
        <div className="about-work-copy">
          <p className="about-kicker">Mes réalisations</p>
          <h2>Découvrez mon travail en images.</h2>
          <p>Une sélection de projets et de séances pour explorer mes deux univers.</p>
          <Link className="about-btn" href="/realisations">
            Voir les réalisations
            <Arrow />
          </Link>
        </div>
      </section>

      <section className="about-close">
        <h2>Et si on discutait de votre projet ?</h2>
        <p>
          Que vous soyez un particulier ou un professionnel, parlons de vos envies et imaginons ensemble des images qui
          vous ressemblent.
        </p>
        <Link className="about-btn is-ivory" href="/contact">
          Parler de votre projet
          <Arrow />
        </Link>
      </section>
    </article>
  )
}

const portraitFallback: PublicImage = {
  src: '/a-propos/hero.jpg',
  srcSet: '',
  alt: 'Tasse en céramique sur une table sombre',
  width: 1152,
  height: 864,
  focalX: 100,
  focalY: 46,
}
