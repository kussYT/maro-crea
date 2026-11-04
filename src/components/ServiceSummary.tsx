import Link from 'next/link'

import type { PublicService } from '@/lib/content/public'

import { PublicImageView } from './PublicImage'

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export function ServiceSummary({ service }: { service: PublicService }) {
  return (
    <section id={service.key} className="slot">
      <h2>{service.name}</h2>
      <p>{service.promise}</p>
      <p>{service.shortDescription}</p>
      {service.image ? (
        <div className="frame">
          <PublicImageView image={service.image} />
        </div>
      ) : null}
      <List title="Bénéfices" items={service.benefits} />
      <List title="Inclus" items={service.included} />
      <List title="Options" items={service.options} />
      {service.price ? <p>{service.price}</p> : null}
      {service.terms ? <p>{service.terms}</p> : null}
      <p>
        <Link href={service.contactHref}>Préparer une demande</Link>
      </p>
    </section>
  )
}
