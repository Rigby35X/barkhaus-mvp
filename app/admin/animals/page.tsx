"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useOrg } from "@/components/org-provider"
import { withXanoAuth } from "@/components/xano-auth-client"

type Animal = {
  id: string
  name: string
  species: string
  age?: string
  image?: string
}

export default function AdminAnimals() {
  const { orgId } = useOrg()
  const [q, setQ] = useState("")
  const [species, setSpecies] = useState<string>("all")
  const [loading, setLoading] = useState(false)
  const [animals, setAnimals] = useState<Animal[]>([])

  const speciesParam = species === "all" ? "" : species

  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (q) params.set("q", q)
        if (speciesParam) params.set("species", speciesParam)
        const res = await fetch(`/api/orgs/${orgId}/animals?` + params.toString(), {
          ...withXanoAuth(),
          cache: "no-store",
          signal: controller.signal,
        })
        const json = await res.json()
        if (res.ok) setAnimals(json.animals || [])
      } finally {
        setLoading(false)
      }
    }
    const t = setTimeout(load, 250)
    return () => {
      controller.abort()
      clearTimeout(t)
    }
  }, [orgId, q, speciesParam])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Animals</h1>
          <p className="text-sm text-muted-foreground">Search and open listings</p>
        </div>
        <div className="flex gap-2">
          <div className="w-56">
            <Input placeholder="Search by name..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={species} onValueChange={setSpecies}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Species" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All species</SelectItem>
              <SelectItem value="Dog">Dog</SelectItem>
              <SelectItem value="Cat">Cat</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          <Link href="/animals" className="hidden md:block">
            <Button variant="outline">Public view</Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-md border h-60 animate-pulse" />
          ))}
        </div>
      ) : animals.length === 0 ? (
        <div className="rounded-md border p-6 text-sm text-muted-foreground">
          No animals found. Try different filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {animals.map((pet) => (
            <Link
              key={pet.id}
              href={`/animals/${encodeURIComponent(pet.id)}`}
              className="rounded-md border hover:shadow-sm transition-shadow overflow-hidden"
            >
              <img
                src={pet.image || "/placeholder.svg?height=200&width=320&query=animal-card"}
                alt={pet.name}
                className="h-40 w-full object-cover"
              />
              <div className="p-3">
                <div className="font-medium">{pet.name}</div>
                <div className="text-xs text-muted-foreground">{pet.species}{pet.age ? ` • ${pet.age}` : ""}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
