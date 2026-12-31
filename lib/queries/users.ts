import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";

export const userAccessInclude = {
  roles: {
    include: { role: { select: { id: true, name: true } } },
  },
} satisfies Prisma.UserInclude;

export type UserWithRoles = Prisma.UserGetPayload<{
  include: typeof userAccessInclude;
}>;

export function listRoles() {
  return prisma.role.findMany({ orderBy: { name: "asc" } });
}

export function listUsersWithRoles() {
  return prisma.user.findMany({
    include: userAccessInclude,
    orderBy: { createdAt: "desc" },
  });
}

export function findUserById(userId: string) {
  return prisma.user.findUnique({ where: { id: userId } });
}

export async function countExistingRoles(roleIds: number[]) {
  const uniqueRoleIds = [...new Set(roleIds)];
  const count = await prisma.role.count({ where: { id: { in: uniqueRoleIds } } });
  return count === uniqueRoleIds.length ? uniqueRoleIds : null;
}

export function createUserWithRoles(
  data: {
    username: string;
    email: string;
    passwordHash: string;
    fullName: string | null;
    createdBy: string;
  },
  roleIds: number[],
) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({ data });
    await tx.userRole.createMany({
      data: roleIds.map((roleId) => ({ userId: user.id, roleId })),
    });
    return user;
  });
}

export function replaceUserRoles(userId: string, roleIds: number[]) {
  return prisma.$transaction(async (tx) => {
    await tx.userRole.deleteMany({ where: { userId } });
    await tx.userRole.createMany({
      data: roleIds.map((roleId) => ({ userId, roleId })),
    });
  });
}

export function setUserActive(userId: string, isActive: boolean) {
  return prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: { id: true },
  });
}
