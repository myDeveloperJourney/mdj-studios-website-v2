import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { socialFor } from "@/lib/social";

export const metadata: Metadata = {
  title: "Page not found",
  ...socialFor("/"),
};

export default function NotFound() {
  return (
    <PageFrame title="Page not found">
      <p>That page is not part of this demo.</p>
      <p>
        <Link href="/" prefetch={false}>
          Home
        </Link>
      </p>
    </PageFrame>
  );
}
