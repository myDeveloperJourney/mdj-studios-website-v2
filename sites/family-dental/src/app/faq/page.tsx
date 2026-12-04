import type { Metadata } from "next";
import { EmptyContent } from "@/components/EmptyContent";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { readFaq } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  ...socialFor("/faq"),
};

export default function FaqPage() {
  const faq = readFaq();
  return (
    <PageFrame title="FAQ">
      {faq.ok ? (
        <div className="grid gap-4">
          {faq.data.map((entry, index) => (
            <section key={`${entry.question}-${index}`} className="card grid gap-2">
              {entry.question ? <h2 className="text-xl">{entry.question}</h2> : null}
              {entry.answer ? <p>{entry.answer}</p> : null}
            </section>
          ))}
        </div>
      ) : (
        <EmptyContent file="faq.md" />
      )}
      <RequestLink />
    </PageFrame>
  );
}
