"use client";

import { useActionState } from "react";
import { updateUserRolesAction } from "@/app/actions/users";
import { initialActionState } from "@/lib/validations";

type RoleOption = {
  id: number;
  name: string;
  description: string | null;
};

export default function UserAccessForm({
  userId,
  roles,
  assignedRoleIds,
}: {
  userId: string;
  roles: RoleOption[];
  assignedRoleIds: number[];
}) {
  const [state, formAction, isPending] = useActionState(updateUserRolesAction, initialActionState);

  return (
    <form action={formAction} className="inline-form">
      <input type="hidden" name="userId" value={userId} />

      {state.status === "error" && state.message ? (
        <div className="alert alert-error" role="alert">
          {state.message}
        </div>
      ) : null}
      {state.status === "success" && state.message ? (
        <div className="alert alert-success" role="status">
          {state.message}
        </div>
      ) : null}

      <div className="role-options">
        {roles.map((role) => (
          <label key={role.id} className="role-option">
            <input
              type="checkbox"
              name="roleIds"
              value={role.id}
              defaultChecked={assignedRoleIds.includes(role.id)}
            />
            <span>{role.name}</span>
          </label>
        ))}
      </div>

      {state.fieldErrors?.roleIds?.[0] ? (
        <span className="field-error">{state.fieldErrors.roleIds[0]}</span>
      ) : null}

      <div className="form-actions">
        <button className="button button-secondary" type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Save roles"}
        </button>
      </div>
    </form>
  );
}
