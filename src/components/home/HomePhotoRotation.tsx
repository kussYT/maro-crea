'use client'

import { useEffect, useRef, useState } from 'react'

import type { HomeOpeningVisual } from '@/lib/home/compose'

const slideDuration = 6000

export function HomePhotoRotation({ slides }: { slides: HomeOpeningVisual[] }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const ready = useRef(new Set<number>([0]))

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    function syncMotion() {
      setReducedMotion(media.matches)
      if (media.matches) setActive(0)
    }

    syncMotion()
    media.addEventListener('change', syncMotion)
    return () => media.removeEventListener('change', syncMotion)
  }, [])

  useEffect(() => {
    if (paused || reducedMotion || slides.length < 2) return

    const timer = window.setInterval(() => {
      if (document.hidden) return
      setActive((current) => {
        for (let offset = 1; offset < slides.length; offset += 1) {
          const next = (current + offset) % slides.length
          if (ready.current.has(next)) return next
        }
        return current
      })
    }, slideDuration)

    return () => window.clearInterval(timer)
  }, [paused, reducedMotion, slides.length])

  if (slides.length === 0) return null

  return (
    <div className="hero-photo is-couple hero-rotation">
      {slides.map(({ image, illustrative }, index) => image ? (
        <img
          key={image.src}
          className={`hero-slide${index === active ? ' is-active' : ''}${illustrative ? ' is-illustrative' : ''}`}
          src={image.src}
          srcSet={image.srcSet || undefined}
          sizes={image.srcSet ? '(min-width: 701px) 39vw, 100vw' : undefined}
          alt={image.alt}
          aria-hidden={index !== active}
          width={image.width ?? undefined}
          height={image.height ?? undefined}
          style={{ objectPosition: `${image.focalX ?? 50}% ${image.focalY ?? 50}%` }}
          loading={index === 0 ? 'eager' : 'lazy'}
          fetchPriority={index === 0 ? 'high' : 'low'}
          decoding="async"
          onLoad={() => ready.current.add(index)}
        />
      ) : null)}
      {slides.length > 1 && !reducedMotion ? (
        <button
          className="hero-rotation-toggle"
          type="button"
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? 'Reprendre le diaporama' : 'Pause'}
        </button>
      ) : null}
    </div>
  )
}
