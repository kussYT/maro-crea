'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { RevealedImage } from '@/components/RevealedImage'
import type { PublicProjectCard } from '@/lib/content/public'
import { offeringLabel } from '@/lib/galleries/offers'

import { moreProjects } from '@/app/(site)/realisations/actions'
import { projectHref } from '@/lib/galleries/portfolio-url'

const audienceLabels = {
  particuliers: 'Particuliers',
  professionnels: 'Professionnels',
} as const

function query(categorie: string | null, prestation: string | null, tri: 'recents' | 'anciens') {
  const params = new URLSearchParams()
  if (categorie) params.set('categorie', categorie)
  if (prestation) params.set('prestation', prestation)
  if (tri === 'anciens') params.set('tri', 'anciens')
  const value = params.toString()
  return value ? `/realisations?${value}` : '/realisations'
}

export function PortfolioFilters({
  categorie,
  prestation = null,
  tri,
  counts,
  sortable,
  showAudiences = true,
}: {
  categorie: 'particuliers' | 'professionnels' | null
  prestation?: string | null
  tri: 'recents' | 'anciens'
  counts: { all: number; particuliers: number; professionnels: number } | null
  sortable: boolean
  showAudiences?: boolean
}) {
  const router = useRouter()
  const filters = [
    { id: null, label: 'Tout voir', count: counts?.all ?? null },
    { id: 'particuliers' as const, label: 'Particuliers', count: counts?.particuliers ?? null },
    { id: 'professionnels' as const, label: 'Professionnels', count: counts?.professionnels ?? null },
  ]

  return (
    <div className="folio-tools">
      {showAudiences ? <div className="folio-filters" role="navigation" aria-label="Filtrer les réalisations">
        {filters.map((filter) => {
          const active = categorie === filter.id
          return (
            <Link
              key={filter.label}
              href={query(filter.id, null, tri)}
              scroll={false}
              aria-current={active ? 'page' : undefined}
              className={active ? 'is-on' : undefined}
            >
              {filter.label}
              {filter.count != null ? <span>{filter.count}</span> : null}
            </Link>
          )
        })}
      </div> : null}
      {sortable ? (
      <label className="folio-sort">
        <span>Trier par :</span>
        <select
          value={tri}
          onChange={(event) => {
            const next = event.target.value === 'anciens' ? 'anciens' : 'recents'
            router.push(query(categorie, prestation, next), { scroll: false })
          }}
        >
          <option value="recents">Les plus récents</option>
          <option value="anciens">Les plus anciens</option>
        </select>
      </label>
      ) : null}
    </div>
  )
}

export function ProjectGrid({
  initial,
  total,
  audience,
  offering,
  sort,
  returnToken,
}: {
  initial: PublicProjectCard[]
  total: number
  audience: 'particuliers' | 'professionnels' | null
  offering: string | null
  sort: 'recents' | 'anciens'
  returnToken: string | null
}) {
  const [items, setItems] = useState(initial)
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const remaining = total - items.length

  async function loadMore() {
    setPending(true)
    setFailed(false)
    try {
      const next = await moreProjects({ audience, offering, sort, page: page + 1 })
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id))
        return [...current, ...next.projects.filter((item) => !seen.has(item.id))]
      })
      setPage((value) => value + 1)
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <ul className="folio-editorial">
        {items.map((project, index) => {
          const labels = project.offerings.flatMap((item) => {
            const label = offeringLabel(item)
            return label ? [label] : []
          })
          const meta = project.illustrative
            ? 'Démonstration'
            : labels[0] ?? (project.audience ? audienceLabels[project.audience] : null)
          return (
            <li key={project.id}>
              <Link className="folio-card" href={projectHref(project.slug, returnToken)}>
                <span className="folio-photo">
                  {project.cover ? (
                    <RevealedImage image={project.cover} priority={index < 3} sizes="(min-width: 1100px) 28vw, (min-width: 700px) 46vw, 100vw" />
                  ) : (
                    <span className="folio-missing">Photographie à venir</span>
                  )}
                </span>
                <span className="folio-card-meta">
                  <span>
                    <span className="folio-name">{project.title}</span>
                    {meta ? <span className="folio-kind">{meta}</span> : null}
                    <span className="folio-open">Découvrir la galerie</span>
                  </span>
                  <span className="folio-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      {remaining > 0 ? (
        <p className="folio-more">
          <button type="button" onClick={loadMore} disabled={pending}>
            {pending ? 'Chargement…' : 'Charger plus de réalisations'}
            {pending ? null : <span aria-hidden="true">↓</span>}
          </button>
        </p>
      ) : null}
      {failed ? <p className="folio-note">Le chargement n’a pas abouti. Vous pouvez réessayer.</p> : null}
    </>
  )
}
