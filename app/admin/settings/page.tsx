"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useOrg } from "@/components/org-provider"
import { withXanoAuth } from "@/components/xano-auth-client"

type Settings = {
  orgName: string
  tagline?: string
  logoUrl?: string
  primaryColor?: string
  secondaryColor?: string
  fontBody?: string
  fontHeading?: string
  addressLine1?: string
  addressLine2?: string
  email?: string
  phone?: string
}

const defaults: Settings = {
  orgName: "",
  tagline: "",
  logoUrl: "",
  primaryColor: "#16a34a",
  secondaryColor: "#0f766e",
  fontBody: "Inter, ui-sans-serif, system-ui",
  fontHeading: "Poppins, ui-sans-serif, system-ui",
  addressLine1: "",
  addressLine2: "",
  email: "",
  phone: "",
}

export default function AdminSettings() {
  const { orgId } = useOrg()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Settings>(defaults)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/orgs/${orgId}/settings`, withXanoAuth())
        const json = await res.json()
        if (res.ok) setForm({ ...defaults, ...json })
      } catch { /* ignore */ }
    }
    load()
  }, [orgId])

  const onSave = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/orgs/${orgId}/settings`, withXanoAuth({
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }))
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error || "Save failed")
      }
      alert("Settings saved")
      location.reload()
    } catch (e: any) {
      alert(e.message || "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Brand</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="orgName">Organization Name</Label>
            <Input id="orgName" value={form.orgName} onChange={(e) => setForm((f) => ({ ...f, orgName: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input id="tagline" value={form.tagline} onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="primaryColor">Primary Color</Label>
            <div className="flex gap-2">
              <Input id="primaryColor" type="color" className="w-16" value={form.primaryColor} onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))} />
              <Input value={form.primaryColor} onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="secondaryColor">Secondary Color</Label>
            <div className="flex gap-2">
              <Input id="secondaryColor" type="color" className="w-16" value={form.secondaryColor} onChange={(e) => setForm((f) => ({ ...f, secondaryColor: e.target.value }))} />
              <Input value={form.secondaryColor} onChange={(e) => setForm((f) => ({ ...f, secondaryColor: e.target.value }))} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fontHeading">Heading Font</Label>
            <Input id="fontHeading" value={form.fontHeading} onChange={(e) => setForm((f) => ({ ...f, fontHeading: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fontBody">Body Font</Label>
            <Input id="fontBody" value={form.fontBody} onChange={(e) => setForm((f) => ({ ...f, fontBody: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="addressLine1">Address Line 1</Label>
            <Input id="addressLine1" value={form.addressLine1} onChange={(e) => setForm((f) => ({ ...f, addressLine1: e.target.value }))} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="addressLine2">Address Line 2</Label>
            <Input id="addressLine2" value={form.addressLine2} onChange={(e) => setForm((f) => ({ ...f, addressLine2: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onSave} disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
      </div>
    </div>
  )
}
