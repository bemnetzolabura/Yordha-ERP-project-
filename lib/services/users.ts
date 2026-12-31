import { Prisma } from "@/lib/generated/prisma/client";
import bcrypt from "bcryptjs";
import { config } from "@/lib/config";
import * as usersQueries from "@/lib/queries/users";

export class ServiceError extends Error {
  fieldErrors?: Record<string, string[]>;

  constructor(message: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = "ServiceError";
    this.fieldErrors = fieldErrors;
  }
}

export type CreateUserInput = {
  username: string;
  email: string;
  fullName?: string;
  password: string;
  roleIds: number[];
};

export async function createUser(input: CreateUserInput, adminId: string) {
  const roleIds = await usersQueries.countExistingRoles(input.roleIds);
  if (!roleIds) {
    throw new ServiceError("One or more selected roles are invalid.", {
      roleIds: ["Select valid roles"],
    });
  }

  const passwordHash = await bcrypt.hash(input.password, config.BCRYPT_COST);

  try {
    await usersQueries.createUserWithRoles(
      {
        username: input.username,
        email: input.email,
        passwordHash,
        fullName: input.fullName || null,
        createdBy: adminId,
      },
      roleIds,
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ServiceError(
        "A user with that username or email already exists.",
        { username: ["Username or email already exists"] },
      );
    }
    throw error;
  }
}

export async function updateUserRoles(
  userId: string,
  roleIds: number[],
  adminId: string,
) {
  if (userId === adminId) {
    throw new ServiceError("You cannot change your own roles.");
  }

  const targetUser = await usersQueries.findUserById(userId);
  if (!targetUser) {
    throw new ServiceError("User not found.");
  }

  const validRoleIds = await usersQueries.countExistingRoles(roleIds);
  if (!validRoleIds) {
    throw new ServiceError("One or more selected roles are invalid.", {
      roleIds: ["Select valid roles"],
    });
  }

  await usersQueries.replaceUserRoles(userId, validRoleIds);
}

export async function setUserActive(userId: string, isActive: boolean, adminId: string) {
  if (userId === adminId && !isActive) {
    throw new ServiceError("You cannot deactivate your own account.");
  }

  try {
    await usersQueries.setUserActive(userId, isActive);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw new ServiceError("User not found.");
    }
    throw error;
  }
}
