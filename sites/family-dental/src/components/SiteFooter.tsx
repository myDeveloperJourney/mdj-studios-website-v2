import { siteChrome } from "@/lib/chrome";

export function SiteFooter() {
  return (
    <footer className="bg-bark px-4 pb-24 pt-6 text-paper">
      <div className="chat-safe mx-auto grid w-full max-w-reading gap-2">
        <p data-footer-fiction="true">{siteChrome.footerFiction}</p>
        <p data-footer-credit="true">{siteChrome.footerCredit}</p>
      </div>
    </footer>
  );
}
