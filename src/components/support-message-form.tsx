"use client";

import { useState, useTransition } from "react";

import { sendSupportEmail } from "@/app/actions/support";
import { Spinner } from "@/components/ui/spinner";

/**
 * Admin support-email composer: send a plain email to any account's address
 * about a technical issue. Admin-only (the /admin layout and the action both
 * gate on isAdminEmail). Replies route to the team, not a personal address.
 */
export function SupportMessageForm() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const inputClass =
    "focus-visible:ring-ring w-full border border-white/20 bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:outline-none";
  const labelClass =
    "text-muted-foreground block text-xs font-bold tracking-widest uppercase";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSent(false);
    startTransition(async () => {
      const result = await sendSupportEmail({ to, subject, body });
      if (result.ok) {
        setSubject("");
        setBody("");
        setSent(true);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-6 flex max-w-prose flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="support-to" className={labelClass}>
          To (email)
        </label>
        <input
          id="support-to"
          type="email"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            setSent(false);
          }}
          placeholder="person@email.com"
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="support-subject" className={labelClass}>
          Subject
        </label>
        <input
          id="support-subject"
          type="text"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            setSent(false);
          }}
          placeholder="About your ND Riot account"
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="support-body" className={labelClass}>
          Message
        </label>
        <textarea
          id="support-body"
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setSent(false);
          }}
          rows={8}
          placeholder="Write the message. A team signature is added automatically; replies come back to the team inbox."
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending || !to.trim() || !subject.trim() || !body.trim()}
          className="bg-primary text-primary-foreground border-primary focus-visible:ring-ring inline-flex items-center gap-1.5 border px-4 py-2 text-xs font-bold tracking-widest uppercase transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50"
        >
          {pending && <Spinner className="size-3.5" />}
          {sent ? "Sent" : "Send"}
        </button>
        {sent && (
          <p className="text-muted-foreground text-xs" role="status">
            Email sent.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-destructive text-xs">
          {error}
        </p>
      )}
    </form>
  );
}
