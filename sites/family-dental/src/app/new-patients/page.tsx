import type { Metadata } from "next";
import { EmptyContent } from "@/components/EmptyContent";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { readNewPatients } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New patients",
  ...socialFor("/new-patients"),
};

export default function NewPatientsPage() {
  const content = readNewPatients();
  return (
    <PageFrame title="New patients">
      {content.ok ? (
        <div className="grid gap-6">
          {content.data.steps.length > 0 ? (
            <section className="grid gap-3">
              <h2>What to expect</h2>
              <ol className="step-list">
                {content.data.steps.map((step, index) => (
                  <li key={`${step}-${index}`}>{step}</li>
                ))}
              </ol>
            </section>
          ) : null}
          {content.data.whatToBring.length > 0 ? (
            <section className="grid gap-3">
              <h2>What to bring</h2>
              <ul className="bring-list">
                {content.data.whatToBring.map((item, index) => (
                  <li key={`${item}-${index}`}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {content.data.notes ? (
            <section className="grid gap-3">
              <h2>Notes</h2>
              <p>{content.data.notes}</p>
            </section>
          ) : null}
        </div>
      ) : (
        <EmptyContent file="new-patients.md" />
      )}
      <RequestLink />
    </PageFrame>
  );
}
