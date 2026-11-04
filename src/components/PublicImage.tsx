import type { PublicImage } from '@/lib/content/public'

import { RevealedImage } from './RevealedImage'

export function PublicImageView({
  image,
  priority = false,
  sizes,
  tone = 'ivory',
}: {
  image: PublicImage
  priority?: boolean
  sizes?: string
  tone?: 'ivory' | 'ink'
}) {
  return <RevealedImage image={image} priority={priority} sizes={sizes} tone={tone} />
}
