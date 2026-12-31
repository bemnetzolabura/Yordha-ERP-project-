export type RoleOption = {
  id: number;
  name: string;
  description: string | null;
};

export type AdminUser = {
  id: string;
  username: string;
  email: string;
  fullName: string | null;
  isActive: boolean;
  roleIds: number[];
  roles: string[];
};
