import { NextResponse, type NextRequest } from "next/server";
import {
  adminCookieName,
  adminSessionMaxAge,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "../../../../lib/admin-session";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  }

  if (
    !process.env.NILOY_ADMIN_USERNAME ||
    !process.env.NILOY_ADMIN_PASSWORD ||
    !process.env.NILOY_ADMIN_SESSION_SECRET
  ) {
    return NextResponse.json({ error: "Admin sign-in is not configured." }, { status: 503 });
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
  }
  if (!verifyAdminCredentials(body.username, body.password)) {
    return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(adminCookieName, createAdminSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: adminSessionMaxAge,
  });
  return response;
}
