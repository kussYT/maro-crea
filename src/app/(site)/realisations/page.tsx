import type { Metadata } from 'next'
import Link from 'next/link'

import { RevealedImage } from '@/components/RevealedImage'
import { PortfolioFilters, ProjectGrid } from '@/components/realisations/Portfolio'
import { loadPortfolio } from '@/lib/content/public'
import { demoFolders, universePictures } from '@/lib/galleries/demo'
import { contactPath, lifeOfferings, proOfferings } from '@/lib/galleries/offers'
import { isHomeDemoEnabled } from '@/lib/home/demo'
import {
  isPortfolioAudience,
  isPortfolioOffering,
  portfolioHref,
  returnToken,
  type PortfolioAudience,
} from '@/lib/galleries/portfolio-url'

import './realisations.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Réalisations',
  description: 'Explorez une sélection de galeries et découvrez l’univers photographique de Maro Créa.',
}

type Args = {
  searchParams: Promise<{ categorie?: string; prestation?: string; tri?: string }>
}

const universes: Array<{
  id: PortfolioAudience
  title: string
  text: string
  image: (typeof universePictures)['particuliers']
}> = [
  {
    id: 'particuliers',
    title: 'Particuliers',
    text: 'Des souvenirs qui traversent le temps',
    image: universePictures.particuliers,
  },
  {
    id: 'professionnels',
    title: 'Professionnels',
    text: 'Des images au service de votre univers',
    image: universePictures.professionnels,
  },
]

export default async function RealisationsPage({ searchParams }: Args) {
  const params = await searchParams
  const categorie = isPortfolioAudience(params.categorie) ? params.categorie : null
  const prestation = categorie && isPortfolioOffering(categorie, params.prestation) ? params.prestation : null
  const tri = params.tri === 'anciens' ? 'anciens' : 'recents'
  const demoOn = isHomeDemoEnabled()
  const [portfolio, lifeSample, proSample] = await Promise.all([
    loadPortfolio({ audience: categorie, offering: prestation, sort: tri }),
    loadPortfolio({ audience: 'particuliers', limit: 1 }),
    loadPortfolio({ audience: 'professionnels', limit: 1 }),
  ])
  const demo = portfolio.total === 0 && !prestation && demoOn
  const examples = demo ? demoFolders(categorie) : []
  const filters = categorie === 'professionnels' ? proOfferings : categorie === 'particuliers' ? lifeOfferings : null
  const token = returnToken({ categorie, prestation, tri })

  return (
    <article className="folio">
      <header className="folio-hero">
        <div className="folio-hero-copy">
          <p className="folio-kicker">Réalisations<span aria-hidden="true" /></p>
          <h1>Des histoires racontées en images.</h1>
          <p>Explorez une sélection de galeries et découvrez l’univers photographique de Maro Créa.</p>
        </div>
      </header>

      <section className="folio-universes" aria-label="Choisir un univers">
        {universes.map((universe) => {
          const active = categorie === universe.id
          const publishedCover = (universe.id === 'particuliers' ? lifeSample : proSample).projects[0]?.cover
          const image = publishedCover ?? (demoOn ? universe.image : null)
          return (
            <Link
              key={universe.id}
              className={`folio-universe${active ? ' is-on' : ''}${image ? '' : ' is-text-only'}`}
              href={`${portfolioHref({ categorie: universe.id, tri })}#portfolio-titre`}
              aria-current={active ? 'true' : undefined}
            >
              {image ? (
                <>
                  <span className="folio-photo">
                    <RevealedImage image={image} priority sizes="(min-width: 800px) 46vw, 100vw" />
                  </span>
                  <span className="folio-universe-shade" aria-hidden="true" />
                </>
              ) : null}
              <span className="folio-universe-copy">
                <span className="folio-universe-title">{universe.title}</span>
                <span className="folio-universe-text">{universe.text}</span>
              </span>
              <span className="folio-universe-go" aria-hidden="true">
                →
              </span>
            </Link>
          )
        })}
      </section>

      <section className="folio-board" aria-labelledby="portfolio-titre">
        <div className="folio-explore-head">
          <h2 id="portfolio-titre" tabIndex={-1}>Explorez les réalisations</h2>
          <p className="folio-explore-label">Galeries photographiques</p>
        </div>
        {filters ? (
          <nav className="folio-filters" aria-label="Filtrer les réalisations">
            <Link
              href={portfolioHref({ categorie, tri })}
              scroll={false}
              aria-current={prestation ? undefined : 'page'}
              className={prestation ? undefined : 'is-on'}
            >
              Toutes
            </Link>
            {filters.map((filter) => {
              const active = prestation === filter.id
              return (
                <Link
                  key={filter.id}
                  href={portfolioHref({ categorie, prestation: filter.id, tri })}
                  scroll={false}
                  aria-current={active ? 'page' : undefined}
                  className={active ? 'is-on' : undefined}
                >
                  {filter.label}
                </Link>
              )
            })}
          </nav>
        ) : null}
        {portfolio.total > 0 ? (
          <PortfolioFilters categorie={categorie} prestation={prestation} tri={tri} counts={null} sortable showAudiences={false} />
        ) : null}

        {portfolio.projects.length > 0 ? (
          <ProjectGrid
            key={`${categorie ?? 'tous'}-${prestation ?? 'toutes'}-${tri}`}
            initial={portfolio.projects}
            total={portfolio.total}
            audience={categorie}
            offering={prestation}
            sort={tri}
            returnToken={token}
          />
        ) : examples.length > 0 ? (
          <ProjectGrid
            key={`apercu-${categorie ?? 'tous'}`}
            initial={examples}
            total={examples.length}
            audience={categorie}
            offering={null}
            sort="recents"
            returnToken={token}
          />
        ) : (
          <div className="folio-empty">
            <p>Aucune galerie publiée pour cette sélection.</p>
            <Link className="offer-contact" href={contactPath(categorie, prestation)}>
              Parler de votre projet
            </Link>
          </div>
        )}
        {examples.length > 0 ? (
          <p className="folio-provisional">Photographies provisoires utilisées pour présenter le fonctionnement du portfolio.</p>
        ) : null}
      </section>

      {portfolio.projects.length > 0 || examples.length > 0 ? (
        <section className="folio-close is-inset">
          <h2>Votre histoire mérite aussi d’être racontée.</h2>
          <p>Vous avez un projet en tête ? Parlons-en et imaginons ensemble des images qui vous ressemblent.</p>
          <Link className="folio-button" href="/contact">
            Parler de mon projet
            <span aria-hidden="true">→</span>
          </Link>
        </section>
      ) : null}
    </article>
  )
}
