export const roles = ['admin', 'editor'] as const

export type Role = (typeof roles)[number]

export function roleOf(user: unknown): Role | null {
  if (!user || typeof user !== 'object' || !('role' in user)) return null
  const role = user.role
  if (role === 'admin' || role === 'editor') return role
  return null
}

export function isAdmin(user: unknown): boolean {
  return roleOf(user) === 'admin'
}

export function isStaff(user: unknown): boolean {
  return roleOf(user) !== null
}
