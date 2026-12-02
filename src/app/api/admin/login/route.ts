import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  }

  const configuredUsername = process.env.NILOY_ADMIN_USERNAME;
  const adminEmail = process.env.NILOY_ADMIN_EMAIL;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!configuredUsername || !adminEmail || !url || !publishableKey) {
    return NextResponse.json({ error: "Admin sign-in is not configured." }, { status: 503 });
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
  }
  if (
    typeof body.username !== "string" ||
    typeof body.password !== "string" ||
    body.username.trim() !== configuredUsername ||
    body.password.length < 1 ||
    body.password.length > 1024
  ) {
    return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (updates) => updates.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });

  const { data, error } = await supabase.auth.signInWithPassword({ email: adminEmail, password: body.password });
  if (error || !data.user?.email_confirmed_at) {
    await supabase.auth.signOut();
    return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc("is_family_portal_admin");
  if (roleError || isAdmin !== true) {
    await supabase.auth.signOut();
    return NextResponse.json({ error: "This verified account does not have Admin access yet." }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
