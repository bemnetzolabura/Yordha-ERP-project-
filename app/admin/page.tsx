import CreateUserForm from "@/components/admin/create-user-form";
import UsersPanel from "@/components/admin/users-panel";
import type { AdminUser, RoleOption } from "@/components/admin/types";
import PageHeading from "@/components/layout/page-heading";
import AppShell from "@/components/layout/app-shell";
import { config } from "@/lib/config";
import { listRoles, listUsersWithRoles } from "@/lib/queries/users";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();

  const [roles, dbUsers] = await Promise.all([listRoles(), listUsersWithRoles()]);

  const users: AdminUser[] = dbUsers.map((user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    isActive: user.isActive,
    roleIds: user.roles.map((ur) => ur.role.id),
    roles: user.roles.map((ur) => ur.role.name),
  }));

  const activeUsers = users.filter((user) => user.isActive).length;
  const adminUsers = users.filter((user) =>
    user.roles.includes(config.ADMIN_ROLE),
  ).length;

  return (
    <AppShell user={admin} subtitle="Administration">
      <PageHeading
        title="Admin dashboard"
        description="Create user accounts and control role assignments."
      />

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
          <strong>{roles.length}</strong>
        </div>
      </section>

      <section className="admin-grid">
        <CreateUserForm roles={roles satisfies RoleOption[]} />
        <UsersPanel
          users={users}
          roles={roles satisfies RoleOption[]}
          currentUserId={admin.id}
        />
      </section>
    </AppShell>
  );
}
