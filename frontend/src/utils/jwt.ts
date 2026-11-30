import type { DecodedJwtPayload } from '../types/interfaces/jwt.interface'

export function decodeJwtPayload(token: string | null | undefined): DecodedJwtPayload | null {
  if (!token) return null
  try {
    const segment = token.split('.')[1]
    if (!segment) return null
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    return JSON.parse(atob(padded)) as DecodedJwtPayload
  } catch {
    return null
  }
}
