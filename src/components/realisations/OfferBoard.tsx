import { ProjectGrid } from '@/components/realisations/Portfolio'
import type { PublicProjectCard } from '@/lib/content/public'
import { contactPath } from '@/lib/galleries/offers'

import '@/app/(site)/realisations/realisations.css'

export function OfferBoard({
  base,
  param,
  anchor,
  active,
  options,
  items,
  total,
  audience,
  contactLabel,
  emptyMessage = 'Les réalisations de cette prestation apparaîtront ici.',
}: {
  base: '/particuliers' | '/professionnels'
  param: 'seance' | 'prestation'
  anchor: string
  active: string | null
  options: readonly { id: string; label: string }[]
  items: PublicProjectCard[]
  total: number
  audience: 'particuliers' | 'professionnels'
  contactLabel: string
  emptyMessage?: string
}) {
  const href = (value: string | null) => {
    const hash = `#${anchor}`
    if (!value) return `${base}${hash}`
    return `${base}?${param}=${encodeURIComponent(value)}${hash}`
  }

  return (
    <div className="offer-board">
      <nav className="folio-filters" aria-label="Filtrer les galeries">
        <a href={href(null)} aria-current={active ? undefined : 'page'}>
          Toutes
        </a>
        {options.map((option) => (
          <a key={option.id} href={href(option.id)} aria-current={active === option.id ? 'page' : undefined}>
            {option.label}
          </a>
        ))}
      </nav>
      {items.length > 0 ? (
        <ProjectGrid
          key={active ?? 'toutes'}
          initial={items}
          total={total}
          audience={audience}
          offering={active}
          sort="recents"
          returnToken={`univers:${audience}:${active ?? ''}`}
        />
      ) : (
        <p className="folio-empty">{emptyMessage}</p>
      )}
      <a className="offer-contact" href={contactPath(audience, active)}>
        {contactLabel}
        <span aria-hidden="true">→</span>
      </a>
    </div>
  )
}
