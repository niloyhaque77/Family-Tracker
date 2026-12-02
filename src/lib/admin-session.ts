import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const adminCookieName = "family-portal-admin-session";
export const adminSessionMaxAge = 8 * 60 * 60;

function signature(expiresAt: string) {
  const secret = process.env.NILOY_ADMIN_SESSION_SECRET;
  const username = process.env.NILOY_ADMIN_USERNAME;
  if (!secret || !username) throw new Error("Admin session is not configured.");
  return createHmac("sha256", secret).update(`${username}.${expiresAt}`).digest("base64url");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyAdminCredentials(username: unknown, password: unknown) {
  const expectedUsername = process.env.NILOY_ADMIN_USERNAME;
  const expectedPassword = process.env.NILOY_ADMIN_PASSWORD;
  if (
    !expectedUsername ||
    !expectedPassword ||
    typeof username !== "string" ||
    typeof password !== "string" ||
    username.length > 256 ||
    password.length > 1024
  ) {
    return false;
  }
  const usernameMatches = safeEqual(username.trim(), expectedUsername);
  const passwordMatches = safeEqual(password, expectedPassword);
  return usernameMatches && passwordMatches;
}

export function createAdminSessionToken() {
  const expiresAt = String(Math.floor(Date.now() / 1000) + adminSessionMaxAge);
  return `${expiresAt}.${signature(expiresAt)}`;
}

export function verifyAdminSessionToken(token: string | undefined) {
  if (!token) return false;
  const [expiresAt, suppliedSignature, extra] = token.split(".");
  if (!expiresAt || !suppliedSignature || extra || !/^\d+$/.test(expiresAt)) return false;
  if (Number(expiresAt) <= Math.floor(Date.now() / 1000)) return false;
  try {
    return safeEqual(suppliedSignature, signature(expiresAt));
  } catch {
    return false;
  }
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminSessionToken(cookieStore.get(adminCookieName)?.value);
}

export async function requireAdminSession() {
  if (!(await hasAdminSession())) redirect("/admin/login");
}
