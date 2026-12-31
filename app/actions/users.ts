"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { ServiceError, createUser, setUserActive, updateUserRoles } from "@/lib/services/users";
import {
  createUserSchema,
  formText,
  formTextArray,
  initialActionState,
  updateUserRolesSchema,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validations";

function toActionError(error: unknown): ActionState {
  if (error instanceof ServiceError) {
    return {
      status: "error",
      message: error.message,
      fieldErrors: error.fieldErrors,
    };
  }
  throw error;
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

  const { confirmPassword: _confirmPassword, ...input } = parsed.data;

  try {
    await createUser(input, admin.id);
  } catch (error) {
    return toActionError(error);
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

  try {
    await updateUserRoles(parsed.data.userId, parsed.data.roleIds, admin.id);
  } catch (error) {
    return toActionError(error);
  }

  revalidatePath("/admin");
  return { status: "success", message: "Roles updated successfully." };
}

export async function setUserActiveAction(userId: string, isActive: boolean) {
  const admin = await requireAdmin();

  try {
    await setUserActive(userId, isActive, admin.id);
  } catch (error) {
    return toActionError(error);
  }

  revalidatePath("/admin");
}
