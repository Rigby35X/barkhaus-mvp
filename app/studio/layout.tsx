'use client'

import { type ReactNode } from 'react'
import { OrgProvider } from '@/components/org-provider'
import { StudioShell } from '@/components/studio/studio-shell'

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <OrgProvider>
      <StudioShell>{children}</StudioShell>
    </OrgProvider>
  )
}
