import { APIError, type PayloadRequest } from 'payload'

import { findAll } from './media'
import { isProjectPath, projectPath } from './validation'

type RedirectRow = { id: number | string; fromPath: string; toPath: string }

function rowsOf(docs: Array<Record<string, unknown>>): RedirectRow[] {
  return docs.flatMap((doc) => {
    if (typeof doc.fromPath !== 'string' || typeof doc.toPath !== 'string') return []
    if (typeof doc.id !== 'number' && typeof doc.id !== 'string') return []
    return [{ id: doc.id, fromPath: doc.fromPath, toPath: doc.toPath }]
  })
}

export function redirectLoops(from: string, to: string, rows: RedirectRow[], ignoreId?: number | string): boolean {
  if (from === to) return true
  const map = new Map<string, string>()
  for (const row of rows) {
    if (ignoreId != null && row.id === ignoreId) continue
    map.set(row.fromPath, row.toPath)
  }
  map.set(from, to)
  const seen = new Set<string>()
  let current = from
  for (let hop = 0; hop < 25; hop += 1) {
    if (seen.has(current)) return true
    seen.add(current)
    const next = map.get(current)
    if (!next) return false
    current = next
  }
  return true
}

async function allRedirects(req: PayloadRequest): Promise<RedirectRow[]> {
  return rowsOf(await findAll(req.payload, 'redirects'))
}

export async function assertRedirect(req: PayloadRequest, from: string, to: string, ignoreId?: number | string): Promise<void> {
  if (!isProjectPath(from) || !isProjectPath(to)) {
    throw new APIError('Les redirections restent sur des chemins /realisations/{slug}.', 400)
  }
  if (from === to || redirectLoops(from, to, await allRedirects(req), ignoreId)) {
    throw new APIError('Cette redirection formerait une boucle.', 400)
  }
}

export async function removeRedirectsTo(req: PayloadRequest, path: string): Promise<void> {
  const matches = (await allRedirects(req)).filter((row) => row.toPath === path)
  for (const row of matches) {
    await req.payload.delete({
      collection: 'redirects',
      id: row.id,
      overrideAccess: true,
      context: { skipRedirectGuard: true },
    })
  }
}

export async function writeSlugRedirect(req: PayloadRequest, oldSlug: string, newSlug: string): Promise<void> {
  const from = projectPath(oldSlug)
  const to = projectPath(newSlug)
  if (from === to) return
  const existing = await allRedirects(req)
  const planned = existing
    .filter((row) => row.fromPath !== to)
    .map((row) => (row.toPath === from ? { ...row, toPath: to } : row))
    .filter((row) => row.fromPath !== row.toPath)
  const withoutCurrent = planned.filter((row) => row.fromPath !== from)
  if (redirectLoops(from, to, withoutCurrent)) {
    throw new APIError('Le changement de slug formerait une boucle.', 400)
  }

  for (const row of existing.filter((item) => item.fromPath === to)) {
    await req.payload.delete({
      collection: 'redirects',
      id: row.id,
      overrideAccess: true,
      context: { skipRedirectGuard: true },
    })
  }
  for (const row of existing.filter((item) => item.toPath === from && item.fromPath !== to)) {
    if (row.fromPath === to) continue
    await req.payload.update({
      collection: 'redirects',
      id: row.id,
      overrideAccess: true,
      context: { skipRedirectGuard: true },
      data: { toPath: to, statusCode: 308, reason: 'slug-change' },
    })
  }
  const current = existing.find((row) => row.fromPath === from)
  if (current) {
    await req.payload.update({
      collection: 'redirects',
      id: current.id,
      overrideAccess: true,
      context: { skipRedirectGuard: true },
      data: { toPath: to, statusCode: 308, reason: 'slug-change' },
    })
  } else {
    await req.payload.create({
      collection: 'redirects',
      overrideAccess: true,
      context: { skipRedirectGuard: true },
      data: { fromPath: from, toPath: to, statusCode: 308, reason: 'slug-change' },
    })
  }
}
