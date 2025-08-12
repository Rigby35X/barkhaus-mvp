"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useOrg } from "@/components/org-provider"
import { withXanoAuth } from "@/components/xano-auth-client"

type PageItem = {
  id?: string
  slug: string
  title?: string
  updated_at?: string
}

export default function AdminPages() {
  const { orgId } = useOrg()
  const [q, setQ] = useState("")
  const [loading, setLoading] = useState(false)
  const [pages, setPages] = useState<PageItem[]>([])

  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/orgs/${orgId}/pages`, {
          ...withXanoAuth(),
          cache: "no-store",
          signal: controller.signal,
        })
        const json = await res.json()
        if (res.ok) {
          const list: PageItem[] = Array.isArray(json) ? json : (json.pages || [])
          setPages(list)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [orgId])

  const filtered = pages.filter((p) =>
    [p.slug, p.title].filter(Boolean).join(" ").toLowerCase().includes(q.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Pages</h1>
          <p className="text-sm text-muted-foreground">Manage your site pages and open the inline editor</p>
        </div>
        <div className="w-64">
          <Input placeholder="Search pages..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="rounded-md border p-6 text-sm text-muted-foreground">Loading pages…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md border p-6 text-sm text-muted-foreground">No pages found.</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Slug</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="hidden md:table-cell">Updated</TableHead>
              <TableHead className="w-40">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.slug}>
                <TableCell>/{p.slug === "home" ? "" : p.slug}</TableCell>
                <TableCell>{p.title || "-"}</TableCell>
                <TableCell className="hidden md:table-cell">{p.updated_at ? new Date(p.updated_at).toLocaleString() : "-"}</TableCell>
                <TableCell className="flex gap-2">
                  <Link href={`/${p.slug === "home" ? "" : p.slug}?edit=true`}>
                    <Button size="sm" variant="outline">Open editor</Button>
                  </Link>
                  <Link href={`/${p.slug === "home" ? "" : p.slug}`}>
                    <Button size="sm" variant="ghost">View</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
