import Link from "next/link";
import { readHome } from "@/lib/content";

export function RequestLink() {
  const home = readHome();
  const label = home.ok && home.data.primaryCta ? home.data.primaryCta : "Send a request";
  return (
    <p>
      <Link className="btn" href="/contact" prefetch={false}>
        {label}
      </Link>
    </p>
  );
}
