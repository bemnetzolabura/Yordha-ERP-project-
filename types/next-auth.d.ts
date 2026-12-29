import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    username: string;
    roles: string[];
    permissions: string[];
  }

  interface Session {
    user: {
      id: string;
      username: string;
      roles: string[];
      permissions: string[];
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    username?: string;
    roles?: string[];
    permissions?: string[];
  }
}
