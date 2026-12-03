import { siteChrome } from "@/lib/chrome";

export function DemoBanner() {
  return (
    <div data-banner="true" className="demo-banner" role="region" aria-label="Demo notice">
      <p>{siteChrome.banner}</p>
    </div>
  );
}
