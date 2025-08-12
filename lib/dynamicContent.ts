// lib/dynamicContent.ts
import { DesignSettings } from '@/lib/xanoClient'

export function replaceDynamicContent(content: string, designSettings: DesignSettings | null) {
  if (!designSettings) return content
  
  return content
    .replace(/\{\{brandName\}\}/g, designSettings.org_name || 'Your Brand')
    .replace(/\{\{tagline\}\}/g, designSettings.tagline || '')
    .replace(/\{\{email\}\}/g, designSettings.email || '')
    .replace(/\{\{phone\}\}/g, designSettings.phone || '')
    .replace(/\{\{address\}\}/g, `${designSettings.addressLine1 || ''} ${designSettings.addressLine2 || ''}`.trim())
    .replace(/\{\{primaryColor\}\}/g, designSettings.primary_color || '#16a34a')
    .replace(/\{\{secondaryColor\}\}/g, designSettings.secondary_color || '#0f766e')
}