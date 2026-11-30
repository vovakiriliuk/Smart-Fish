export interface DecodedJwtPayload {
  sub?: string
  email?: string
  role?: 'user' | 'admin'
  exp?: number
}
