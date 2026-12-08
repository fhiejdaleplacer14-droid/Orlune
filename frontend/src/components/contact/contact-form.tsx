"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

export const CONTACT_TOPICS = [
  { value: "general", label: "General question" },
  { value: "product_suggestion", label: "Suggest a product" },
  { value: "correction", label: "Report a mistake" },
  { value: "partnership", label: "Partnership" },
] as const;

type Field = "name" | "email" | "topic" | "message";
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

const inputClass =
  "mt-2 w-full rounded-md border border-line bg-white px-4 text-sm focus:border-olive focus:outline-none focus-visible:ring-2 focus-visible:ring-olive/30 aria-invalid:border-red-700";

/**
 * Posts straight from the browser to the API, so the per-visitor rate limit sees the
 * visitor, not the web server. Spam protection: a hidden `website` field people never
 * fill, and the time the form was opened (`started_at`).
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const startedAt = useRef(0);
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const api = process.env.NEXT_PUBLIC_API_URL;
    if (!api) {
      setStatus({ kind: "error", message: "The contact form isn’t available right now. Please try again later." });
      return;
    }

    const data = new FormData(form);
    setErrors({});
    setStatus({ kind: "sending" });

    try {
      const response = await fetch(`${api.replace(/\/$/, "")}/contact`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          topic: data.get("topic"),
          message: data.get("message"),
          website: data.get("website") ?? "",
          started_at: startedAt.current,
        }),
      });

      if (response.ok) {
        form.reset();
        setStatus({ kind: "sent" });
        return;
      }
      if (response.status === 422) {
        const body = (await response.json().catch(() => null)) as { errors?: Record<string, string[]> } | null;
        const fieldErrors: Partial<Record<Field, string>> = {};
        for (const field of ["name", "email", "topic", "message"] as const) {
          const message = body?.errors?.[field]?.[0];
          if (message) fieldErrors[field] = message;
        }
        setErrors(fieldErrors);
        setStatus({ kind: "error", message: "Please check the highlighted fields." });
        const first = Object.keys(fieldErrors)[0];
        if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
      }
      setStatus({
        kind: "error",
        message:
          response.status === 429
            ? "You’ve sent several messages recently. Please wait a while before sending another."
            : "Something went wrong on our side. Please try again in a few minutes.",
      });
    } catch {
      setStatus({ kind: "error", message: "We couldn’t reach the server. Check your connection and try again." });
    }
  };

  useEffect(() => {
    if (status.kind === "error" || status.kind === "sent") statusRef.current?.focus();
  }, [status]);

  if (status.kind === "sent") {
    return (
      <div className="rounded-md border border-line bg-white px-6 py-10 text-center">
        <CheckCircle2 aria-hidden className="mx-auto size-7 text-olive" />
        <p ref={statusRef} tabIndex={-1} role="status" className="mt-4 font-serif text-2xl focus:outline-none">
          Thank you, your message is on its way
        </p>
        <p className="mt-2 text-sm text-muted">We read every message and reply to most within a few days.</p>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="mt-6 rounded-full border border-line px-5 py-2.5 text-sm hover:border-charcoal"
        >
          Send another message
        </button>
      </div>
    );
  }

  const describedBy = (field: Field) => (errors[field] ? `${field}-error` : undefined);
  const sending = status.kind === "sending";

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-medium">
            Name
          </label>
          <input id="name" name="name" type="text" required maxLength={100} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={describedBy("name")} className={`${inputClass} h-11`} />
          <FieldError field="name" message={errors.name} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input id="email" name="email" type="email" required maxLength={254} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={describedBy("email")} className={`${inputClass} h-11`} />
          <FieldError field="email" message={errors.email} />
        </div>
      </div>

      <div>
        <label htmlFor="topic" className="text-sm font-medium">
          What is it about?
        </label>
        <select id="topic" name="topic" required defaultValue="general" aria-invalid={Boolean(errors.topic)} aria-describedby={describedBy("topic")} className={`${inputClass} h-11`}>
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </select>
        <FieldError field="topic" message={errors.topic} />
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={7}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy("message") ?? "message-hint"}
          className={`${inputClass} py-3 leading-relaxed`}
        />
        {errors.message ? (
          <FieldError field="message" message={errors.message} />
        ) : (
          <p id="message-hint" className="mt-1.5 text-xs text-muted">
            At least a sentence, please.
          </p>
        )}
      </div>

      {/* Spam trap: hidden from people and screen readers; bots tend to fill every field. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={sending}
          className="h-11 rounded-full bg-charcoal px-7 text-sm text-ivory hover:bg-charcoal/90 disabled:opacity-60"
        >
          {sending ? "Sending…" : "Send message"}
        </button>
        {status.kind === "error" && (
          <p ref={statusRef} tabIndex={-1} role="alert" className="text-sm text-red-800 focus:outline-none">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}

function FieldError({ field, message }: { field: Field; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${field}-error`} className="mt-1.5 text-xs text-red-800">
      {message}
    </p>
  );
}
