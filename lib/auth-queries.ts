import { query } from "@/lib/db";

export type CredentialUser = {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  password_hash: string;
  is_active: boolean;
  roles: string[];
  permissions: string[];
};

export type AccessUser = Omit<CredentialUser, "password_hash">;

const accessColumns = `
  u.id,
  u.username,
  u.email,
  u.full_name,
  u.is_active,
  COALESCE(array_agg(DISTINCT r.name) FILTER (WHERE r.name IS NOT NULL), '{}'::text[]) AS roles,
  COALESCE(array_agg(DISTINCT p.name) FILTER (WHERE p.name IS NOT NULL), '{}'::text[]) AS permissions
`;

const accessJoins = `
  FROM users u
  LEFT JOIN user_roles ur ON ur.user_id = u.id
  LEFT JOIN roles r ON r.id = ur.role_id
  LEFT JOIN role_permissions rp ON rp.role_id = r.id
  LEFT JOIN permissions p ON p.id = rp.permission_id
`;

export async function getUserByIdentifier(identifier: string) {
  const result = await query<CredentialUser>(
    `SELECT ${accessColumns}, u.password_hash
     ${accessJoins}
     WHERE lower(u.username) = lower($1) OR lower(u.email) = lower($1)
     GROUP BY u.id
     LIMIT 1`,
    [identifier],
  );

  return result.rows[0] ?? null;
}

export async function getUserWithAccess(userId: string) {
  const result = await query<AccessUser>(
    `SELECT ${accessColumns}
     ${accessJoins}
     WHERE u.id = $1
     GROUP BY u.id
     LIMIT 1`,
    [userId],
  );

  return result.rows[0] ?? null;
}
