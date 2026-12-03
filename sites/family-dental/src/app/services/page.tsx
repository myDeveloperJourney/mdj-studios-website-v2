import type { Metadata } from "next";
import { EmptyContent } from "@/components/EmptyContent";
import { ServiceList } from "@/components/Facts";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { readServices } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
};

export default function ServicesPage() {
  const services = readServices();
  return (
    <PageFrame title="Services">
      {services.ok ? <ServiceList services={services.data} /> : <EmptyContent file="services.md" />}
      <RequestLink />
    </PageFrame>
  );
}
