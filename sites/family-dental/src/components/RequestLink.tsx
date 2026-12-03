import Link from "next/link";

export function RequestLink() {
  return (
    <p>
      <Link className="btn" href="/contact" prefetch={false}>
        Request an appointment
      </Link>
    </p>
  );
}
