import Link from "next/link";
import { SITE } from "@/lib/site-config";

export const metadata = {
  title: `Offline — ${SITE.name}`,
};

export default function OfflinePage() {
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
