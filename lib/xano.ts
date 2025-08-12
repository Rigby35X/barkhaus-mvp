import { type XanoGroupKey, baseFor } from "./xano-groups"
export const XANO_BASE_URL = "https://x8ki-letl-twmt.n7.xano.io/api:YOUR_GROUP_ID"
// Reads Authorization: Bearer token from either:
// - explicit header (passed from client as "x-xano-token" or "authorization")
// - or from an HTTP-only cookie named "xano_token" (server only; see /api/auth/xano-token)
export function buildAuthHeader(token?: string) {
  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}

export async function xanoFetch<T = any>({
  group,
  path,
  token,
  init,
}: {
  group: XanoGroupKey
  path: string // includes leading slash, e.g. "/orgs/{orgId}/settings"
  token?: string
  init?: RequestInit
}): Promise<T> {
  const base = baseFor(group)
  if (!base || base === 'undefined') {
    throw new Error(`Xano group ${group} is not configured. Please check your environment variables.`)
  }

  const url = `${base}${path}`
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(typeof init?.headers === "object" && !Array.isArray(init.headers) ? init.headers as Record<string, string> : {}),
  }
  const res = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Xano ${group} ${res.status}: ${text}`)
  }
  return res.json()
}
