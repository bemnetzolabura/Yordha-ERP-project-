import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const required = ["DATABASE_URL", "ADMIN_USERNAME", "ADMIN_EMAIL", "ADMIN_PASSWORD"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const databaseUrl = new URL(process.env.DATABASE_URL);
const sslMode = databaseUrl.searchParams.get("sslmode")?.toLowerCase();
databaseUrl.searchParams.delete("sslmode");

const pool = new Pool({
  connectionString: databaseUrl.toString(),
  ssl:
    sslMode && sslMode !== "disable"
      ? { rejectUnauthorized: sslMode === "verify-ca" || sslMode === "verify-full" }
      : false,
  max: 1,
});

const schemaPath = fileURLToPath(new URL("../db/schema.sql", import.meta.url));
const schema = await readFile(schemaPath, "utf8");

await pool.query(schema);

const roles = [
  ["admin", "Full system administration access"],
  ["manager", "Operational management access"],
  ["staff", "Standard staff access"],
];

for (const [name, description] of roles) {
  await pool.query(
    `INSERT INTO roles (name, description)
     VALUES ($1, $2)
     ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description`,
    [name, description],
  );
}

const permissions = [
  ["admin.access", "Access the administration area"],
  ["dashboard.view", "View the user dashboard"],
  ["users.read", "View users"],
  ["users.create", "Create users"],
  ["users.update", "Update users and role assignments"],
  ["users.deactivate", "Activate or deactivate users"],
];

for (const [name, description] of permissions) {
  await pool.query(
    `INSERT INTO permissions (name, description)
     VALUES ($1, $2)
     ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description`,
    [name, description],
  );
}

const rolePermissions = {
  admin: permissions.map(([name]) => name),
  manager: ["dashboard.view", "users.read", "users.update"],
  staff: ["dashboard.view"],
};

for (const [roleName, permissionNames] of Object.entries(rolePermissions)) {
  const role = await pool.query("SELECT id FROM roles WHERE name = $1", [roleName]);
  for (const permissionName of permissionNames) {
    await pool.query(
      `INSERT INTO role_permissions (role_id, permission_id)
       SELECT $1, id FROM permissions WHERE name = $2
       ON CONFLICT DO NOTHING`,
      [role.rows[0].id, permissionName],
    );
  }
}

const username = process.env.ADMIN_USERNAME.toLowerCase();
const email = process.env.ADMIN_EMAIL.toLowerCase();
const existing = await pool.query(
  "SELECT id FROM users WHERE username = $1 OR email = $2",
  [username, email],
);

let adminId;
if (existing.rows.length > 0) {
  adminId = existing.rows[0].id;
  await pool.query("UPDATE users SET is_active = TRUE WHERE id = $1", [adminId]);
} else {
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  const inserted = await pool.query(
    `INSERT INTO users (username, email, password_hash, full_name, is_active)
     VALUES ($1, $2, $3, $4, TRUE)
     RETURNING id`,
    [username, email, passwordHash, process.env.ADMIN_FULL_NAME || "System Administrator"],
  );
  adminId = inserted.rows[0].id;
}

const adminRole = await pool.query("SELECT id FROM roles WHERE name = 'admin'");
await pool.query(
  `INSERT INTO user_roles (user_id, role_id)
   VALUES ($1, $2)
   ON CONFLICT DO NOTHING`,
  [adminId, adminRole.rows[0].id],
);

await pool.end();
console.log(`Database initialized. Admin login: ${username}`);
