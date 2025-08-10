import { NextRequest, NextResponse } from 'next/server'
import { XANO_BASE_URL, xanoFetch } from '@/lib/xano'

// Adjust these to match your Xano endpoints
const PAGE_ELEMENTS_PATH = (id: string) => `/pages/${id}/elements`

function normalizeToMap(input: any): Record<string, any> {
  if (!input) return {}
  if (Array.isArray(input)) {
    return input.reduce((acc: Record<string, any>, item: any) => {
      if (item?.id) acc[item.id] = item
      return acc
    }, {})
  }
  if (input.elements && typeof input.elements === 'object') return input.elements
  return input
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params // ✅ Await params and destructure
    
    if (!XANO_BASE_URL) {
      // Return a minimal default for local/mock
      return NextResponse.json({ elements: {} })
    }
    const data = await xanoFetch({ group: "pages", path: PAGE_ELEMENTS_PATH(id) })
    const elements = normalizeToMap(data)
    return NextResponse.json({ elements })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params // ✅ Await params and destructure
    const { elements, userId } = await request.json()
    
    if (!elements) return NextResponse.json({ error: 'Missing elements' }, { status: 400 })
    if (!XANO_BASE_URL) {
      return NextResponse.json({ success: true })
    }
    const payload = { elements, userId }
    const data = await xanoFetch({
      group: "pages",
      path: PAGE_ELEMENTS_PATH(id),
      init: { method: 'PUT', body: JSON.stringify(payload) }
    })
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}