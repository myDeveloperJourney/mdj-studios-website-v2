import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyContent } from "@/components/EmptyContent";
import { HoursTable, ServiceList, VisitTrust } from "@/components/Facts";
import { RequestLink } from "@/components/RequestLink";
import { TeamMark } from "@/components/TeamMark";
import { readHome, readHours, readLocation, readServices, readTeam } from "@/lib/content";
import { siteChrome } from "@/lib/chrome";
import { socialFor } from "@/lib/social";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const home = readHome();
  const title = home.ok && home.data.headline ? home.data.headline : siteChrome.name;
  return {
    title: {
      absolute: `${title} | ${siteChrome.name}`,
    },
    ...socialFor("/"),
  };
}

export default function HomePage() {
  const home = readHome();
  const hours = readHours();
  const location = readLocation();
  const services = readServices();
  const team = readTeam();
  const glanceIsFile = home.ok && (home.data.hoursAtAGlance === "hours.md" || home.data.hoursAtAGlance === "");

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <Image
            src="/images/visit-chair.jpg"
            alt="A person smiling while seated in a dental chair."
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

      <div className="shell trust-wrap">
        <VisitTrust hours={hours.ok ? hours.data : null} location={location.ok ? location.data : null} />
      </div>

      {home.ok && home.data.highlights.length > 0 ? (
        <section className="shell feature-row" aria-label="About this visit">
          {home.data.highlights.map((note, index) => {
            const body = (
              <>
                {note.title ? <h2>{note.title}</h2> : null}
                {note.text ? <p>{note.text}</p> : null}
              </>
            );
            const key = `${note.title}-${index}`;
            if (note.text?.includes("does not book an appointment")) {
              return (
                <Link key={key} className="feature-card" href="/contact" prefetch={false}>
                  {body}
                </Link>
              );
            }
            return (
              <article key={key} className="feature-card">
                {body}
              </article>
            );
          })}
        </section>
      ) : null}

      <section className="section-band" aria-labelledby="services-heading">
        <div className="shell section">
          <div className="section-head">
            <h2 id="services-heading">Services</h2>
          </div>
          {services.ok ? <ServiceList services={services.data} nameTag="h3" /> : <EmptyContent file="services.md" />}
        </div>
      </section>

      <section className="shell section" aria-labelledby="hours-glance-heading">
        <div className="section-head">
          <h2 id="hours-glance-heading">Hours at a glance</h2>
        </div>
        <div className="split">
          <div>
            {home.ok && !glanceIsFile ? <p>{home.data.hoursAtAGlance}</p> : null}
            {(!home.ok || glanceIsFile) && hours.ok ? <HoursTable hours={hours.data} /> : null}
            {(!home.ok || glanceIsFile) && !hours.ok ? <EmptyContent file="hours.md" /> : null}
            <p className="action-row">
              <Link href="/hours" prefetch={false}>
                Hours and location
              </Link>
            </p>
          </div>
          <div className="place-card">
            <div className="frame-media place-photo">
              <Image
                src="/images/colorful-room.jpg"
                alt="A bright treatment room with a green chair and soft daylight."
                fill
                sizes="(max-width: 800px) 100vw, 40vw"
                className="hero-photo"
              />
            </div>
            <h3>Location</h3>
            {location.ok ? (
              <>
                {location.data.street ? <p>{location.data.street}</p> : null}
                {location.data.city || location.data.region || location.data.postalCode ? (
                  <p>
                    {[location.data.city, [location.data.region, location.data.postalCode].filter(Boolean).join(" ")]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                ) : null}
                {location.data.phone ? <p><a href={`tel:${location.data.phone}`}>{location.data.phone}</a></p> : null}
                {location.data.mapNote ? (
                  <div className="map-frame">
                    <p>{location.data.mapNote}</p>
                  </div>
                ) : null}
              </>
            ) : (
              <EmptyContent file="location.md" />
            )}
          </div>
        </div>
      </section>

      <section className="section-band" aria-labelledby="team-heading">
        <div className="shell section">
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
                  {member.role ? <p className="role-label">{member.role}</p> : null}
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
        </div>
      </section>

      <section className="cta-band">
        <div className="shell section cta-inner">
          <h2>Ready to ask for a visit?</h2>
          <p>Send a request only. It is not a confirmed appointment.</p>
          <div className="action-row">
            <Link className="btn btn-light" href="/contact" prefetch={false}>
              {home.ok && home.data.primaryCta ? home.data.primaryCta : "Send a request"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
