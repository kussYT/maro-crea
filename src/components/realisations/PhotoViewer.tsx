'use client'

import { useEffect, useId, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'

import { RevealedImage } from '@/components/RevealedImage'
import { FolioMasonry } from '@/components/realisations/FolioMasonry'
import type { PublicImage } from '@/lib/content/public'

export type ViewerPhoto = {
  id: string
  image: PublicImage
  caption: string | null
}

export function PhotoViewer({ photos }: { photos: ViewerPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const origin = useRef<number | null>(null)
  const titleId = useId()
  const hero = photos[0]
  const rest = photos.slice(1)
  const current = open == null ? null : photos[open]

  useEffect(() => {
    if (open == null) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (origin.current == null) closeRef.current?.focus()
    origin.current = open

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismiss()
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        step(1)
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        step(-1)
        return
      }
      if (event.key !== 'Tab') return
      const root = dialogRef.current
      if (!root) return
      const items = [...root.querySelectorAll<HTMLElement>('button:not(:disabled)')]
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  function dismiss() {
    const target = opener.current
    opener.current = null
    origin.current = null
    setOpen(null)
    requestAnimationFrame(() => target?.focus())
  }

  function step(delta: number) {
    setOpen((value) => {
      if (value == null || photos.length < 2) return value
      return (value + delta + photos.length) % photos.length
    })
  }

  function show(index: number, event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    opener.current = event.currentTarget
    origin.current = null
    setOpen(index)
  }

  if (!hero) return null

  return (
    <>
      <div className="folio-detail-cover">
        <a href={hero.image.src} className="folio-shot" aria-label="Agrandir la photographie" aria-haspopup="dialog" onClick={(event) => show(0, event)}>
          <span className="folio-photo">
            <RevealedImage image={hero.image} priority sizes="(min-width: 900px) 82rem, 100vw" />
          </span>
        </a>
      </div>
      {rest.length > 0 ? (
        <div className="folio-mosaic">
          <FolioMasonry>
            {rest.map((photo, index) => (
              <li key={photo.id}>
                <a
                  href={photo.image.src}
                  className="folio-shot"
                  aria-haspopup="dialog"
                  aria-label={photo.caption ? `Agrandir : ${photo.caption}` : 'Agrandir la photographie'}
                  onClick={(event) => show(index + 1, event)}
                >
                  <span className="folio-photo">
                    <RevealedImage
                      image={photo.image}
                      priority={index < 2}
                      sizes="(min-width: 1100px) 28vw, (min-width: 700px) 46vw, 100vw"
                    />
                  </span>
                  {photo.caption ? <span className="folio-shot-caption">{photo.caption}</span> : null}
                </a>
              </li>
            ))}
          </FolioMasonry>
        </div>
      ) : null}
      {current ? createPortal(
        <Viewer
          dialogRef={dialogRef}
          closeRef={closeRef}
          titleId={titleId}
          photo={current}
          index={open ?? 0}
          total={photos.length}
          onClose={dismiss}
          onStep={step}
        />,
        document.body,
      ) : null}
    </>
  )
}

function Viewer({
  dialogRef,
  closeRef,
  titleId,
  photo,
  index,
  total,
  onClose,
  onStep,
}: {
  dialogRef: RefObject<HTMLDivElement | null>
  closeRef: RefObject<HTMLButtonElement | null>
  titleId: string
  photo: ViewerPhoto
  index: number
  total: number
  onClose: () => void
  onStep: (delta: number) => void
}) {
  const startX = useRef<number | null>(null)

  return (
    <div
      className="viewer"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="viewer-bar">
        <p id={titleId}>
          <span className="viewer-count" aria-live="polite">
            {index + 1} / {total}
          </span>
          {photo.caption ? <span className="viewer-caption">{photo.caption}</span> : null}
        </p>
        <button ref={closeRef} type="button" onClick={onClose}>
          Fermer
        </button>
      </div>
      <button type="button" className="viewer-prev" aria-label="Photographie précédente" onClick={() => onStep(-1)} disabled={total < 2}>
        <span aria-hidden="true">‹</span>
      </button>
      <div
        className="viewer-stage"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
        onPointerDown={(event) => {
          startX.current = event.clientX
        }}
        onPointerCancel={() => {
          startX.current = null
        }}
        onPointerUp={(event) => {
          if (startX.current == null) return
          const delta = event.clientX - startX.current
          startX.current = null
          if (delta > 48) onStep(-1)
          if (delta < -48) onStep(1)
        }}
      >
        <img
          src={photo.image.src}
          srcSet={photo.image.srcSet || undefined}
          sizes="(min-width: 960px) 88vw, 100vw"
          alt={photo.image.alt}
          width={photo.image.width ?? undefined}
          height={photo.image.height ?? undefined}
          decoding="async"
        />
      </div>
      <button type="button" className="viewer-next" aria-label="Photographie suivante" onClick={() => onStep(1)} disabled={total < 2}>
        <span aria-hidden="true">›</span>
      </button>
    </div>
  )
}
