import { NextRequest, NextResponse } from 'next/server'
import { xanoFetch } from '@/lib/xano'
import { getServerXanoToken } from '@/lib/server/xano-auth'

const PUBLISH_GROUP = 'live_site' as const // Adjust if publish is in a different group
const publishPath = (orgId: string) => `/orgs/${encodeURIComponent(orgId)}/publish`

export async function POST(request: NextRequest, { params }: { params: Promise<{ orgId: string }> }) {
  try {
    const { orgId } = await params // ✅ Await params and destructure
    const token = await getServerXanoToken()
    
    // Optional: get body if your publish endpoint requires payload
    const body = await request.json().catch(() => ({}))
    
    const data = await xanoFetch({
      group: PUBLISH_GROUP,
      path: publishPath(orgId),
      token,
      init: { 
        method: 'POST', 
        body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined 
      },
    })
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}