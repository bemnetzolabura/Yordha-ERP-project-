import { SITE } from "@/lib/site-config";

type BrandProps = {
  variant?: "login" | "header";
  subtitle?: string;
};

export default function Brand({ variant = "header", subtitle }: BrandProps) {
  if (variant === "login") {
    return (
      <div className="brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="brand-logo"
          src={SITE.logo.src}
          alt={SITE.logoAlt}
        />
        <h1>{SITE.name}</h1>
        <p>{SITE.tagline}</p>
      </div>
    );
  }

  return (
    <div className="app-brand">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="brand-mark brand-logo"
        src={SITE.logo.src}
        alt={SITE.logoAlt}
      />
      <div>
        {SITE.name}
        <small>{subtitle ?? SITE.tagline}</small>
      </div>
    </div>
  );
}
