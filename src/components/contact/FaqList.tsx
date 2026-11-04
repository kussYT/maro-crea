'use client'

import { useId, useState } from 'react'

export function FaqList({ items }: { items: Array<{ question: string; answer: string }> }) {
  const [open, setOpen] = useState<number | null>(null)
  const baseId = useId()
  return (
    <div className="contact-accordion">
      {items.map((item, index) => {
        const expanded = open === index
        const panelId = `${baseId}-${index}`
        return (
          <div key={item.question} className={expanded ? 'is-open' : undefined}>
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : index)}
              >
                {item.question}
                <span aria-hidden="true">{expanded ? '–' : '+'}</span>
              </button>
            </h3>
            <div id={panelId} role="region" hidden={!expanded}>
              <p>{item.answer}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
