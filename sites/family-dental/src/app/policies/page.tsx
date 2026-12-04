import type { Metadata } from "next";
import { EmptyContent } from "@/components/EmptyContent";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { readPolicies } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Policies",
  ...socialFor("/policies"),
};

export default function PoliciesPage() {
  const policies = readPolicies();
  return (
    <PageFrame title="Policies">
      {policies.ok ? (
        <div className="grid gap-4">
          {policies.data.map((policy, index) => (
            <section key={`${policy.policyName}-${index}`} className="card grid gap-2">
              {policy.policyName ? <h2 className="text-xl">{policy.policyName}</h2> : null}
              {policy.policyText ? <p>{policy.policyText}</p> : null}
            </section>
          ))}
        </div>
      ) : (
        <EmptyContent file="policies.md" />
      )}
      <RequestLink />
    </PageFrame>
  );
}
