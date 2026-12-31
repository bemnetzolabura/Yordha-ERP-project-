import { redirect } from "next/navigation";
import Brand from "@/components/layout/brand";
import LoginForm from "@/components/auth/login-form";
import { getSessionUser } from "@/lib/session";

export default async function LoginPage() {
  const user = await getSessionUser();

  if (user) {
    redirect(user.roles.includes("admin") ? "/admin" : "/dashboard");
  }

  return (
    <main className="page">
      <div className="auth-shell">
        <Brand variant="login" />
        <LoginForm />
      </div>
    </main>
  );
}
