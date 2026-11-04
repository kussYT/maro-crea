'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

const gap = 16

function columnsFor(width: number) {
  if (width >= 900) return 3
  if (width >= 560) return 2
  return 1
}

export function FolioMasonry({ children }: { children: ReactNode }) {
  const root = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    const list = root.current
    if (!list) return

    let frame = 0
    let lastWidth = -1

    const layout = (force: boolean) => {
      const width = list.clientWidth
      const items = [...list.children].filter((node): node is HTMLElement => node instanceof HTMLElement)
      if (width <= 0 || items.length === 0) return
      if (!force && width === lastWidth) return
      lastWidth = width

      const columns = columnsFor(width)
      const columnWidth = Math.floor((width - gap * (columns - 1)) / columns)
      const heights = Array.from({ length: columns }, () => 0)

      list.classList.add('is-packed')
      items.forEach((item) => {
        item.style.width = `${columnWidth}px`
      })

      items.forEach((item, index) => {
        const shortest = heights.indexOf(Math.min(...heights))
        const column = index < columns ? index : shortest
        const x = column * (columnWidth + gap)
        const y = heights[column]
        item.style.transform = `translate(${x}px, ${y}px)`
        heights[column] = y + item.offsetHeight + gap
      })

      const packed = Math.max(0, Math.max(...heights) - gap)
      list.style.height = `${packed}px`
    }

    const schedule = (force: boolean) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => layout(force))
    }

    layout(true)

    const onImage = () => schedule(true)
    const observer = new ResizeObserver(() => schedule(false))
    if (list.parentElement) observer.observe(list.parentElement)
    const images = [...list.querySelectorAll('img')]
    images.forEach((image) => {
      if (!image.complete) image.addEventListener('load', onImage)
      image.addEventListener('error', onImage)
    })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      images.forEach((image) => {
        image.removeEventListener('load', onImage)
        image.removeEventListener('error', onImage)
      })
    }
  }, [children])

  return (
    <ul ref={root} className="folio-grid">
      {children}
    </ul>
  )
}
