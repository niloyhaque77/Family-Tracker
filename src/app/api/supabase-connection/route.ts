import { NextResponse } from "next/server";

/** Temporary connectivity check: calls Supabase Auth's health endpoint only. */
export async function GET() {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!projectUrl || !publishableKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Supabase is not configured. Check the two NEXT_PUBLIC_SUPABASE_* entries in the project-root .env.local file.",
      },
      { status: 503 },
    );
  }

  let healthUrl: URL;
  try {
    healthUrl = new URL("/auth/v1/health", projectUrl);
    if (healthUrl.protocol !== "https:" && healthUrl.protocol !== "http:") {
      throw new Error("Unsupported protocol");
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "The Supabase project URL is not a valid HTTP or HTTPS URL." },
      { status: 503 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);

  try {
    const response = await fetch(healthUrl, {
      method: "GET",
      headers: {
        apikey: publishableKey,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            response.status === 401 || response.status === 403
              ? "Supabase rejected the connection check. Verify the project URL and publishable key in .env.local."
              : `Supabase Auth returned HTTP ${response.status}. Check your project status and try again.`,
        },
        { status: 502 },
      );
    }

    const databaseUrl = new URL("/rest/v1/fp_online_finance_records?select=id&limit=0", projectUrl);
    const databaseResponse = await fetch(databaseUrl, {
      method: "GET",
      headers: {
        apikey: publishableKey,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!databaseResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: "Supabase Auth is reachable, but the shared finance table is unavailable. Run the project SQL setup script and check its result.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json({ ok: true, message: "Supabase Auth and the shared database are reachable." });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Could not reach Supabase. Check your internet connection, project URL, and project status, then try again.",
      },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
