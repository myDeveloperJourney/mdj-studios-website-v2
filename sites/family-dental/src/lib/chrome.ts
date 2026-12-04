export const chatSlotEnabled = false;

export const siteChrome = {
  name: "Family Dental",
  banner:
    "Fictional demo. Do not enter real health information or personal details.",
  footerFiction:
    "This is a fictional practice for a product demo, not a real dental office.",
  footerCredit: "A demo by MDJ Studios.",
  insuranceNote: "Confirm coverage with the office before a visit.",
  formIntro:
    "This form is a request only. It does not book a visit, and it does not store what you type.",
  thankYouLead:
    "Thank you. This is a request only, not a confirmed appointment. No visit was booked.",
  healthWarning:
    "Remove health details. Do not include medication names, symptoms, or other health information. The request was not accepted. Fictional demo. Do not enter real health information or personal details.",
  refusedWarning:
    "That request was not accepted. Do not include Social Security numbers, payment cards, insurance or ID photos, medication lists, or a medical history. Fictional demo. Do not enter real health information or personal details.",
  invalidSummary: "The request was not accepted. Fix the marked fields.",
} as const;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/new-patients", label: "New patients" },
  { href: "/insurance", label: "Insurance" },
  { href: "/hours", label: "Hours and location" },
  { href: "/team", label: "Team" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
  { href: "/policies", label: "Policies" },
] as const;

export const pages = [
  { path: "/", title: "Home" },
  { path: "/services", title: "Services" },
  { path: "/new-patients", title: "New patients" },
  { path: "/insurance", title: "Insurance" },
  { path: "/hours", title: "Hours and location" },
  { path: "/team", title: "Team" },
  { path: "/contact", title: "Contact and appointment request" },
  { path: "/faq", title: "FAQ" },
  { path: "/policies", title: "Policies" },
] as const;
