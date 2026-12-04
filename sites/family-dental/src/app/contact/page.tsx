import type { Metadata } from "next";
import Image from "next/image";
import { AppointmentForm } from "@/components/AppointmentForm";
import { EmptyContent } from "@/components/EmptyContent";
import { LocationDetails } from "@/components/Facts";
import { readLocation } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact and appointment request",
  ...socialFor("/contact"),
};

export default function ContactPage() {
  const location = readLocation();
  return (
    <>
      <div className="page-intro">
        <div className="shell">
          <h1>Contact and appointment request</h1>
        </div>
      </div>
      <article className="shell section split">
        <div className="grid gap-6">
          <section className="grid gap-3" aria-labelledby="office-heading">
            <h2 id="office-heading">Office</h2>
            {location.ok ? <LocationDetails location={location.data} mapHeading="How to find us" /> : <EmptyContent file="location.md" />}
          </section>
          <div className="frame-media">
            <Image
              src="/images/treatment-room.jpg"
              alt="A bright treatment room with a dental chair and a window."
              fill
              sizes="(max-width: 800px) 100vw, 45vw"
              className="hero-photo"
            />
          </div>
        </div>
        <section className="request-panel" aria-labelledby="request-heading">
          <h2 id="request-heading">Appointment request</h2>
          <AppointmentForm />
        </section>
      </article>
    </>
  );
}
