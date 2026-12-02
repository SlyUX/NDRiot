"use client";

import { useState } from "react";
import type { DocumentActionComponent } from "sanity";

/**
 * Studio document action on a Rag issue (production workspace): "Pull in accepted
 * contributors." Posts the issue id to the admin-gated
 * `/api/admin/rag-issue/assemble` route, which adds every accepted submission as
 * a contributor and emails a claim link to those who aren't ND Riot creators yet.
 *
 * Idempotent — re-running only adds (and emails) new acceptances. The cover,
 * editorial, ToC, sections and roles stay hand-curated here; this only pulls in
 * the people. Plain elements (not @sanity/ui); same-origin so the admin cookie
 * rides along.
 */

const wrap: React.CSSProperties = {
  padding: 20,
  display: "flex",
  flexDirection: "column",
  gap: 14,
  maxWidth: 480,
};
const para: React.CSSProperties = { margin: 0, fontSize: 13, lineHeight: 1.5 };
const row: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12 };
const btn: React.CSSProperties = {
  padding: "9px 16px",
  fontSize: 13,
  fontWeight: 600,
  borderRadius: 3,
  border: 0,
  background: "#111",
  color: "#fff",
};

export const AssembleRagContributorsAction: DocumentActionComponent = (props) => {
  const { id } = props;
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  async function run() {
    setSending(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/rag-issue/assemble", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueId: id }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        added?: number;
        emailed?: number;
        total?: number;
        message?: string;
        error?: string;
      };
      setResult(
        res.ok && data.ok
          ? {
              ok: true,
              msg:
                data.message ??
                `Done — added ${data.added ?? 0} of ${data.total ?? 0} accepted, emailed ${data.emailed ?? 0} claim link(s).`,
            }
          : { ok: false, msg: data.error || `Failed (HTTP ${res.status}).` },
      );
    } catch {
      setResult({
        ok: false,
        msg: "Request failed — are you signed in to ND Riot with your admin Google account?",
      });
    } finally {
      setSending(false);
    }
  }

  return {
    label: "Pull in accepted contributors",
    onHandle: () => {
      setResult(null);
      setOpen(true);
    },
    dialog: open && {
      type: "dialog",
      header: "Pull in accepted contributors",
      onClose: () => setOpen(false),
      content: (
        <div style={wrap}>
          <p style={para}>
            Adds every <strong>accepted</strong> submission for this issue as a
            contributor. Creators are linked; anyone not on ND Riot is added by name
            and emailed a claim link to set up their profile and claim the credit.
          </p>
          <p style={para}>
            Safe to run more than once — it only adds (and emails) new acceptances.
            Cover, editorial, ToC, sections and roles stay yours to curate.
          </p>
          <div style={row}>
            <button type="button" onClick={run} disabled={sending} style={btn}>
              {sending ? "Working…" : "Pull them in"}
            </button>
            {result && (
              <span style={{ fontSize: 13, color: result.ok ? "#1a7f37" : "#c0392b" }}>
                {result.msg}
              </span>
            )}
          </div>
        </div>
      ),
    },
  };
};
