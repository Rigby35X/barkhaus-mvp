"use client"

import Link from "next/link"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Eye, History, FileText, Dog, Settings, Wand2 } from 'lucide-react'
import { BrandSetupWizard } from "@/components/wizard/brand-setup-wizard"

export default function AdminDashboard() {
  const [wizardOpen, setWizardOpen] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview and quick actions</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="hidden sm:block">
            <Button variant="outline" size="sm">
              <Eye className="mr-2 h-4 w-4" />
              View site
            </Button>
          </Link>
          <Button size="sm" onClick={() => setWizardOpen(true)}>
            <Wand2 className="mr-2 h-4 w-4" />
            Brand Setup Wizard
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Pages
            </CardTitle>
            <CardDescription>Manage and edit site pages</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <Link href="/admin/pages">
              <Button variant="outline" size="sm">Open</Button>
            </Link>
            <Badge variant="secondary">8 pages</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Dog className="h-4 w-4" />
              Animals
            </CardTitle>
            <CardDescription>Sync and manage listings</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <Link href="/admin/animals">
              <Button variant="outline" size="sm">Open</Button>
            </Link>
            <Badge variant="secondary">Live</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </CardTitle>
            <CardDescription>Branding and contact info</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <Link href="/admin/settings">
              <Button variant="outline" size="sm">Open</Button>
            </Link>
            <Badge variant="secondary">Org</Badge>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="recent">
        <TabsList>
          <TabsTrigger value="recent">Recent activity</TabsTrigger>
          <TabsTrigger value="publishes">Publishes</TabsTrigger>
        </TabsList>
        <TabsContent value="recent" className="mt-4">
          <div className="grid gap-3">
            <div className="rounded-md border p-3 text-sm">
              Updated hero title on Home <span className="text-muted-foreground">2h ago</span>
            </div>
            <div className="rounded-md border p-3 text-sm">
              Uploaded new gallery image <span className="text-muted-foreground">1d ago</span>
            </div>
            <div className="rounded-md border p-3 text-sm">
              Edited About page blurb <span className="text-muted-foreground">3d ago</span>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="publishes" className="mt-4">
          <div className="rounded-md border p-3 text-sm">
            Last published: Today at 10:12am
          </div>
        </TabsContent>
      </Tabs>

      {wizardOpen && <BrandSetupWizard onClose={() => setWizardOpen(false)} />}
    </div>
  )
}
