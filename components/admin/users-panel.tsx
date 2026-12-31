import UserAccessForm from "@/components/admin/user-access-form";
import UserStatusButton from "@/components/admin/user-status-button";
import type { AdminUser, RoleOption } from "@/components/admin/types";

function initials(value: string) {
  return value
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

type UsersPanelProps = {
  users: AdminUser[];
  roles: RoleOption[];
  currentUserId: string;
};

export default function UsersPanel({ users, roles, currentUserId }: UsersPanelProps) {
  return (
    <div className="users-panel">
      <div className="users-panel-header">
        <div>
          <h2>Users</h2>
          <p>
            {users.length} account{users.length === 1 ? "" : "s"} found
          </p>
        </div>
      </div>

      <div className="user-list">
        {users.map((user) => {
          const displayName = user.fullName || user.username;
          const isCurrentUser = user.id === currentUserId;

          return (
            <article key={user.id} className="user-row">
              <div className="user-main">
                <div className="user-title">
                  <span className="avatar" aria-hidden="true">
                    {initials(displayName)}
                  </span>
                  <div className="user-title-text">
                    <h3>{displayName}</h3>
                    <p>{user.email}</p>
                    <div className="badge-row">
                      {user.roles.map((role) => (
                        <span key={role} className="badge badge-admin">
                          {role}
                        </span>
                      ))}
                      <span
                        className={`badge ${user.isActive ? "badge-active" : "badge-inactive"}`}
                      >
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
                <p className="muted user-note">
                  You cannot change your own account.
                </p>
              ) : (
                <details className="user-details">
                  <summary>Manage roles</summary>
                  <UserAccessForm
                    userId={user.id}
                    roles={roles}
                    assignedRoleIds={user.roleIds}
                  />
                </details>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
