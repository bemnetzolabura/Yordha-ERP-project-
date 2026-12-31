async function main() {
  try {
    process.loadEnvFile(".env");
  } catch {}
  try {
    process.loadEnvFile(".env.local");
  } catch {}

  const { prisma } = await import("../lib/prisma");
  const { default: bcrypt } = await import("bcryptjs");

  const required = [
    "DATABASE_URL",
    "ADMIN_USERNAME",
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
  ] as const;
  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }

  const bcryptCost = Number(process.env.BCRYPT_COST) || 12;
  const adminRoleName = (process.env.ADMIN_ROLE || "admin").toLowerCase();

  const roles = [
    [adminRoleName, "Full system administration access"],
    ["manager", "Operational management access"],
    ["staff", "Standard staff access"],
  ] as const;

  for (const [name, description] of roles) {
    await prisma.role.upsert({
      where: { name },
      update: { description },
      create: { name, description },
    });
  }

  const permissions = [
    ["admin.access", "Access the administration area"],
    ["dashboard.view", "View the user dashboard"],
    ["users.read", "View users"],
    ["users.create", "Create users"],
    ["users.update", "Update users and role assignments"],
    ["users.deactivate", "Activate or deactivate users"],
  ] as const;

  for (const [name, description] of permissions) {
    await prisma.permission.upsert({
      where: { name },
      update: { description },
      create: { name, description },
    });
  }

  const rolePermissions: Record<string, readonly string[]> = {
    [adminRoleName]: permissions.map(([name]) => name),
    manager: ["dashboard.view", "users.read", "users.update"],
    staff: ["dashboard.view"],
  };

  for (const [roleName, permissionNames] of Object.entries(rolePermissions)) {
    const role = await prisma.role.findUniqueOrThrow({
      where: { name: roleName },
    });
    for (const permissionName of permissionNames) {
      const permission = await prisma.permission.findUniqueOrThrow({
        where: { name: permissionName },
      });
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const username = process.env.ADMIN_USERNAME!.toLowerCase();
  const email = process.env.ADMIN_EMAIL!.toLowerCase();
  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { username: { equals: username, mode: "insensitive" } },
        { email: { equals: email, mode: "insensitive" } },
      ],
    },
  });

  let adminId: string;
  if (existing) {
    adminId = existing.id;
    await prisma.user.update({
      where: { id: adminId },
      data: { isActive: true },
    });
  } else {
    const passwordHash = await bcrypt.hash(
      process.env.ADMIN_PASSWORD!,
      bcryptCost,
    );
    const admin = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        fullName: process.env.ADMIN_FULL_NAME || "System Administrator",
        isActive: true,
      },
    });
    adminId = admin.id;
  }

  const adminRole = await prisma.role.findUniqueOrThrow({
    where: { name: adminRoleName },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminId, roleId: adminRole.id } },
    update: {},
    create: { userId: adminId, roleId: adminRole.id },
  });

  await prisma.$disconnect();
  console.log(`Database initialized. Admin login: ${username}`);
}

main().catch(async (error) => {
  console.error(error);
  process.exit(1);
});
