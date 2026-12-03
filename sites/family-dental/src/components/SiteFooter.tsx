import Link from "next/link";
import { navItems, siteChrome } from "@/lib/chrome";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <p data-footer-fiction="true">{siteChrome.footerFiction}</p>
        <p data-footer-credit="true">{siteChrome.footerCredit}</p>
        <ul className="footer-nav">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link href={item.href} prefetch={false}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
