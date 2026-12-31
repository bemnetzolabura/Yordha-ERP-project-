import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/session";
import { requireAuth } from "@/lib/session";
import { SITE } from "@/lib/site-config";

export default async function DashboardPage() {
  const user = await requireAuth();

  if (user.roles.includes("admin")) {
    redirect("/admin");
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <img
              className="brand-mark brand-logo"
              src={SITE.logo.src}
              alt={SITE.logoAlt}
            />
            <div>
              {SITE.name}
              <small>{SITE.tagline}</small>
            </div>
          </div>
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

      <main className="main-content">
        <div className="page-heading">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, {user.fullName || user.username}.</p>
          </div>
        </div>

        <section className="card">
          <div className="card-header">
            <h2>Account access</h2>
            <p>Your current roles and permissions.</p>
          </div>

          <div className="form-grid">
            <div className="field">
              <label>Username</label>
              <input value={user.username} readOnly />
            </div>
            <div className="field">
              <label>Email</label>
              <input value={user.email} readOnly />
            </div>
            <div>
              <label>Roles</label>
              <div className="badge-row">
                {user.roles.map((role) => (
                  <span key={role} className="badge badge-admin">
                    {role}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <label>Permissions</label>
              <div className="badge-row">
                {user.permissions.map((permission) => (
                  <span key={permission} className="badge badge-active">
                    {permission}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
