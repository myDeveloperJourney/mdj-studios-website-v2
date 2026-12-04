import type { Metadata } from "next";
import Image from "next/image";
import { EmptyContent } from "@/components/EmptyContent";
import { HoursTable, LocationDetails } from "@/components/Facts";
import { RequestLink } from "@/components/RequestLink";
import { readHours, readLocation } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hours and location",
  ...socialFor("/hours"),
};

export default function HoursPage() {
  const hours = readHours();
  const location = readLocation();
  return (
    <>
      <div className="page-intro">
        <div className="shell">
          <h1>Hours and location</h1>
        </div>
      </div>
      <article className="shell section split">
        <div className="frame-media">
          <Image
            src="/images/colorful-room.jpg"
            alt="A bright treatment room with a green chair and soft daylight."
            fill
            sizes="(max-width: 800px) 100vw, 45vw"
            className="hero-photo"
          />
        </div>
        <section className="grid gap-3" aria-labelledby="hours-heading">
          <h2 id="hours-heading">Hours</h2>
          {hours.ok ? <HoursTable hours={hours.data} /> : <EmptyContent file="hours.md" />}
        </section>
      </article>
      <article className="shell section">
        <section className="grid gap-3" aria-labelledby="location-heading">
          <h2 id="location-heading">Location</h2>
          {location.ok ? <LocationDetails location={location.data} /> : <EmptyContent file="location.md" />}
        </section>
        <RequestLink />
      </article>
    </>
  );
}
