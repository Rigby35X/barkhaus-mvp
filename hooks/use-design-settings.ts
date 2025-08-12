'use client'

import { useState, useEffect, useCallback } from 'react'
import { DesignSettings } from '@/lib/xanoClient'
import { withXanoAuth } from '@/components/xano-auth-client'

interface UseDesignSettingsReturn {
  settings: DesignSettings | null
  loading: boolean
  error: string | null
  updateSettings: (newSettings: Partial<DesignSettings>) => Promise<void>
  saveSettings: () => Promise<void>
  hasUnsavedChanges: boolean
}

export function useDesignSettings(orgId: string): UseDesignSettingsReturn {
  const [settings, setSettings] = useState<DesignSettings | null>(null)
  const [originalSettings, setOriginalSettings] = useState<DesignSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Load design settings
  const loadSettings = useCallback(async () => {
    if (!orgId || typeof window === 'undefined') return
    
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/orgs/${orgId}/design-settings`, withXanoAuth())
      
      if (!response.ok) {
        throw new Error('Failed to load design settings')
      }
      
      const data = await response.json()
      setSettings(data)
      setOriginalSettings(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load design settings')
    } finally {
      setLoading(false)
    }
  }, [orgId])

  // Save design settings
  const saveSettings = useCallback(async () => {
    if (!orgId || !settings || saving || typeof window === 'undefined') return
    
    try {
      setSaving(true)
      setError(null)
      
      const response = await fetch(`/api/orgs/${orgId}/design-settings`, withXanoAuth({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      }))
      
      if (!response.ok) {
        throw new Error('Failed to save design settings')
      }
      
      const updatedSettings = await response.json()
      setSettings(updatedSettings)
      setOriginalSettings(updatedSettings)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save design settings')
      throw err
    } finally {
      setSaving(false)
    }
  }, [orgId, settings, saving])

  // Update settings locally (without saving)
  const updateSettings = useCallback(async (newSettings: Partial<DesignSettings>) => {
    setSettings(prev => prev ? { ...prev, ...newSettings } : null)
  }, [])

  // Check if there are unsaved changes
  const hasUnsavedChanges = Boolean(
    settings && 
    originalSettings && 
    JSON.stringify(settings) !== JSON.stringify(originalSettings)
  )

  // Load settings on mount and when orgId changes
  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  // Auto-save on window unload if there are unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?'
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  return {
    settings,
    loading,
    error,
    updateSettings,
    saveSettings,
    hasUnsavedChanges
  }
}
