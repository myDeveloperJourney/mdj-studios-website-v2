import type { Metadata } from "next";

export const siteOrigin = "https://familydental.mdjstudios.com";

const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Family Dental. A demo by MDJ Studios.",
} as const;

export function socialFor(path: string): Metadata {
  return {
    openGraph: {
      url: path,
      siteName: "Family Dental",
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage.url],
    },
  };
}
