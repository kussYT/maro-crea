import type { ReactNode } from 'react'
import Link from 'next/link'

export function PageFrame({
  title,
  kicker,
  intro,
  introPending = false,
  companion,
  className,
  children,
}: {
  title: string
  kicker?: string
  intro?: string
  introPending?: boolean
  companion?: { href: string; label: string }
  className?: string
  children?: ReactNode
}) {
  return (
    <article className={className ? `page ${className}` : 'page'}>
      <header className="page-head">
        {kicker ? <p className="kicker">{kicker}</p> : null}
        <h1>{title}</h1>
        {intro ? <p className={introPending ? 'pending page-intro' : 'page-intro'}>{intro}</p> : null}
        {companion ? (
          <Link className="arrow-link" href={companion.href}>
            {companion.label}
            <span aria-hidden="true">↗</span>
          </Link>
        ) : null}
      </header>
      {children}
    </article>
  )
}

export function EmptySlot({ title, id }: { title: string; id?: string }) {
  return (
    <section id={id} className="slot">
      <h2>{title}</h2>
      <p className="pending">Emplacement vide. Texte non publié.</p>
    </section>
  )
}
