import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getUserWithAccess } from "@/lib/auth-queries";

export type SessionUser = {
  id: string;
  username: string;
  email: string;
  fullName: string | null;
  isActive: boolean;
  roles: string[];
  permissions: string[];
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) return null;

  const user = await getUserWithAccess(userId);
  if (!user || !user.is_active) return null;

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.full_name,
    isActive: user.is_active,
    roles: user.roles,
    permissions: user.permissions,
  };
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth();
  if (!user.roles.includes("admin")) redirect("/dashboard");
  return user;
}

export function hasPermission(user: SessionUser, permission: string) {
  return user.permissions.includes(permission) || user.roles.includes("admin");
}
