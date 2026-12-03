import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { unstable_noStore as noStore } from "next/cache";

export type EmptyReason = "missing" | "empty";

export type ContentResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: EmptyReason; file: string };

export type HomeHighlight = {
  title: string;
  text: string;
};

export type HomeContent = {
  headline: string;
  intro: string;
  hoursAtAGlance: string;
  primaryCta: string;
  highlights: HomeHighlight[];
};

export type HoursDay = {
  day: string;
  open: string;
  close: string;
};

export type HoursContent = {
  days: HoursDay[];
  holidayNotes: string;
};

export type LocationContent = {
  name: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  phone: string;
  email: string;
  parkingOrTransit: string;
  mapNote: string;
};

export type ServiceItem = {
  name: string;
  shortDescription: string;
};

export type InsurancePlan = {
  planName: string;
  notes: string;
};

export type NewPatientsContent = {
  steps: string[];
  whatToBring: string[];
  notes: string;
};

export type PolicyItem = {
  policyName: string;
  policyText: string;
};

export type TeamMember = {
  name: string;
  role: string;
  shortBio: string;
  avatar: string;
};

export type FaqEntry = {
  question: string;
  answer: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content");

function asString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value).trim();
  return "";
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(asString).filter((item) => item.length > 0);
}

function asRecordList(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is Record<string, unknown> =>
      Boolean(item) && typeof item === "object" && !Array.isArray(item),
  );
}

function loadData(file: string): ContentResult<Record<string, unknown>> {
  noStore();
  const full = path.join(CONTENT_DIR, file);
  let raw = "";
  try {
    if (!fs.existsSync(full)) return { ok: false, reason: "missing", file };
    raw = fs.readFileSync(full, "utf8");
  } catch {
    return { ok: false, reason: "missing", file };
  }
  if (!raw.trim()) return { ok: false, reason: "empty", file };
  try {
    const parsed = matter(raw);
    const data = parsed.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { ok: false, reason: "empty", file };
    }
    return { ok: true, data: data as Record<string, unknown> };
  } catch {
    return { ok: false, reason: "empty", file };
  }
}

export function readHome(): ContentResult<HomeContent> {
  const loaded = loadData("home.md");
  if (!loaded.ok) return loaded;
  const highlights = asRecordList(loaded.data.highlights)
    .map((row) => ({
      title: asString(row.title),
      text: asString(row.text),
    }))
    .filter((row) => row.title || row.text);
  const data: HomeContent = {
    headline: asString(loaded.data.headline),
    intro: asString(loaded.data.intro),
    hoursAtAGlance: asString(loaded.data.hours_at_a_glance),
    primaryCta: asString(loaded.data.primary_cta),
    highlights,
  };
  if (!data.headline && !data.intro && !data.hoursAtAGlance && !data.primaryCta && highlights.length === 0) {
    return { ok: false, reason: "empty", file: "home.md" };
  }
  return { ok: true, data };
}

export function readHours(): ContentResult<HoursContent> {
  const loaded = loadData("hours.md");
  if (!loaded.ok) return loaded;
  const days = asRecordList(loaded.data.days)
    .map((row) => ({
      day: asString(row.day),
      open: asString(row.open),
      close: asString(row.close),
    }))
    .filter((row) => row.day || row.open || row.close);
  const holidayNotes = asString(loaded.data.holiday_notes);
  if (days.length === 0 && !holidayNotes) {
    return { ok: false, reason: "empty", file: "hours.md" };
  }
  return { ok: true, data: { days, holidayNotes } };
}

export function readLocation(): ContentResult<LocationContent> {
  const loaded = loadData("location.md");
  if (!loaded.ok) return loaded;
  const data: LocationContent = {
    name: asString(loaded.data.name),
    street: asString(loaded.data.street),
    city: asString(loaded.data.city),
    region: asString(loaded.data.region),
    postalCode: asString(loaded.data.postal_code),
    phone: asString(loaded.data.phone),
    email: asString(loaded.data.email),
    parkingOrTransit: asString(loaded.data.parking_or_transit),
    mapNote: asString(loaded.data.map_note),
  };
  const any = Object.values(data).some((value) => value.length > 0);
  if (!any) return { ok: false, reason: "empty", file: "location.md" };
  return { ok: true, data };
}

export function readServices(): ContentResult<ServiceItem[]> {
  const loaded = loadData("services.md");
  if (!loaded.ok) return loaded;
  const services = asRecordList(loaded.data.services)
    .map((row) => ({
      name: asString(row.name),
      shortDescription: asString(row.short_description),
    }))
    .filter((row) => row.name || row.shortDescription);
  if (services.length === 0) return { ok: false, reason: "empty", file: "services.md" };
  return { ok: true, data: services };
}

export function readInsurance(): ContentResult<InsurancePlan[]> {
  const loaded = loadData("insurance.md");
  if (!loaded.ok) return loaded;
  const plans = asRecordList(loaded.data.plans)
    .map((row) => ({
      planName: asString(row.plan_name),
      notes: asString(row.notes),
    }))
    .filter((row) => row.planName || row.notes);
  if (plans.length === 0) return { ok: false, reason: "empty", file: "insurance.md" };
  return { ok: true, data: plans };
}

export function readNewPatients(): ContentResult<NewPatientsContent> {
  const loaded = loadData("new-patients.md");
  if (!loaded.ok) return loaded;
  const data: NewPatientsContent = {
    steps: asStringList(loaded.data.steps),
    whatToBring: asStringList(loaded.data.what_to_bring),
    notes: asString(loaded.data.notes),
  };
  if (data.steps.length === 0 && data.whatToBring.length === 0 && !data.notes) {
    return { ok: false, reason: "empty", file: "new-patients.md" };
  }
  return { ok: true, data };
}

export function readPolicies(): ContentResult<PolicyItem[]> {
  const loaded = loadData("policies.md");
  if (!loaded.ok) return loaded;
  const policies = asRecordList(loaded.data.policies)
    .map((row) => ({
      policyName: asString(row.policy_name),
      policyText: asString(row.policy_text),
    }))
    .filter((row) => row.policyName || row.policyText);
  if (policies.length === 0) return { ok: false, reason: "empty", file: "policies.md" };
  return { ok: true, data: policies };
}

export function readTeam(): ContentResult<TeamMember[]> {
  const loaded = loadData("team.md");
  if (!loaded.ok) return loaded;
  const members = asRecordList(loaded.data.members)
    .map((row) => ({
      name: asString(row.name),
      role: asString(row.role),
      shortBio: asString(row.short_bio),
      avatar: asString(row.avatar),
    }))
    .filter((row) => row.name || row.role || row.shortBio);
  if (members.length === 0) return { ok: false, reason: "empty", file: "team.md" };
  return { ok: true, data: members };
}

export function readFaq(): ContentResult<FaqEntry[]> {
  const loaded = loadData("faq.md");
  if (!loaded.ok) return loaded;
  const entries = asRecordList(loaded.data.entries)
    .map((row) => ({
      question: asString(row.question),
      answer: asString(row.answer),
    }))
    .filter((row) => row.question || row.answer);
  if (entries.length === 0) return { ok: false, reason: "empty", file: "faq.md" };
  return { ok: true, data: entries };
}

/** Local illustration only. External photos and other files are ignored. */
export function illustrationSrc(avatar: string): string | null {
  if (/^\/illustrations\/[a-z0-9-]+\.svg$/.test(avatar)) return avatar;
  return null;
}
