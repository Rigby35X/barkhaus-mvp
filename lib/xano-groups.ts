const env = (key: string) => {
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key]
  }
  return undefined
}

// Prefer environment overrides if present.
// These let you plug in your real Xano groups without changing code.
const ENV_PRIMARY = env('XANO_GROUP_PRIMARY') || env('BARKHAUS_BACKEND')
const ENV_PAGES = env('XANO_GROUP_PAGES')
const ENV_DOGS = env('XANO_GROUP_DOGS') || env('VITE_XANO_DOGS_URL') || env('ANIMALS')
const ENV_LIVE = env('XANO_GROUP_LIVE_SITE')
const ENV_SITE_CONFIG = env('XANO_GROUP_SITE_CONFIG')
const ENV_TEMPLATES = env('XANO_GROUP_TEMPLATES')
const ENV_DESIGN = env('XANO_GROUP_DESIGN_SETTINGS')

export const XANO_GROUPS = {
  primary: ENV_PRIMARY || 'https://x8ki-letl-twmt.n7.xano.io/api:wPrzs4Mr',
  design_settings: ENV_DESIGN || 'https://x8ki-letl-twmt.n7.xano.io/api:0BQDG239',
  dogs: ENV_DOGS || 'https://x8ki-letl-twmt.n7.xano.io/api:Od874PbA',
  live_site: ENV_LIVE || 'https://x8ki-letl-twmt.n7.xano.io/api:nS8IsiFR',
  pages: ENV_PAGES || 'https://x8ki-letl-twmt.n7.xano.io/api:mlssTgVM',
  site_config: ENV_SITE_CONFIG || 'https://x8ki-letl-twmt.n7.xano.io/api:1vOYCkyt',
  templates: ENV_TEMPLATES || 'https://x8ki-letl-twmt.n7.xano.io/api:cz-ZpYmR',
} as const

export type XanoGroupKey = keyof typeof XANO_GROUPS

export function baseFor(group: XanoGroupKey) {
  const base = XANO_GROUPS[group]
  if (!base || base === 'undefined') {
    console.warn(`Xano group ${group} is not configured. Using fallback.`)
    // Return a fallback URL to prevent undefined errors
    return 'https://x8ki-letl-twmt.n7.xano.io/api:1vOYCkyt'
  }
  return base
}
