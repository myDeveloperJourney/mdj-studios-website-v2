import Link from "next/link";
import { navItems, siteChrome } from "@/lib/chrome";
import { readHours, readLocation } from "@/lib/content";

function looksLikePhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function SiteFooter() {
  const hours = readHours();
  const location = readLocation();

  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-note">
          <p className="footer-brand">{siteChrome.name}</p>
          <p data-footer-fiction="true">{siteChrome.footerFiction}</p>
          <p data-footer-credit="true">{siteChrome.footerCredit}</p>
        </div>
        <div>
          <p className="footer-label">Hours</p>
          {hours.ok ? (
            <ul className="footer-list">
              {hours.data.days.map((row, index) => (
                <li key={`${row.day}-${index}`}>
                  <span>{row.day}</span>
                  <span>{row.open && row.close && row.open === row.close ? row.open : [row.open, row.close].filter(Boolean).join(" to ")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Hours are not in the office file yet.</p>
          )}
          {hours.ok && hours.data.holidayNotes ? <p>{hours.data.holidayNotes}</p> : null}
        </div>
        <div>
          <p className="footer-label">Visit</p>
          {location.ok ? (
            <address className="footer-address">
              {location.data.name ? <span>{location.data.name}</span> : null}
              {location.data.street ? <span>{location.data.street}</span> : null}
              {location.data.city || location.data.region || location.data.postalCode ? (
                <span>
                  {[location.data.city, location.data.region, location.data.postalCode].filter(Boolean).join(" ")}
                </span>
              ) : null}
              {location.data.phone ? (
                looksLikePhone(location.data.phone) ? (
                  <a href={`tel:${location.data.phone}`}>{location.data.phone}</a>
                ) : (
                  <span>{location.data.phone}</span>
                )
              ) : null}
              {location.data.email ? (
                looksLikeEmail(location.data.email) ? (
                  <a href={`mailto:${location.data.email}`}>{location.data.email}</a>
                ) : (
                  <span>{location.data.email}</span>
                )
              ) : null}
            </address>
          ) : (
            <p>The address is not in the office file yet.</p>
          )}
        </div>
      </div>
      <div className="shell">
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
