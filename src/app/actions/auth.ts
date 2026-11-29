"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, hasDatabase, schema } from "@/db";
import { createSession, destroySession } from "@/lib/auth";

export type LoginState = { error?: string } | null;

// Compared against when the email is unknown, so timing doesn't reveal accounts.
let dummyHash: string | null = null;
function getDummyHash() {
  dummyHash ??= bcrypt.hashSync("not-a-real-password", 10);
  return dummyHash;
}

export async function login(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  if (!hasDatabase()) return { error: "Database is not connected." };

  const [user] = await getDb().select().from(schema.users).where(eq(schema.users.email, email));
  const ok = await bcrypt.compare(password, user?.passwordHash ?? getDummyHash());
  if (!user || !ok) return { error: "Wrong email or password." };

  await createSession({ userId: user.id, email: user.email, name: user.name });
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin/bikes");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
