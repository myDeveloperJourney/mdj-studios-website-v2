import type { HoursContent, LocationContent, ServiceItem } from "@/lib/content";

export function HoursTable({ hours }: { hours: HoursContent }) {
  return (
    <div className="grid gap-3">
      {hours.days.length > 0 ? (
        <table className="hours-table">
          <caption className="sr-only">Office hours</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Open</th>
              <th scope="col">Close</th>
            </tr>
          </thead>
          <tbody>
            {hours.days.map((row, index) => (
              <tr key={`${row.day}-${index}`}>
                <td data-label="Day">{row.day}</td>
                <td data-label="Open">{row.open}</td>
                <td data-label="Close">{row.close}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {hours.holidayNotes ? (
        <div>
          <h3 className="mb-1 font-serif text-xl">Holiday notes</h3>
          <p>{hours.holidayNotes}</p>
        </div>
      ) : null}
    </div>
  );
}

function looksLikePhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function LocationDetails({ location }: { location: LocationContent }) {
  return (
    <div className="grid gap-6">
      <dl className="m-0 grid gap-1">
        {location.name ? (
          <>
            <dt className="font-bold">Name</dt>
            <dd className="m-0 mb-3">{location.name}</dd>
          </>
        ) : null}
        {location.street ? (
          <>
            <dt className="font-bold">Street</dt>
            <dd className="m-0 mb-3">{location.street}</dd>
          </>
        ) : null}
        {location.city ? (
          <>
            <dt className="font-bold">City</dt>
            <dd className="m-0 mb-3">{location.city}</dd>
          </>
        ) : null}
        {location.region ? (
          <>
            <dt className="font-bold">Region</dt>
            <dd className="m-0 mb-3">{location.region}</dd>
          </>
        ) : null}
        {location.postalCode ? (
          <>
            <dt className="font-bold">Postal code</dt>
            <dd className="m-0 mb-3">{location.postalCode}</dd>
          </>
        ) : null}
        {location.phone ? (
          <>
            <dt className="font-bold">Phone</dt>
            <dd className="m-0 mb-3">
              {looksLikePhone(location.phone) ? <a href={`tel:${location.phone}`}>{location.phone}</a> : location.phone}
            </dd>
          </>
        ) : null}
        {location.email ? (
          <>
            <dt className="font-bold">Email</dt>
            <dd className="m-0 mb-3">
              {looksLikeEmail(location.email) ? <a href={`mailto:${location.email}`}>{location.email}</a> : location.email}
            </dd>
          </>
        ) : null}
        {location.parkingOrTransit ? (
          <>
            <dt className="font-bold">Parking and transit</dt>
            <dd className="m-0">{location.parkingOrTransit}</dd>
          </>
        ) : null}
      </dl>
      {location.mapNote ? (
        <section aria-labelledby="map-heading">
          <h3 id="map-heading" className="mb-2 font-serif text-xl">
            Map
          </h3>
          <div className="map-frame">
            <p>{location.mapNote}</p>
          </div>
        </section>
      ) : null}
    </div>
  );
}

const serviceIconPaths = [
  "M12 3.2l1.4 4.2L17.8 9l-4.4 1.6L12 14.8 10.6 10.6 6.2 9l4.4-1.6L12 3.2z",
  "M12 3.5l6.2 2.4v5.2c0 3.8-2.6 6.4-6.2 7.8-3.6-1.4-6.2-4-6.2-7.8V5.9L12 3.5z",
  "M6 5.5h12v11H6zM6 9h12M9 4v3M15 4v3",
  "M12 18.5c3.4-3.2 5.2-5.6 5.2-8.2a5.2 5.2 0 10-10.4 0c0 2.6 1.8 5 5.2 8.2z",
];

function ServiceIcon({ index }: { index: number }) {
  return (
    <svg className="service-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={serviceIconPaths[index % serviceIconPaths.length]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function ServiceList({
  services,
  nameTag = "h2",
}: {
  services: ServiceItem[];
  nameTag?: "h2" | "h3";
}) {
  const NameTag = nameTag;
  return (
    <ul className="service-grid">
      {services.map((service, index) => (
        <li key={`${service.name}-${index}`} className="card service-card">
          <ServiceIcon index={index} />
          {service.name ? <NameTag className="service-name">{service.name}</NameTag> : null}
          {service.shortDescription ? <p>{service.shortDescription}</p> : null}
        </li>
      ))}
    </ul>
  );
}
