export type Loose = Record<string, unknown>

export function asLoose(value: unknown): Loose {
  return value && typeof value === 'object' ? (value as Loose) : {}
}

export function merged(data: Loose, previous: Loose, key: string): unknown {
  if (Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined) return data[key]
  return previous[key]
}

export function textOf(data: Loose, previous: Loose, key: string): string {
  const value = merged(data, previous, key)
  return typeof value === 'string' ? value.trim() : ''
}

export function relationId(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (value && typeof value === 'object' && 'id' in value) return relationId((value as { id: unknown }).id)
  return null
}

export function relationIds(value: unknown): string[] {
  if (!Array.isArray(value)) {
    const id = relationId(value)
    return id ? [id] : []
  }
  return value.flatMap((item) => relationIds(item))
}

export function isPublishing(data: Loose, previous: Loose): boolean {
  const status = data._status ?? previous._status
  return status === 'published'
}
