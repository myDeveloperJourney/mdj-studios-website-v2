"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems, siteChrome } from "@/lib/chrome";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-line bg-paper">
      <div className="chat-safe mx-auto flex w-full max-w-reading flex-col gap-3 px-4 py-4">
        <Link className="brand" href="/" prefetch={false}>
          {siteChrome.name}
        </Link>
        <nav aria-label="Primary">
          <details className="nav-menu">
            <summary>Menu</summary>
          <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
            {navItems.map((item) => {
              const current = item.href === "/" ? pathname === "/" : pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    aria-current={current ? "page" : undefined}
                    className={current ? "nav-current" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          </details>
        </nav>
      </div>
    </header>
  );
}
