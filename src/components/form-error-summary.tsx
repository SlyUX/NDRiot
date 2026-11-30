"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { FormErrorsSettings } from "@/lib/site-settings";

/**
 * Shared "fix these before you submit" summary for every intake form.
 *
 * The problem it solves: these forms are long and validate server-side, so a
 * missing required field came back as a one-line red note that was usually
 * scrolled off-screen — the form looked like it had done nothing ("stalled"),
 * and a round-trip also cleared any picked image. This surfaces every failed
 * field as one list pinned by the submit button, scrolls to it, and takes focus.
 *
 * Two sources feed one list:
 *  - a CLIENT pre-submit check of the required fields, so an empty field is
 *    caught before the round-trip (and before an image upload) — your "before
 *    submitting";
 *  - the SERVER's returned `fieldErrors` (specific messages: bad feed URL, a
 *    taken slug), shown the same way after a submit the client let through.
 *
 * The client check only flags fields the server also treats as mandatory — it
 * must never block a submit the server would accept.
 *
 * On error the reader is left where they are — the summary sits right above the
 * submit button they just pressed, taking the button's place in view — while
 * keyboard/screen-reader focus moves to it silently. On success the form is replaced by a short confirmation, which
 * scrolls to the top of the viewport (just under the sticky header) so it's the
 * first thing seen — attach the returned `successRef` to that confirmation.
 */

/** One field the summary can speak for. */
export interface FormErrorField {
  /** The control's `name` — used to read its value and to focus it from the
   *  jump link. Also the server's `fieldErrors` key, unless `serverKey` differs. */
  name: string;
  /** Short, reader-facing label (from Sanity copy) — the link text. */
  label: string;
  /** When true, a blank value is flagged client-side before submit. Set it only
   *  for fields the server rejects as missing. */
  required?: boolean;
  /** The `fieldErrors` key when it isn't the control's `name` (e.g. the Rag
   *  issue select is named `issueId` but the server reports it under `issue`). */
  serverKey?: string;
}

interface SummaryItem {
  /** Control `name` — what the jump link focuses. Unique per field. */
  control: string;
  label: string;
  message: string;
}

/** A field counts as empty when it has no value, or only blank strings, or no
 *  chosen file. Covers text, selects, checkbox/radio groups, and file inputs. */
function fieldIsEmpty(formData: FormData, name: string): boolean {
  const values = formData.getAll(name);
  if (values.length === 0) return true;
  return values.every((value) =>
    typeof value === "string"
      ? value.trim() === ""
      : !(value instanceof File && value.size > 0),
  );
}

export function useFormErrors({
  copy,
  fields,
  serverErrors,
  serverMessage,
  success,
}: {
  copy: FormErrorsSettings;
  fields: FormErrorField[];
  /** `state.fieldErrors` from the form's action state. */
  serverErrors?: Partial<Record<string, string>>;
  /** A non-field, whole-form failure (session expired, rate limited, …). */
  serverMessage?: string;
  /** True once the action has succeeded. The form is then replaced by a short
   *  confirmation; attach `successRef` to it and this scrolls it into view. */
  success?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  // Set when a submit is blocked client-side; cleared the moment a submit is
  // allowed through, so stale client errors never mask the server's reply.
  const [clientItems, setClientItems] = useState<SummaryItem[] | null>(null);

  // Server errors, mapped to fields and ordered to match the fields' visual
  // order. A field's error key is its `serverKey` when set, else its `name`.
  const keyOf = (f: FormErrorField) => f.serverKey ?? f.name;
  // Ordered by control name, so both client and server items sort visually.
  const order = new Map(fields.map((f, i) => [f.name, i]));
  const serverItems: SummaryItem[] = serverErrors
    ? Object.entries(serverErrors)
        .filter((entry): entry is [string, string] => Boolean(entry[1]))
        .map(([key, message]) => {
          const field = fields.find((f) => keyOf(f) === key);
          return {
            control: field?.name ?? key,
            label: field?.label ?? key,
            message,
          };
        })
        .sort(
          (a, b) =>
            (order.get(a.control) ?? order.size + 1) -
            (order.get(b.control) ?? order.size + 1),
        )
    : [];

  const items = clientItems ?? serverItems;
  const message = clientItems ? undefined : serverMessage;
  const hasContent = items.length > 0 || Boolean(message);
  // A string that changes only when the shown content changes — the scroll/focus
  // key, so an unrelated re-render never yanks the page around.
  const scrollKey = hasContent
    ? `${message ?? ""}::${items.map((i) => i.control).join("|")}`
    : "";

  const reducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Keep the reader's position on error: the summary renders right above the
  // submit button, taking its place in view, so it's already on screen. Move
  // focus to it (role="alert" announces regardless) with preventScroll, so
  // there is no visual jump.
  useEffect(() => {
    if (!scrollKey) return;
    headingRef.current?.focus({ preventScroll: true });
  }, [scrollKey]);

  // On success the confirmation renders where the form began, above the fold
  // the reader left at the bottom of a long form. Bring it to the top of the
  // viewport (its scroll-margin keeps it clear of the sticky header) so it's the
  // first thing seen. scrollIntoView also finds the right scroll container when
  // the form is inside one (e.g. the composer sheet), which window can't.
  useEffect(() => {
    if (!success) return;
    const behavior = reducedMotion() ? "auto" : "smooth";
    if (successRef.current) {
      successRef.current.scrollIntoView({ behavior, block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
  }, [success]);

  const onSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      const formData = new FormData(event.currentTarget);
      const found = fields
        .filter((f) => f.required && fieldIsEmpty(formData, f.name))
        .map((f) => ({
          control: f.name,
          label: f.label,
          message: copy.requiredLabel,
        }));
      if (found.length > 0) {
        // Stop the server action (and any image upload) — fix it here first.
        event.preventDefault();
        setClientItems(found);
      } else {
        setClientItems(null);
      }
    },
    [fields, copy.requiredLabel],
  );

  /** Jump to and focus a field from its summary link. */
  const focusField = useCallback((name: string) => {
    const el = formRef.current?.elements.namedItem(name);
    const target =
      el instanceof RadioNodeList
        ? (el[0] as HTMLElement | undefined)
        : (el as HTMLElement | null);
    if (!target) return;
    target.scrollIntoView?.({
      behavior: reducedMotion() ? "auto" : "smooth",
      block: "center",
    });
    target.focus?.({ preventScroll: true });
  }, []);

  const summary = hasContent ? (
    <div
      ref={summaryRef}
      role="alert"
      aria-live="assertive"
      className="border-destructive space-y-2 border p-4"
    >
      <p
        ref={headingRef}
        tabIndex={-1}
        className="text-destructive text-sm font-black tracking-wide uppercase focus:outline-none"
      >
        {copy.summaryHeading}
      </p>
      {message && <p className="text-destructive text-sm">{message}</p>}
      {items.length > 0 && (
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.control}>
              <button
                type="button"
                onClick={() => focusField(item.control)}
                className="focus-visible:ring-ring text-left text-sm underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:outline-none"
              >
                <span className="text-destructive font-semibold">{item.label}</span>
                <span className="text-muted-foreground"> — {item.message}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  ) : null;

  return { formRef, onSubmit, summary, successRef };
}
