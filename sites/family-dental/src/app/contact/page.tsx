import type { Metadata } from "next";
import { AppointmentForm } from "@/components/AppointmentForm";
import { EmptyContent } from "@/components/EmptyContent";
import { LocationDetails } from "@/components/Facts";
import { PageFrame } from "@/components/PageFrame";
import { readLocation } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact and appointment request",
};

export default function ContactPage() {
  const location = readLocation();
  return (
    <PageFrame title="Contact and appointment request">
      <section className="grid gap-3" aria-labelledby="office-heading">
        <h2 id="office-heading">Office</h2>
        {location.ok ? <LocationDetails location={location.data} /> : <EmptyContent file="location.md" />}
      </section>
      <section className="grid gap-3" aria-labelledby="request-heading">
        <h2 id="request-heading">Appointment request</h2>
        <AppointmentForm />
      </section>
    </PageFrame>
  );
}
