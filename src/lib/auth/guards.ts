import { redirect } from "next/navigation";

import type { User } from "@/lib/db/schema";

import { getCurrentUser } from "./session";

/** Require a signed-in user; sends anonymous visitors to sign-in. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}

/**
 * Require a specific role. Members who hit an admin page land back on their
 * own dashboard instead of seeing an error page.
 */
export async function requireRole(role: User["role"]): Promise<User> {
  const user = await requireUser();
  if (user.role !== role) redirect("/dashboard");
  return user;
}
