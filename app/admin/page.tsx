import { logoutAction } from "@/app/actions/session";
import CreateUserForm from "@/components/create-user-form";
import UserAccessForm from "@/components/user-access-form";
import UserStatusButton from "@/components/user-status-button";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { SITE } from "@/lib/site-config";

export const dynamic = "force-dynamic";

type Role = {
  id: number;
  name: string;
  description: string | null;
};

type DbUser = {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
};

type UserAssignment = {
  user_id: string;
  role_id: number;
  role_name: string;
};

type AdminUser = {
  id: string;
  username: string;
  email: string;
  fullName: string | null;
  isActive: boolean;
  roleIds: number[];
  roles: string[];
};

function initials(value: string) {
  return value
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function AdminPage() {
  const admin = await requireAdmin();

  const [rolesResult, usersResult, assignmentsResult] = await Promise.all([
    query<Role>("SELECT id, name, description FROM roles ORDER BY name"),
    query<DbUser>(
      `SELECT id, username, email, full_name, is_active
       FROM users
       ORDER BY created_at DESC`,
    ),
    query<UserAssignment>(
      `SELECT ur.user_id, r.id AS role_id, r.name AS role_name
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       ORDER BY r.name`,
    ),
  ]);

  const assignments = new Map<string, { roleIds: number[]; roles: string[] }>();
  for (const assignment of assignmentsResult.rows) {
    const current = assignments.get(assignment.user_id) ?? { roleIds: [], roles: [] };
    current.roleIds.push(assignment.role_id);
    current.roles.push(assignment.role_name);
    assignments.set(assignment.user_id, current);
  }

  const users: AdminUser[] = usersResult.rows.map((user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.full_name,
    isActive: user.is_active,
    roleIds: assignments.get(user.id)?.roleIds ?? [],
    roles: assignments.get(user.id)?.roles ?? [],
  }));

  const activeUsers = users.filter((user) => user.isActive).length;
  const adminUsers = users.filter((user) => user.roles.includes("admin")).length;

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
              <small>Administration</small>
            </div>
          </div>
          <div className="user-chip">
            <span>
              Signed in as <strong>{admin.fullName || admin.username}</strong>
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
            <h1>Admin dashboard</h1>
            <p>Create user accounts and control role assignments.</p>
          </div>
        </div>

        <section className="stats-grid">
          <div className="stat-card">
            <span>Total users</span>
            <strong>{users.length}</strong>
          </div>
          <div className="stat-card">
            <span>Active users</span>
            <strong>{activeUsers}</strong>
          </div>
          <div className="stat-card">
            <span>Admins</span>
            <strong>{adminUsers}</strong>
          </div>
          <div className="stat-card">
            <span>Roles</span>
            <strong>{rolesResult.rows.length}</strong>
          </div>
        </section>

        <section className="admin-grid">
          <CreateUserForm roles={rolesResult.rows} />

          <div className="users-panel">
            <div className="users-panel-header">
              <div>
                <h2>Users</h2>
                <p>{users.length} account{users.length === 1 ? "" : "s"} found</p>
              </div>
            </div>

            <div className="user-list">
              {users.map((user) => {
                const displayName = user.fullName || user.username;
                const isCurrentUser = user.id === admin.id;

                return (
                  <article key={user.id} className="user-row">
                    <div className="user-main">
                      <div className="user-title">
                        <span className="avatar">{initials(displayName)}</span>
                        <div>
                          <h3>{displayName}</h3>
                          <p>{user.email}</p>
                          <div className="badge-row">
                            {user.roles.map((role) => (
                              <span key={role} className="badge badge-admin">
                                {role}
                              </span>
                            ))}
                            <span className={`badge ${user.isActive ? "badge-active" : "badge-inactive"}`}>
                              {user.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="user-actions">
                        <UserStatusButton
                          userId={user.id}
                          isActive={user.isActive}
                          disabled={isCurrentUser}
                        />
                      </div>
                    </div>

                    {isCurrentUser ? (
                      <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>
                        You cannot change your own account.
                      </p>
                    ) : (
                      <details className="user-details">
                        <summary>Manage roles</summary>
                        <UserAccessForm
                          userId={user.id}
                          roles={rolesResult.rows}
                          assignedRoleIds={user.roleIds}
                        />
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
