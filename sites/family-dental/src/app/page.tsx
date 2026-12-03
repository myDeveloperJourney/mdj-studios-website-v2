import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyContent } from "@/components/EmptyContent";
import { HoursTable, ServiceList } from "@/components/Facts";
import { RequestLink } from "@/components/RequestLink";
import { TeamMark } from "@/components/TeamMark";
import { readHome, readHours, readServices, readTeam } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home",
};

const visitNotes = [
  {
    title: "A calm visit",
    text: "The pages use plain language, so you can read before you decide.",
  },
  {
    title: "For families",
    text: "Grownups and children can use the same site.",
  },
  {
    title: "A request, not a booking",
    text: "You can share a preferred time. The office confirms later. Nothing is booked from this form.",
  },
];

export default function HomePage() {
  const home = readHome();
  const hours = readHours();
  const services = readServices();
  const team = readTeam();
  const glanceIsFile = home.ok && (home.data.hoursAtAGlance === "hours.md" || home.data.hoursAtAGlance === "");

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <Image
            src="/images/family-orchard.jpg"
            alt="A parent and two children running through a grassy orchard."
            fill
            priority
            sizes="(max-width: 800px) 100vw, 50vw"
            className="hero-photo"
          />
        </div>
        <div className="hero-copy">
          {home.ok && home.data.headline ? <h1>{home.data.headline}</h1> : <h1>Home</h1>}
          {!home.ok ? <EmptyContent file="home.md" /> : null}
          {home.ok && home.data.intro ? <p className="lede">{home.data.intro}</p> : null}
          <div className="action-row">
            {home.ok && home.data.primaryCta ? (
              <Link className="btn" href="/contact" prefetch={false}>
                {home.data.primaryCta}
              </Link>
            ) : (
              <RequestLink />
            )}
            <Link href="/new-patients" prefetch={false}>
              New patients
            </Link>
          </div>
        </div>
      </section>

      <section className="shell feature-row" aria-label="About this visit">
        {visitNotes.map((note) => (
          <article key={note.title} className="feature-card">
            <h2>{note.title}</h2>
            <p>{note.text}</p>
          </article>
        ))}
      </section>

      <section className="shell section" aria-labelledby="services-heading">
        <div className="section-head">
          <h2 id="services-heading">Services</h2>
        </div>
        {services.ok ? <ServiceList services={services.data} nameTag="h3" /> : <EmptyContent file="services.md" />}
      </section>

      <section className="band">
        <div className="shell section split">
          <div>
            <h2 id="hours-glance-heading">Hours at a glance</h2>
            {home.ok && !glanceIsFile ? <p>{home.data.hoursAtAGlance}</p> : null}
            {(!home.ok || glanceIsFile) && hours.ok ? <HoursTable hours={hours.data} /> : null}
            {(!home.ok || glanceIsFile) && !hours.ok ? <EmptyContent file="hours.md" /> : null}
            <p className="action-row">
              <Link href="/hours" prefetch={false}>
                Hours and location
              </Link>
            </p>
          </div>
          <div className="frame-media">
            <Image
              src="/images/colorful-room.jpg"
              alt="A bright treatment room with a green chair and soft daylight."
              fill
              sizes="(max-width: 800px) 100vw, 40vw"
              className="hero-photo"
            />
          </div>
        </div>
      </section>

      <section className="shell section" aria-labelledby="team-heading">
        <div className="section-head">
          <h2 id="team-heading">The team</h2>
          <p>Names and short notes come from the office file. The pictures here are drawings, not photographs.</p>
        </div>
        {team.ok ? (
          <ul className="team-grid">
            {team.data.map((member, index) => (
              <li key={`${member.name}-${index}`} className="team-card">
                <TeamMark index={index} />
                {member.name ? <h3>{member.name}</h3> : null}
                {member.role ? <p className="font-bold">{member.role}</p> : null}
                {member.shortBio ? <p>{member.shortBio}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyContent file="team.md" />
        )}
        <p className="action-row">
          <Link href="/team" prefetch={false}>
            Team
          </Link>
        </p>
      </section>

      <section className="band-dark">
        <div className="shell section split">
          <div className="frame-media">
            <Image
              src="/images/visit-chair.jpg"
              alt="A person smiling while seated in a dental chair."
              fill
              sizes="(max-width: 800px) 100vw, 40vw"
              className="hero-photo"
            />
          </div>
          <div>
            <h2>Ready to ask for a visit?</h2>
            <p>Send a request only. It is not a confirmed appointment.</p>
            <div className="action-row">
              <Link className="btn btn-light" href="/contact" prefetch={false}>
                Request an appointment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
