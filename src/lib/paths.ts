import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export function uploadsDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim()
  const target = configured ? path.resolve(projectRoot, configured) : path.resolve(projectRoot, 'uploads')
  const publicDir = path.resolve(projectRoot, 'public')
  const insidePublic = target === publicDir || target.startsWith(publicDir + path.sep)
  if (insidePublic) {
    throw new Error('UPLOAD_DIR ne peut pas pointer vers public/.')
  }
  return target
}

export function ensureStorageDirs(): void {
  fs.mkdirSync(path.resolve(projectRoot, 'data'), { recursive: true })
  fs.mkdirSync(uploadsDir(), { recursive: true })
}

export function databaseUrl(): string {
  const configured = process.env.DATABASE_URL?.trim()
  const relative = configured?.startsWith('file:') ? configured.slice('file:'.length) : './data/maro.sqlite'
  const isRelative = !configured || relative.startsWith('./') || relative.startsWith('../')
  if (!isRelative) return configured
  const absolute = path.resolve(projectRoot, relative).replaceAll('\\', '/')
  return `file:${absolute}`
}
