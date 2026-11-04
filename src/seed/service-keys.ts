export const stableServiceKeys = ['photo-moment', 'gestion-mensuelle', 'one-shot', 'branding-strategy'] as const

export type StableServiceKey = (typeof stableServiceKeys)[number]

export const serviceSeed = [
  { key: 'photo-moment', name: 'Photo Moment', audience: 'particuliers', sortOrder: 10 },
  { key: 'gestion-mensuelle', name: 'Gestion mensuelle', audience: 'professionnels', sortOrder: 20 },
  { key: 'one-shot', name: 'One Shot photo/vidéo', audience: 'professionnels', sortOrder: 30 },
  { key: 'branding-strategy', name: 'Branding & Strategy', audience: 'professionnels', sortOrder: 40 },
] as const

export function isStableServiceKey(value: unknown): value is StableServiceKey {
  return typeof value === 'string' && (stableServiceKeys as readonly string[]).includes(value)
}
