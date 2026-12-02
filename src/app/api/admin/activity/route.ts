import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../lib/admin-session";

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    return NextResponse.json({ error: "Supabase server access is not configured." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const supabase = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase.rpc("get_family_member_activity");
  if (error) {
    return NextResponse.json({ error: "Activity data is unavailable. Apply the activity SQL migration, then refresh." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return NextResponse.json(data ?? [], { headers: { "Cache-Control": "no-store" } });
}
