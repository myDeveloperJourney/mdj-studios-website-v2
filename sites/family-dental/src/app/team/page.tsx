import type { Metadata } from "next";
import Image from "next/image";
import { EmptyContent } from "@/components/EmptyContent";
import { PageBody } from "@/components/PageFrame";
import { RequestLink } from "@/components/RequestLink";
import { TeamMark } from "@/components/TeamMark";
import { illustrationSrc, readTeam } from "@/lib/content";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team",
  ...socialFor("/team"),
};

export default function TeamPage() {
  const team = readTeam();
  return (
    <>
      <header className="page-banner">
        <div className="page-banner-media">
          <Image
            src="/images/treatment-room.jpg"
            alt="A bright treatment room with a dental chair and a window. This photo is not a staff portrait."
            fill
            sizes="(max-width: 800px) 100vw, 45vw"
            className="hero-photo"
          />
        </div>
        <div className="page-banner-copy">
          <h1>Team</h1>
          <p>Drawings stand in for portraits. No photograph on this page is a staff member.</p>
        </div>
      </header>
      <PageBody>
        {team.ok ? (
          <ul className="team-grid">
            {team.data.map((member, index) => {
              const avatar = illustrationSrc(member.avatar);
              return (
                <li key={`${member.name}-${index}`} className="team-card">
                  {avatar ? (
                    <Image src={avatar} alt="" width={72} height={72} />
                  ) : (
                    <TeamMark index={index} />
                  )}
                  {member.name ? <h2 className="text-xl">{member.name}</h2> : null}
                  {member.role ? <p className="role-label">{member.role}</p> : null}
                  {member.shortBio ? <p>{member.shortBio}</p> : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyContent file="team.md" />
        )}
        <RequestLink />
      </PageBody>
    </>
  );
}
