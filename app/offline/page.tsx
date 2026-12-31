import Link from "next/link";
import Brand from "@/components/layout/brand";
import { SITE } from "@/lib/site-config";

export const metadata = {
  title: `Offline — ${SITE.name}`,
};

export default function OfflinePage() {
  return (
    <main className="page">
      <div className="auth-shell">
        <Brand variant="login" />
        <section className="card auth-card">
          <div className="card-header">
            <h2>You are offline</h2>
            <p>
              {SITE.name} needs an internet connection. Check your network and
              try again.
            </p>
          </div>
          <Link className="button button-primary" href="/">
            Try again
          </Link>
        </section>
      </div>
    </main>
  );
}
