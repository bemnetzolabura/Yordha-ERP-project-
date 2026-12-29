"use client";

import { useActionState, useEffect, useRef } from "react";
import { createUserAction } from "@/app/actions/users";
import { initialActionState } from "@/lib/validations";

type RoleOption = {
  id: number;
  name: string;
  description: string | null;
};

export default function CreateUserForm({ roles }: { roles: RoleOption[] }) {
  const [state, formAction, isPending] = useActionState(createUserAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="card">
      <div className="card-header">
        <h2>Create user</h2>
        <p>Add a user account and assign their initial roles.</p>
      </div>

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

      <div className="form-grid">
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="off"
            required
            aria-invalid={Boolean(state.fieldErrors?.username)}
            aria-describedby={state.fieldErrors?.username ? "username-error" : undefined}
          />
          {state.fieldErrors?.username?.[0] ? (
            <span id="username-error" className="field-error">
              {state.fieldErrors.username[0]}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="off"
            required
            aria-invalid={Boolean(state.fieldErrors?.email)}
            aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
          />
          {state.fieldErrors?.email?.[0] ? (
            <span id="email-error" className="field-error">
              {state.fieldErrors.email[0]}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" name="fullName" type="text" autoComplete="off" />
        </div>

        <div className="field">
          <label htmlFor="password">Temporary password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(state.fieldErrors?.password)}
            aria-describedby={state.fieldErrors?.password ? "password-error" : undefined}
          />
          {state.fieldErrors?.password?.[0] ? (
            <span id="password-error" className="field-error">
              {state.fieldErrors.password[0]}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
            aria-describedby={state.fieldErrors?.confirmPassword ? "confirm-password-error" : undefined}
          />
          {state.fieldErrors?.confirmPassword?.[0] ? (
            <span id="confirm-password-error" className="field-error">
              {state.fieldErrors.confirmPassword[0]}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label>Roles</label>
          <div className="role-options">
            {roles.map((role) => (
              <label key={role.id} className="role-option">
                <input type="checkbox" name="roleIds" value={role.id} />
                <span>{role.name}</span>
              </label>
            ))}
          </div>
          {state.fieldErrors?.roleIds?.[0] ? (
            <span className="field-error">{state.fieldErrors.roleIds[0]}</span>
          ) : null}
        </div>

        <button className="button button-primary" type="submit" disabled={isPending}>
          {isPending ? "Creating user..." : "Create user"}
        </button>
      </div>
    </form>
  );
}
