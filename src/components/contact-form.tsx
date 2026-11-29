"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { submitContact, type FormState } from "@/app/actions/public";

export function ContactForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(submitContact, null);

  if (state?.ok) {
    return (
      <div role="status" className="flex flex-col gap-2 border border-ink p-6">
        <h2 className="display text-2xl">Message sent</h2>
        <p className="text-[#444]">Thanks! We&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="field">
        Name *
        <input name="name" required autoComplete="name" className="input" />
      </label>
      <label className="field">
        Phone *
        <input name="phone" type="tel" required autoComplete="tel" placeholder="024 000 0000" className="input" />
      </label>
      <label className="field">
        Message *
        <textarea name="message" required rows={5} className="input py-2.5" />
      </label>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state?.error && (
        <p role="alert" className="border border-[#9b1c1c] bg-[#fdf2f2] p-3 text-sm text-[#9b1c1c]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-dark min-h-13">
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
