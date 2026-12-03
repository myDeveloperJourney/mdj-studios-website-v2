import type { Metadata } from "next";
import Link from "next/link";
import { EmptyContent } from "@/components/EmptyContent";
import { HoursTable, ServiceList } from "@/components/Facts";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { readHome, readHours, readServices } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home",
};

export default function HomePage() {
  const home = readHome();
  const hours = readHours();
  const services = readServices();
  const glanceIsFile = home.ok && (home.data.hoursAtAGlance === "hours.md" || home.data.hoursAtAGlance === "");

  return (
    <PageFrame>
      {home.ok && home.data.headline ? <h1>{home.data.headline}</h1> : <h1>Home</h1>}
      {!home.ok ? <EmptyContent file="home.md" /> : null}
      {home.ok && home.data.intro ? <p>{home.data.intro}</p> : null}
      {home.ok && home.data.primaryCta ? (
        <p>
          <Link className="btn" href="/contact" prefetch={false}>
            {home.data.primaryCta}
          </Link>
        </p>
      ) : (
        <RequestLink />
      )}

      <section className="grid gap-3" aria-labelledby="hours-glance-heading">
        <h2 id="hours-glance-heading">Hours at a glance</h2>
        {home.ok && !glanceIsFile ? <p>{home.data.hoursAtAGlance}</p> : null}
        {(!home.ok || glanceIsFile) && hours.ok ? <HoursTable hours={hours.data} /> : null}
        {(!home.ok || glanceIsFile) && !hours.ok ? <EmptyContent file="hours.md" /> : null}
      </section>

      <section className="grid gap-3" aria-labelledby="services-heading">
        <h2 id="services-heading">Services</h2>
        {services.ok ? <ServiceList services={services.data} nameTag="h3" /> : <EmptyContent file="services.md" />}
      </section>

      <p>
        <Link href="/new-patients" prefetch={false}>
          New patients
        </Link>
      </p>
    </PageFrame>
  );
}
