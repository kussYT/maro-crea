import { createHash } from 'node:crypto'

const hits = new Map<string, number[]>()
const pending = new Set<string>()
const windowMs = 10 * 60 * 1000
const maxAttempts = 5
let nextCleanup = 0

export function clientKey(ip: string, secret: string): string {
  return createHash('sha256').update(`${secret}:${ip}`).digest('hex').slice(0, 24)
}

export function beginAttempt(key: string, now = Date.now()): boolean {
  if (now >= nextCleanup) {
    const cutoff = now - windowMs
    for (const [client, timestamps] of hits) {
      if (!pending.has(client) && (timestamps.at(-1) ?? 0) <= cutoff) hits.delete(client)
    }
    nextCleanup = now + windowMs
  }

  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs)
  if (recent.length >= maxAttempts || pending.has(key)) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)
  pending.add(key)
  return true
}

export function endAttempt(key: string): void {
  pending.delete(key)
}

export function resetAttempts(): void {
  hits.clear()
  pending.clear()
  nextCleanup = 0
}
