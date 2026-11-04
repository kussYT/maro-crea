export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function validateSlug(value: unknown): true | string {
  if (typeof value !== 'string' || value.length < 1 || value.length > 80 || !slugPattern.test(value)) {
    return 'Utiliser 1 à 80 caractères : minuscules, chiffres et tirets.'
  }
  return true
}

export function maxLength(max: number) {
  return (value: unknown): true | string => {
    if (value == null || value === '') return true
    if (typeof value !== 'string' || value.length > max) return `Maximum ${max} caractères.`
    return true
  }
}

export function optionalHttps(value: unknown): true | string {
  if (value == null || value === '') return true
  if (typeof value !== 'string') return 'URL invalide.'
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return 'L’URL doit commencer par https://.'
    return true
  } catch {
    return 'URL invalide.'
  }
}

export function optionalEmail(value: unknown): true | string {
  if (value == null || value === '') return true
  if (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Adresse e-mail invalide.'
  }
  return true
}

export function textLength(value: unknown, min: number, max: number): true | string {
  if (value == null || value === '') return min === 0 ? true : `Texte requis, ${max} caractères maximum.`
  if (typeof value !== 'string') return 'Texte invalide.'
  const length = value.trim().length
  if (length < min || length > max) return `Entre ${min} et ${max} caractères.`
  return true
}

export function isProjectPath(value: unknown): value is string {
  if (typeof value !== 'string' || !value.startsWith('/realisations/')) return false
  const slug = value.slice('/realisations/'.length)
  return !slug.includes('/') && validateSlug(slug) === true
}

export function projectPath(slug: string): string {
  return `/realisations/${slug}`
}
