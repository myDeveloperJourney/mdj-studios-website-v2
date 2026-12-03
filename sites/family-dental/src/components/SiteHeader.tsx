"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems, siteChrome } from "@/lib/chrome";

function callablePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function SiteHeader({ phone = "", requestLabel = "Send a request" }: { phone?: string; requestLabel?: string }) {
  const pathname = usePathname();
  const showPhone = phone.length > 0 && callablePhone(phone);

  return (
    <header className="site-header">
      <div className="header-bar shell">
        <Link className="brand" href="/" prefetch={false}>
          {siteChrome.name}
        </Link>
        <nav aria-label="Primary">
          <details className="nav-menu">
            <summary>Menu</summary>
            <ul>
              {navItems.map((item) => {
                const current = item.href === "/" ? pathname === "/" : pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      className={current ? "nav-link nav-current" : "nav-link"}
                      href={item.href}
                      prefetch={false}
                      aria-current={current ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>
        </nav>
        {showPhone ? (
          <a className="nav-link" href={`tel:${phone}`}>
            {phone}
          </a>
        ) : null}
        <Link className="btn btn-light header-request" href="/contact" prefetch={false}>
          {requestLabel}
        </Link>
      </div>
    </header>
  );
}
