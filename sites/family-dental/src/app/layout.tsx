import type { Metadata } from "next";
import { ChatSlot } from "@/components/ChatSlot";
import { DemoBanner } from "@/components/DemoBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { chatSlotEnabled, siteChrome } from "@/lib/chrome";
import { readHome, readLocation } from "@/lib/content";
import { siteOrigin, socialFor } from "@/lib/social";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: siteChrome.name,
    template: `%s | ${siteChrome.name}`,
  },
  description:
    "Fictional demo of a dental office website by MDJ Studios. Not a real dental office.",
  ...socialFor("/"),
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const location = readLocation();
  const home = readHome();
  const phone = location.ok ? location.data.phone : "";
  const requestLabel = home.ok && home.data.primaryCta ? home.data.primaryCta : "Send a request";

  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="page-scroll">
          <DemoBanner />
          <SiteHeader phone={phone} requestLabel={requestLabel} />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </div>
        {chatSlotEnabled ? (
          <>
            <div className="chat-safe" />
            <ChatSlot />
          </>
        ) : null}
      </body>
    </html>
  );
}
