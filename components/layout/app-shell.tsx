import { logoutAction } from "@/app/actions/session";
import { BottomNav, SidebarNav, type AppNavItem } from "@/components/layout/app-navigation";
import AppHeader from "@/components/layout/app-header";
import Brand from "@/components/layout/brand";
import { config } from "@/lib/config";
import type { SessionUser } from "@/lib/session";
import type { ReactNode } from "react";

type AppShellProps = {
  user: Pick<SessionUser, "id" | "fullName" | "username" | "roles">;
  subtitle?: string;
  children: ReactNode;
};

function initials(value: string) {
  return value
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function AppShell({ user, subtitle, children }: AppShellProps) {
  const displayName = user.fullName || user.username;

  const navItems: AppNavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    ...(user.roles.includes(config.ADMIN_ROLE)
      ? [{ href: "/admin", label: "Admin", icon: "users" as const }]
      : []),
  ];

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Brand variant="header" subtitle={subtitle} />
        <SidebarNav items={navItems} />
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="avatar" aria-hidden="true">
              {initials(displayName)}
            </span>
            <div className="sidebar-user-text">
              <strong>{displayName}</strong>
              <small>@{user.username}</small>
            </div>
          </div>
          <form action={logoutAction}>
            <button className="button button-secondary sidebar-logout" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="app-body">
        <AppHeader user={user} subtitle={subtitle} />
        <main className="main-content">{children}</main>
        <BottomNav items={navItems} />
      </div>
    </div>
  );
}
