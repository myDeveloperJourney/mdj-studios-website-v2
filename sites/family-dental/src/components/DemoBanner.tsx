import { siteChrome } from "@/lib/chrome";

export function DemoBanner() {
  return (
    <div data-banner="true" className="bg-bark px-3 py-2 text-center text-paper" role="region" aria-label="Demo notice">
      <p className="text-base leading-snug">{siteChrome.banner}</p>
    </div>
  );
}
