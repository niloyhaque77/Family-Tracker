import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "./server";

/** Verifies both the Supabase Auth user and the database-controlled admin assignment. */
export async function requireVerifiedAdmin() {
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || !user.email_confirmed_at) redirect("/admin/login");

  const { data: isAdmin, error: roleError } = await supabase.rpc("is_family_portal_admin");
  if (roleError || isAdmin !== true) redirect("/admin/login?error=not-admin");

  return { supabase, user };
}
