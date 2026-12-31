import { logoutAction } from "@/app/actions/session";
import Brand from "@/components/layout/brand";
import type { SessionUser } from "@/lib/session";

type AppHeaderProps = {
  user: Pick<SessionUser, "fullName" | "username">;
  subtitle?: string;
};

export default function AppHeader({ user, subtitle }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Brand variant="header" subtitle={subtitle} />
        <div className="user-chip">
          <span>
            Signed in as <strong>{user.fullName || user.username}</strong>
          </span>
          <form action={logoutAction}>
            <button className="button button-secondary" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
