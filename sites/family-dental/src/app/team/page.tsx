import type { Metadata } from "next";
import Image from "next/image";
import { EmptyContent } from "@/components/EmptyContent";
import { PageFrame } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { illustrationSrc, readTeam } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team",
};

export default function TeamPage() {
  const team = readTeam();
  return (
    <PageFrame title="Team">
      {team.ok ? (
        <ul className="m-0 grid list-none gap-3 p-0">
          {team.data.map((member, index) => {
            const avatar = illustrationSrc(member.avatar);
            return (
              <li key={`${member.name}-${index}`} className="card grid gap-2">
                {avatar ? <Image src={avatar} alt="" width={64} height={64} /> : null}
                {member.name ? <h2 className="text-xl">{member.name}</h2> : null}
                {member.role ? <p className="font-bold">{member.role}</p> : null}
                {member.shortBio ? <p>{member.shortBio}</p> : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyContent file="team.md" />
      )}
      <RequestLink />
    </PageFrame>
  );
}
