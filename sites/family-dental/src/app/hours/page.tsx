import type { Metadata } from "next";
import { EmptyContent } from "@/components/EmptyContent";
import { HoursTable, LocationDetails } from "@/components/Facts";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { readHours, readLocation } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hours and location",
};

export default function HoursPage() {
  const hours = readHours();
  const location = readLocation();
  return (
    <PageFrame title="Hours and location">
      <section className="grid gap-3" aria-labelledby="hours-heading">
        <h2 id="hours-heading">Hours</h2>
        {hours.ok ? <HoursTable hours={hours.data} /> : <EmptyContent file="hours.md" />}
      </section>
      <section className="grid gap-3" aria-labelledby="location-heading">
        <h2 id="location-heading">Location</h2>
        {location.ok ? <LocationDetails location={location.data} /> : <EmptyContent file="location.md" />}
      </section>
      <RequestLink />
    </PageFrame>
  );
}
