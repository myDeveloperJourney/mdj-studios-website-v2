"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { siteChrome } from "@/lib/chrome";
import {
  formDataHasFile,
  inspectRequest,
  validateFields,
  type FieldErrors,
  type RequestFields,
} from "@/lib/request-guard";

// Reason choices are the R6 field list, not the office service catalog.
const REASONS = [
  { value: "cleaning", label: "Cleaning" },
  { value: "checkup", label: "Checkup" },
  { value: "new patient", label: "New patient" },
  { value: "other", label: "Other" },
] as const;

type Result = "thank-you" | "rejected-health" | "rejected-refused" | "invalid" | null;

function readFields(data: FormData): RequestFields {
  const text = (key: string) => {
    const value = data.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  return {
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    patientStatus: text("patientStatus"),
    preferredTime: text("preferredTime"),
    reason: text("reason"),
    insurancePlan: text("insurancePlan"),
    comment: text("comment"),
  };
}

function describedBy(...ids: Array<string | undefined>): string | undefined {
  const value = ids.filter((id): id is string => Boolean(id)).join(" ");
  return value || undefined;
}

export function AppointmentForm() {
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<Result>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const healthRef = useRef<HTMLDivElement>(null);
  const refusedRef = useRef<HTMLDivElement>(null);
  const invalidRef = useRef<HTMLParagraphElement>(null);
  const formPrefix = useId();

  useEffect(() => {
    if (result === "thank-you") {
      thanksRef.current?.focus();
      return;
    }
    if (result === "rejected-health") {
      healthRef.current?.focus();
      return;
    }
    if (result === "rejected-refused") {
      refusedRef.current?.focus();
      return;
    }
    if (result === "invalid") {
      const firstId =
        (errors.name && "name") ||
        ((errors.contact || errors.email) && "email") ||
        (errors.phone && "phone") ||
        (errors.patientStatus && "patient-new") ||
        (errors.preferredTime && "preferred-time") ||
        (errors.reason && "reason") ||
        "";
      if (firstId) document.getElementById(firstId)?.focus();
      else invalidRef.current?.focus();
    }
  }, [result, errors]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fields = readFields(data);
    const blocked = inspectRequest(fields, formDataHasFile(data));
    if (blocked === "refused") {
      setErrors({});
      setResult("rejected-refused");
      return;
    }
    if (blocked === "health") {
      setErrors({});
      setResult("rejected-health");
      return;
    }
    const next = validateFields(fields);
    setErrors(next);
    setResult(Object.keys(next).length > 0 ? "invalid" : "thank-you");
  }

  if (result === "thank-you") {
    return (
      <div
        id="request-result"
        ref={thanksRef}
        tabIndex={-1}
        role="status"
        data-request-state="thank-you"
        className="thanks grid gap-3"
      >
        <h2>Request received</h2>
        <p>{siteChrome.thankYouLead}</p>
        <p>{siteChrome.banner}</p>
      </div>
    );
  }

  const contactErrorId = errors.contact ? `${formPrefix}-contact-error` : undefined;
  const emailErrorId = errors.email ? `${formPrefix}-email-error` : undefined;
  const phoneErrorId = errors.phone ? `${formPrefix}-phone-error` : undefined;

  return (
    <form id="appointment-form" noValidate autoComplete="off" onSubmit={onSubmit} className="grid gap-5">
      <div
        ref={healthRef}
        tabIndex={-1}
        role="alert"
        data-request-state="rejected-health"
        className="notice"
        hidden={result !== "rejected-health"}
      >
        <p>{siteChrome.healthWarning}</p>
      </div>
      <div
        ref={refusedRef}
        tabIndex={-1}
        role="alert"
        data-request-state="rejected-refused"
        className="notice"
        hidden={result !== "rejected-refused"}
      >
        <p>{siteChrome.refusedWarning}</p>
      </div>
      <p
        ref={invalidRef}
        tabIndex={-1}
        role="alert"
        data-request-state="invalid"
        className="notice"
        hidden={result !== "invalid"}
      >
        {siteChrome.invalidSummary}
      </p>

      <p>{siteChrome.formIntro}</p>

      <div className="field">
        <label htmlFor="name">Name (required)</label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="off"
          maxLength={120}
          aria-required="true"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name ? (
          <p id="name-error" className="field-error">
            {errors.name}
          </p>
        ) : null}
      </div>

      <fieldset className="grid gap-4" aria-describedby={contactErrorId}>
        <legend className="font-bold">Contact (required). Email, phone, or both.</legend>
        {errors.contact ? (
          <p id={contactErrorId} className="field-error">
            {errors.contact}
          </p>
        ) : null}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="off"
            maxLength={120}
            inputMode="email"
            aria-invalid={errors.email || errors.contact ? true : undefined}
            aria-describedby={describedBy(contactErrorId, emailErrorId)}
          />
          {errors.email ? (
            <p id={emailErrorId} className="field-error">
              {errors.email}
            </p>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="off"
            maxLength={40}
            inputMode="tel"
            aria-invalid={errors.phone || errors.contact ? true : undefined}
            aria-describedby={describedBy(contactErrorId, phoneErrorId)}
          />
          {errors.phone ? (
            <p id={phoneErrorId} className="field-error">
              {errors.phone}
            </p>
          ) : null}
        </div>
      </fieldset>

      <fieldset
        className="grid gap-2"
        aria-invalid={errors.patientStatus ? true : undefined}
        aria-describedby={errors.patientStatus ? "patient-error" : undefined}
      >
        <legend className="font-bold">New or existing patient (required)</legend>
        <div className="field-row">
          <input id="patient-new" name="patientStatus" type="radio" value="new" />
          <label htmlFor="patient-new">New patient</label>
        </div>
        <div className="field-row">
          <input id="patient-existing" name="patientStatus" type="radio" value="existing" />
          <label htmlFor="patient-existing">Existing patient</label>
        </div>
        {errors.patientStatus ? (
          <p id="patient-error" className="field-error">
            {errors.patientStatus}
          </p>
        ) : null}
      </fieldset>

      <div className="field">
        <label htmlFor="preferred-time">Preferred days or times (required)</label>
        <input
          id="preferred-time"
          name="preferredTime"
          type="text"
          autoComplete="off"
          maxLength={160}
          aria-required="true"
          aria-invalid={errors.preferredTime ? true : undefined}
          aria-describedby={errors.preferredTime ? "preferred-error" : undefined}
        />
        {errors.preferredTime ? (
          <p id="preferred-error" className="field-error">
            {errors.preferredTime}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="reason">Reason for visit (required)</label>
        <select
          id="reason"
          name="reason"
          defaultValue=""
          aria-required="true"
          aria-invalid={errors.reason ? true : undefined}
          aria-describedby={errors.reason ? "reason-error" : undefined}
        >
          <option value="">Select a reason</option>
          {REASONS.map((reason) => (
            <option key={reason.value} value={reason.value}>
              {reason.label}
            </option>
          ))}
        </select>
        {errors.reason ? (
          <p id="reason-error" className="field-error">
            {errors.reason}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="insurance-plan">Insurance plan name, optional. Name only.</label>
        <input id="insurance-plan" name="insurancePlan" type="text" autoComplete="off" maxLength={120} />
      </div>

      <div className="field">
        <label htmlFor="comment">Comment, optional. Do not include health details.</label>
        <textarea id="comment" name="comment" autoComplete="off" maxLength={500} />
      </div>

      <p>
        <button id="submit-request" className="btn" type="submit" disabled={!ready}>
          Submit request
        </button>
      </p>
    </form>
  );
}
