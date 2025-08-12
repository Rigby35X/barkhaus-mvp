import { NextResponse } from "next/server"
import { xanoFetch } from "@/lib/xano"
import { getServerXanoToken } from "@/lib/server/xano-auth"

// We will use the site_config group for org-level settings by default.
// Adjust the path to match your Xano routes exactly.
const SETTINGS_GROUP = "site_config" as const
const settingsPath = (orgId: string) => `/orgs/${encodeURIComponent(orgId)}/settings`

export async function GET(_: Request, { params }: { params: Promise<{ orgId: string }> }) {
  try {
    const { orgId } = await params; // Await params as required by Next.js
    const token = await getServerXanoToken();
    const data = await xanoFetch({ group: SETTINGS_GROUP, path: settingsPath(orgId), token });
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ orgId: string }> }) {
  try {
    const { orgId } = await params; // Await params as required by Next.js
    const token = await getServerXanoToken();
    const body = await request.json();
    // Save changes to Xano
    const saveResponse = await xanoFetch({
      group: SETTINGS_GROUP,
      path: settingsPath(orgId),
      token,
      init: { method: "PUT", body: JSON.stringify(body) },
    });
    // Optionally, fetch the updated settings after save
    const updatedData = await xanoFetch({
      group: SETTINGS_GROUP,
      path: settingsPath(orgId),
      token,
    });
    return NextResponse.json(updatedData);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}