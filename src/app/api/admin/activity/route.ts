import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { familyMembers } from "../../../member-data";

function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) return null;

  return createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function GET() {
  const supabase = createServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase server access is not configured." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const { data, error } = await supabase.rpc("get_family_member_activity");
  if (error) {
    return NextResponse.json({ error: "Activity data is unavailable. Apply the activity SQL migration, then refresh." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return NextResponse.json(data ?? [], { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "A profile is required." }, { status: 400 });
  }

  if (
    !body || typeof body !== "object" || Array.isArray(body) ||
    !("member_name" in body) || typeof body.member_name !== "string" ||
    !familyMembers.includes(body.member_name as (typeof familyMembers)[number])
  ) {
    return NextResponse.json({ error: "That profile could not be recorded." }, { status: 400 });
  }

  const supabase = createServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase server access is not configured." }, { status: 503 });
  }

  const { error } = await supabase.from("fp_member_activity_events").insert({
    session_id: randomUUID(),
    member_name: body.member_name,
    event_type: "login",
  });

  if (error) {
    return NextResponse.json({ error: "Login visit could not be saved. Apply the activity SQL migration, then try again." }, { status: 503 });
  }

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
