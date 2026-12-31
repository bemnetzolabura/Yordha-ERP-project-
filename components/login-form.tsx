"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { initialActionState } from "@/lib/validations";
import { SITE } from "@/lib/site-config";

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialActionState);

  return (
    <form action={formAction} className="card auth-card">
      <div className="card-header">
        <h2>Sign in</h2>
        <p>Use your administrator-provided credentials to access {SITE.name}.</p>
      </div>

      {state.status === "error" && state.message ? (
        <div className="alert alert-error" role="alert">
          {state.message}
        </div>
      ) : null}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="identifier">Username or email</label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            required
            aria-invalid={Boolean(state.fieldErrors?.identifier)}
            aria-describedby={state.fieldErrors?.identifier ? "identifier-error" : undefined}
          />
          {state.fieldErrors?.identifier?.[0] ? (
            <span id="identifier-error" className="field-error">
              {state.fieldErrors.identifier[0]}
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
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

        <button className="button button-primary" type="submit" disabled={isPending}>
          {isPending ? "Signing in..." : "Sign in"}
        </button>
      </div>
    </form>
  );
}
