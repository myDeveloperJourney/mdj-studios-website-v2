import type { Metadata } from "next";
import Image from "next/image";
import { EmptyContent } from "@/components/EmptyContent";
import { ServiceList } from "@/components/Facts";
import { PageBody } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { readServices } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  ...socialFor("/services"),
};

export default function ServicesPage() {
  const services = readServices();
  return (
    <>
      <header className="page-banner">
        <div className="page-banner-media">
          <Image
            src="/images/treatment-room.jpg"
            alt="A bright treatment room with a dental chair and a window."
            fill
            sizes="(max-width: 800px) 100vw, 45vw"
            className="hero-photo"
          />
        </div>
        <div className="page-banner-copy">
          <h1>Services</h1>
        </div>
      </header>
      <PageBody>
        {services.ok ? <ServiceList services={services.data} /> : <EmptyContent file="services.md" />}
        <RequestLink />
      </PageBody>
    </>
  );
}
