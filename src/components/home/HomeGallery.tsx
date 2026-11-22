'use client'

import Link from 'next/link'

import { HomeArrow } from './HomeArrow'
import { useState } from 'react'

import { RevealedImage } from '@/components/RevealedImage'
import type { HomeFilter, HomeGalleryItem } from '@/lib/home/compose'

function kickerOf(item: HomeGalleryItem): string | null {
  if (item.category) return item.category
  if (item.audience === 'particuliers') return 'Particuliers'
  if (item.audience === 'professionnels') return 'Professionnels'
  return null
}

function mosaicClass(count: number): string {
  if (count <= 1) return 'is-1'
  if (count >= 8) return 'is-8'
  return `is-${count}`
}

export function HomeGallery({
  items,
  filters,
  intro,
}: {
  items: HomeGalleryItem[]
  filters: HomeFilter[]
  intro: string
}) {
  const [active, setActive] = useState('tout')
  const visible = items.filter((item) => {
    if (active === 'tout') return true
    return item.category === active || item.audience === active
  })
  const countLabel = visible.length === 1 ? '1 réalisation affichée' : `${visible.length} réalisations affichées`

  return (
    <section className="realisations" id="realisations" aria-labelledby="realisations-titre">
      <div className="realisations-head">
        <div className="realisations-title">
          <h2 id="realisations-titre">Réalisations</h2>
        </div>
        <p className="realisations-intro">{intro}</p>
      </div>
      {filters.length > 0 ? (
        <div className="filters" role="group" aria-label="Filtrer les réalisations">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={active === filter.id ? 'filter is-on' : 'filter'}
              aria-pressed={active === filter.id}
              onClick={() => setActive(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      ) : null}
      <p className="is-sr" aria-live="polite">
        {items.length === 0 ? 'Aucune réalisation publiée' : countLabel}
      </p>
      {items.length === 0 ? (
        <p className="mosaic-note">Les réalisations publiées apparaîtront ici.</p>
      ) : visible.length > 0 ? (
        <div className={`mosaic ${mosaicClass(visible.length)}`}>
          {visible.map((item) => {
            const kicker = kickerOf(item)
            return (
              <Link key={item.id} className="mosaic-item" href={item.href} aria-label={item.title ? `Ouvrir la galerie : ${item.label}` : item.label}>
                {item.image ? (
                  <RevealedImage image={item.image} sizes="(min-width: 981px) 32vw, (min-width: 641px) 48vw, 100vw" />
                ) : (
                  <span className="mosaic-empty">Photographie à venir</span>
                )}
                <span className="mosaic-shade" aria-hidden="true" />
                <span className="mosaic-meta">
                  <span className="mosaic-copy">
                    {kicker ? <span className="mosaic-kicker">{kicker}</span> : null}
                    {item.title ? <span className="mosaic-title">{item.title}</span> : null}
                    {item.title ? <span className="mosaic-open">Ouvrir la galerie</span> : null}
                  </span>
                  <HomeArrow plain />
                </span>
              </Link>
            )
          })}
        </div>
      ) : (
        <p className="mosaic-note">Aucune réalisation dans cette sélection.</p>
      )}
      <p className="realisations-more">
        <Link href="/realisations">
          Voir plus de réalisations
        </Link>
      </p>
    </section>
  )
}
