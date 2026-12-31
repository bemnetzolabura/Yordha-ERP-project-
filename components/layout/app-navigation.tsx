"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/session";
import { NavIcon, type NavIconName } from "@/components/layout/icons";

export type AppNavItem = {
  href: string;
  label: string;
  icon: NavIconName;
};

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ items }: { items: AppNavItem[] }) {
  const pathname = usePathname();

  return (
    <>
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-link${active ? " nav-link-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <NavIcon name={item.icon} className="nav-icon" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export function SidebarNav({ items }: { items: AppNavItem[] }) {
  return (
    <nav className="sidebar-nav" aria-label="Primary">
      <NavLinks items={items} />
    </nav>
  );
}

export function BottomNav({ items }: { items: AppNavItem[] }) {
  return (
    <nav className="bottom-nav" aria-label="Primary">
      <NavLinks items={items} />
      <form action={logoutAction} className="bottom-nav-form">
        <button type="submit" className="nav-link nav-link-button">
          <NavIcon name="logout" className="nav-icon" />
          <span>Sign out</span>
        </button>
      </form>
    </nav>
  );
}
