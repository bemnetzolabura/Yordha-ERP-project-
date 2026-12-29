"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { pool, query } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import {
  createUserSchema,
  formText,
  formTextArray,
  initialActionState,
  updateUserRolesSchema,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validations";

async function validateRoleIds(roleIds: number[]) {
  const uniqueRoleIds = [...new Set(roleIds)];
  const result = await query<{ id: number }>(
    "SELECT id FROM roles WHERE id = ANY($1::int[])",
    [uniqueRoleIds],
  );

  return result.rows.length === uniqueRoleIds.length ? uniqueRoleIds : null;
}

export async function createUserAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();

  const parsed = createUserSchema.safeParse({
    username: formText(formData, "username").toLowerCase(),
    email: formText(formData, "email").toLowerCase(),
    fullName: formText(formData, "fullName"),
    password: formText(formData, "password"),
    confirmPassword: formText(formData, "confirmPassword"),
    roleIds: formTextArray(formData, "roleIds"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  const roleIds = await validateRoleIds(parsed.data.roleIds);
  if (!roleIds) {
    return {
      status: "error",
      message: "One or more selected roles are invalid.",
      fieldErrors: { roleIds: ["Select valid roles"] },
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO users (username, email, password_hash, full_name, is_active, created_by)
       VALUES ($1, $2, $3, $4, TRUE, $5)
       RETURNING id`,
      [
        parsed.data.username,
        parsed.data.email,
        passwordHash,
        parsed.data.fullName || null,
        admin.id,
      ],
    );

    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, unnest($2::int[])`,
      [inserted.rows[0].id, roleIds],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");

    if (typeof error === "object" && error && "code" in error && error.code === "23505") {
      return {
        status: "error",
        message: "A user with that username or email already exists.",
        fieldErrors: { username: ["Username or email already exists"] },
      };
    }

    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/admin");
  return { status: "success", message: "User created successfully." };
}

export async function updateUserRolesAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();

  const parsed = updateUserRolesSchema.safeParse({
    userId: formText(formData, "userId"),
    roleIds: formTextArray(formData, "roleIds"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please select at least one valid role.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  if (parsed.data.userId === admin.id) {
    return {
      status: "error",
      message: "You cannot change your own roles.",
    };
  }

  const targetUser = await query<{ id: string }>(
    "SELECT id FROM users WHERE id = $1",
    [parsed.data.userId],
  );
  if (targetUser.rows.length === 0) {
    return { status: "error", message: "User not found." };
  }

  const roleIds = await validateRoleIds(parsed.data.roleIds);
  if (!roleIds) {
    return {
      status: "error",
      message: "One or more selected roles are invalid.",
      fieldErrors: { roleIds: ["Select valid roles"] },
    };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM user_roles WHERE user_id = $1", [parsed.data.userId]);
    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, unnest($2::int[])`,
      [parsed.data.userId, roleIds],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/admin");
  return { status: "success", message: "Roles updated successfully." };
}

export async function setUserActiveAction(userId: string, isActive: boolean) {
  const admin = await requireAdmin();

  if (userId === admin.id && !isActive) {
    throw new Error("You cannot deactivate your own account.");
  }

  const result = await query<{ id: string }>(
    "UPDATE users SET is_active = $2 WHERE id = $1 RETURNING id",
    [userId, isActive],
  );

  if (result.rows.length === 0) {
    throw new Error("User not found.");
  }

  revalidatePath("/admin");
}
