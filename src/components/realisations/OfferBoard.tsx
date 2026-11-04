import { ProjectGrid } from '@/components/realisations/Portfolio'
import type { PublicProjectCard } from '@/lib/content/public'
import { contactPath, filterByOffering } from '@/lib/galleries/offers'

import '@/app/(site)/realisations/realisations.css'

export function OfferBoard({
  base,
  param,
  anchor,
  active,
  options,
  items,
  audience,
  contactLabel,
}: {
  base: '/particuliers' | '/professionnels'
  param: 'seance' | 'prestation'
  anchor: string
  active: string | null
  options: readonly { id: string; label: string }[]
  items: PublicProjectCard[]
  audience: 'particuliers' | 'professionnels'
  contactLabel: string
}) {
  const href = (value: string | null) => {
    const hash = `#${anchor}`
    if (!value) return `${base}${hash}`
    return `${base}?${param}=${encodeURIComponent(value)}${hash}`
  }
  const shown = filterByOffering(items, active)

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
      {shown.length > 0 ? (
        <ProjectGrid
          key={active ?? 'toutes'}
          initial={shown}
          total={shown.length}
          audience={audience}
          offering={active}
          sort="recents"
          returnToken={null}
        />
      ) : (
        <p className="folio-empty">Les réalisations de cette prestation apparaîtront ici.</p>
      )}
      <a className="offer-contact" href={contactPath(audience, active)}>
        {contactLabel}
        <span aria-hidden="true">→</span>
      </a>
    </div>
  )
}
