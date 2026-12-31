import CreateUserForm from "@/components/admin/create-user-form";
import UsersPanel from "@/components/admin/users-panel";
import type { AdminUser, RoleOption } from "@/components/admin/types";
import PageHeading from "@/components/layout/page-heading";
import AppShell from "@/components/layout/app-shell";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

type Role = RoleOption;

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
          <strong>{rolesResult.rows.length}</strong>
        </div>
      </section>

      <section className="admin-grid">
        <CreateUserForm roles={rolesResult.rows} />
        <UsersPanel
          users={users}
          roles={rolesResult.rows}
          currentUserId={admin.id}
        />
      </section>
    </AppShell>
  );
}
