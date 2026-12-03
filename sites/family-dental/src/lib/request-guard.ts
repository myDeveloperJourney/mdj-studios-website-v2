export type RequestFields = {
  name: string;
  email: string;
  phone: string;
  patientStatus: string;
  preferredTime: string;
  reason: string;
  insurancePlan: string;
  comment: string;
};

export type BlockKind = "ok" | "refused" | "health";

const REFUSED_PATTERNS: RegExp[] = [
  /\b\d{3}-\d{2}-\d{4}\b/,
  /\b(?:ssn|social security)\b/i,
  /\bmedical history\b/i,
  /\bhealth history\b/i,
  /\bmedication list\b/i,
  /\blist of medications\b/i,
  /\bmedications:/i,
  /\b(?:id photo|photo upload|insurance card|payment card)\b/i,
];

const HEALTH_TERMS = [
  "ibuprofen",
  "acetaminophen",
  "paracetamol",
  "tylenol",
  "advil",
  "motrin",
  "aspirin",
  "naproxen",
  "aleve",
  "amoxicillin",
  "penicillin",
  "amoxil",
  "clindamycin",
  "azithromycin",
  "doxycycline",
  "cephalexin",
  "keflex",
  "lisinopril",
  "metformin",
  "atorvastatin",
  "lipitor",
  "omeprazole",
  "prilosec",
  "levothyroxine",
  "amlodipine",
  "metoprolol",
  "losartan",
  "gabapentin",
  "hydrocodone",
  "oxycodone",
  "tramadol",
  "codeine",
  "prednisone",
  "albuterol",
  "sertraline",
  "zoloft",
  "prozac",
  "insulin",
  "warfarin",
  "toothache",
  "tooth ache",
  "painful",
  "pain",
  "aching",
  "ache",
  "hurts",
  "hurting",
  "hurt",
  "bleeding gums",
  "bleeding",
  "swollen",
  "swelling",
  "infection",
  "infected",
  "fever",
  "abscess",
  "cavities",
  "cavity",
  "symptoms",
  "symptom",
  "medications",
  "medication",
  "medicines",
  "medicine",
  "allergies",
  "allergy",
  "allergic",
  "pregnancy",
  "pregnant",
  "diabetic",
  "diabetes",
  "cancer",
  "diagnosed",
  "diagnosis",
  "disease",
  "prescription",
  "dosage",
  "milligram",
  "blood pressure",
  "hypertension",
  "numbness",
  "numb",
  "cracked tooth",
  "broken tooth",
  "chipped",
  "gum disease",
  "sore gums",
  "wisdom tooth",
  "root canal",
  "gums",
  "gum",
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function hasCardNumber(value: string): boolean {
  const runs = value.match(/\d[\d -]{11,}\d/g) ?? [];
  return runs.some((run) => {
    const digits = run.replace(/\D/g, "");
    return digits.length >= 13 && digits.length <= 19;
  });
}

export function hasRefusedData(value: string): boolean {
  if (!value) return false;
  if (hasCardNumber(value)) return true;
  return REFUSED_PATTERNS.some((pattern) => pattern.test(value));
}

export function hasHealthDetails(value: string): boolean {
  if (!value) return false;
  return HEALTH_TERMS.some((term) => {
    const pattern = new RegExp(`(?:^|[^a-z])${escapeRegExp(term)}(?=[^a-z]|$)`, "i");
    return pattern.test(value);
  });
}

export function formDataHasFile(data: FormData): boolean {
  for (const value of data.values()) {
    if (
      typeof value !== "string" &&
      value &&
      typeof value === "object" &&
      "size" in value &&
      Number((value as { size: number }).size) > 0
    ) {
      return true;
    }
  }
  return false;
}

export function inspectRequest(fields: RequestFields, hasFile: boolean): BlockKind {
  const values = Object.values(fields);
  if (hasFile || values.some((value) => hasRefusedData(value))) return "refused";
  if (values.some((value) => hasHealthDetails(value))) return "health";
  return "ok";
}

export type FieldErrors = Partial<
  Record<"name" | "contact" | "email" | "phone" | "patientStatus" | "preferredTime" | "reason", string>
>;

function emailLooksOk(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function phoneLooksOk(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function validateFields(fields: RequestFields): FieldErrors {
  const errors: FieldErrors = {};
  if (!fields.name) errors.name = "Enter a name.";
  if (!fields.email && !fields.phone) {
    errors.contact = "Enter an email, a phone number, or both.";
  } else {
    if (fields.email && !emailLooksOk(fields.email)) errors.email = "Enter an email address.";
    if (fields.phone && !phoneLooksOk(fields.phone)) errors.phone = "Enter a phone number.";
  }
  if (fields.patientStatus !== "new" && fields.patientStatus !== "existing") {
    errors.patientStatus = "Select new or existing patient.";
  }
  if (!fields.preferredTime) errors.preferredTime = "Enter preferred days or times.";
  if (!fields.reason) errors.reason = "Select a reason for visit.";
  return errors;
}
