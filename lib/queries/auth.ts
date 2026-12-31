import { prisma } from "@/lib/prisma";

const accessInclude = {
  roles: {
    include: {
      role: {
        include: {
          permissions: {
            include: { permission: { select: { name: true } } },
          },
        },
      },
    },
  },
} as const;

function toAccessUser(user: {
  id: string;
  username: string;
  email: string;
  fullName: string | null;
  isActive: boolean;
  passwordHash: string;
  roles: {
    role: {
      name: string;
      permissions: { permission: { name: string } }[];
    };
  }[];
}) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    isActive: user.isActive,
    passwordHash: user.passwordHash,
    roles: [...new Set(user.roles.map((ur) => ur.role.name))],
    permissions: [
      ...new Set(
        user.roles.flatMap((ur) =>
          ur.role.permissions.map((rp) => rp.permission.name),
        ),
      ),
    ],
  };
}

export type CredentialUser = ReturnType<typeof toAccessUser>;
export type AccessUser = Omit<CredentialUser, "passwordHash">;

export async function getUserByIdentifier(identifier: string) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username: { equals: identifier, mode: "insensitive" } },
        { email: { equals: identifier, mode: "insensitive" } },
      ],
    },
    include: accessInclude,
  });

  return user ? toAccessUser(user) : null;
}

export async function getUserWithAccess(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: accessInclude,
  });

  if (!user) return null;

  const { passwordHash: _passwordHash, ...access } = toAccessUser(user);
  return access;
}
