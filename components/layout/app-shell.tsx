import AppHeader from "@/components/layout/app-header";
import type { SessionUser } from "@/lib/session";
import type { ReactNode } from "react";

type AppShellProps = {
  user: Pick<SessionUser, "id" | "fullName" | "username">;
  subtitle?: string;
  children: ReactNode;
};

export default function AppShell({ user, subtitle, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <AppHeader user={user} subtitle={subtitle} />
      <main className="main-content">{children}</main>
    </div>
  );
}
