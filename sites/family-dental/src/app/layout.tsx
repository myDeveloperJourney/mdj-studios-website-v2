import type { Metadata } from "next";
import { ChatSlot } from "@/components/ChatSlot";
import { DemoBanner } from "@/components/DemoBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { siteChrome } from "@/lib/chrome";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: siteChrome.name,
    template: `%s | ${siteChrome.name}`,
  },
  description:
    "Fictional demo of a dental office website by MDJ Studios. Not a real dental office.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <DemoBanner />
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <ChatSlot />
      </body>
    </html>
  );
}
