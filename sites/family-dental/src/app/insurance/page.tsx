import type { Metadata } from "next";
import { EmptyContent } from "@/components/EmptyContent";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { siteChrome } from "@/lib/chrome";
import { readInsurance } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insurance",
  ...socialFor("/insurance"),
};

export default function InsurancePage() {
  const plans = readInsurance();
  return (
    <PageFrame title="Insurance">
      {plans.ok ? (
        <div className="grid gap-4">
          <ul className="m-0 grid list-none gap-3 p-0">
            {plans.data.map((plan, index) => (
              <li key={`${plan.planName}-${index}`} className="card">
                {plan.planName ? <h2 className="text-xl">{plan.planName}</h2> : null}
                {plan.notes ? <p>{plan.notes}</p> : null}
              </li>
            ))}
          </ul>
          <p>{siteChrome.insuranceNote}</p>
        </div>
      ) : (
        <EmptyContent file="insurance.md" />
      )}
      <RequestLink />
    </PageFrame>
  );
}
