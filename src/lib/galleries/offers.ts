export const lifeOfferings = [
  { id: 'mariage', label: 'Mariage' },
  { id: 'grossesse', label: 'Grossesse & naissance' },
  { id: 'famille', label: 'Couple & famille' },
  { id: 'evenements', label: 'Événements de vie' },
] as const

export const proOfferings = [
  { id: 'photographie', label: 'Photographie' },
  { id: 'video', label: 'Vidéo' },
  { id: 'contenu', label: 'Création de contenu' },
  { id: 'evenementiel', label: 'Événementiel' },
] as const

export const offeringOptions = [...lifeOfferings, ...proOfferings].map((item) => ({
  label: item.label,
  value: item.id,
}))

const labels = Object.fromEntries(offeringOptions.map((item) => [item.value, item.label]))

export function offeringLabel(value: string): string | null {
  return labels[value] ?? null
}

export function offeringFromParam(
  value: string | undefined,
  audience: 'particuliers' | 'professionnels',
): string | null {
  const allowed = audience === 'particuliers' ? lifeOfferings : proOfferings
  return value && allowed.some((item) => item.id === value) ? value : null
}

export function filterByOffering<T extends { offerings: string[] }>(items: T[], offering: string | null): T[] {
  if (!offering) return items
  return items.filter((item) => item.offerings.includes(offering))
}

export function contactPath(
  audience: 'particuliers' | 'professionnels' | null,
  offering: string | null,
): string {
  if (audience === 'professionnels') {
    const params = new URLSearchParams({ profil: 'professionnel' })
    if (offering && proOfferings.some((item) => item.id === offering)) params.set('prestation', offering)
    return `/contact?${params.toString()}`
  }
  if (audience === 'particuliers') {
    const params = new URLSearchParams({ profil: 'particulier' })
    if (offering && lifeOfferings.some((item) => item.id === offering)) params.set('seance', offering)
    return `/contact?${params.toString()}`
  }
  return '/contact'
}
