import { redirect } from "next/navigation";
import LoginForm from "@/components/login-form";
import { getSessionUser } from "@/lib/session";

export default async function LoginPage() {
  const user = await getSessionUser();

  if (user) {
    redirect(user.roles.includes("admin") ? "/admin" : "/dashboard");
  }

  return (
    <main className="page">
      <div className="auth-shell">
        <div className="brand">
          <div className="brand-mark">YP</div>
          <h1>Yordahe ERP</h1>
          <p>Yordahe Packaging PLC</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
