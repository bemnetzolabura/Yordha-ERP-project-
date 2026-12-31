import { redirect } from "next/navigation";
import LoginForm from "@/components/login-form";
import { getSessionUser } from "@/lib/session";
import { SITE } from "@/lib/site-config";

export default async function LoginPage() {
  const user = await getSessionUser();

  if (user) {
    redirect(user.roles.includes("admin") ? "/admin" : "/dashboard");
  }

  return (
    <main className="page">
      <div className="auth-shell">
        <div className="brand">
          <img
            className="brand-logo"
            src={SITE.logo.src}
            alt={SITE.logoAlt}
          />
          <h1>{SITE.name}</h1>
          <p>{SITE.tagline}</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
