'use client'

import { useLayoutEffect, useRef, useState } from 'react'

import type { PublicImage } from '@/lib/content/public'

type Phase = 'loading' | 'ready' | 'error'

export function RevealedImage({
  image,
  priority = false,
  sizes,
  tone = 'ivory',
  onReady,
  onError,
}: {
  image: PublicImage
  priority?: boolean
  sizes?: string
  tone?: 'ivory' | 'ink'
  onReady?: () => void
  onError?: () => void
}) {
  const ref = useRef<HTMLImageElement>(null)
  const onReadyRef = useRef(onReady)
  const onErrorRef = useRef(onError)
  const [phase, setPhase] = useState<Phase>('loading')
  const [instant, setInstant] = useState(false)
  onReadyRef.current = onReady
  onErrorRef.current = onError

  useLayoutEffect(() => {
    const img = ref.current
    if (!img) return
    if (img.complete && img.naturalWidth > 0) {
      setInstant(true)
      setPhase('ready')
      onReadyRef.current?.()
      return
    }
    if (img.complete && img.naturalWidth === 0) {
      setInstant(false)
      setPhase('error')
      onErrorRef.current?.()
      return
    }
    setInstant(false)
    setPhase('loading')
  }, [image.src])

  const position = image.focalX != null && image.focalY != null ? `${image.focalX}% ${image.focalY}%` : undefined

  return (
    <span className={`reveal is-${phase}${instant ? ' is-instant' : ''} is-${tone}`}>
      {phase === 'loading' ? <span className="skeleton" aria-hidden="true" /> : null}
      {phase === 'error' ? (
        <span className="reveal-error" role="status">
          Cette photographie n’a pas pu être affichée.
        </span>
      ) : null}
      <img
        ref={ref}
        src={image.src}
        srcSet={image.srcSet || undefined}
        sizes={sizes ?? (image.srcSet ? '(min-width: 980px) 46rem, 100vw' : undefined)}
        alt={image.alt}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
        decoding="async"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        style={position ? { objectPosition: position } : undefined}
        onLoad={() => {
          setPhase('ready')
          onReadyRef.current?.()
        }}
        onError={() => {
          setPhase('error')
          onErrorRef.current?.()
        }}
      />
    </span>
  )
}
