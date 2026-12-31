import { redirect } from "next/navigation";
import PageHeading from "@/components/layout/page-heading";
import AppShell from "@/components/layout/app-shell";
import { config } from "@/lib/config";
import { requireAuth } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireAuth();

  if (user.roles.includes(config.ADMIN_ROLE)) {
    redirect("/admin");
  }

  return (
    <AppShell user={user}>
      <PageHeading
        title="Dashboard"
        description={`Welcome back, ${user.fullName || user.username}.`}
      />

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
    </AppShell>
  );
}
