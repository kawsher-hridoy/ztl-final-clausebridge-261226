import { useState } from "react";
import {
  type Bid,
  type Row,
  packet,
  parsePacket,
  ids,
  sources,
  sample,
  correct,
  budget,
} from "../domain";
import {
  type Extraction,
  type Proposal,
  type Task,
  model,
  current,
} from "../model";
import { postAPI } from "./state";
const problem = (e: unknown) =>
  e instanceof Error ? e.message : "Unable to complete action.";
export function Packets({
  b,
  accept,
}: {
  b: Bid;
  accept: (raw: string) => void;
}) {
  const [raw, text] = useState(""),
    [preview, show] = useState<ReturnType<typeof parsePacket> | null>(null),
    [error, fail] = useState("");
  const reset = (v: string) => {
    text(v);
    fail("");
    show(null);
  };
  function download() {
    const p = packet(b);
    if (!p.notes.length)
      p.notes.push({
        row: "R01",
        note: "Please recheck the applicant evidence.",
      });
    const json = JSON.stringify(p, null, 2);
    reset(json);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([json], { type: "application/json" }),
    );
    a.download = `${b.id}-r${b.revision}-review.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
  return (
    <details>
      <summary>Asynchronous review packet</summary>
      <p>
        Not authenticated sync. Export a synthetic JSON checklist. The reviewer
        edits only note text offline. No document, role, approval or receipt
        transfers. Imported notes return this bid for changes.
      </p>
      <button onClick={download}>Export review packet</button>
      <label>
        Open edited JSON
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              if (file.size > 48000) throw Error();
              reset(
                new TextDecoder("utf8", { fatal: true }).decode(
                  await file.arrayBuffer(),
                ),
              );
            } catch {
              reset("");
              fail("Use a small UTF-8 review packet.");
            }
          }}
        />
      </label>
      <label>
        Notes JSON
        <textarea
          rows={5}
          value={raw}
          maxLength={12000}
          onChange={(e) => reset(e.target.value)}
        />
      </label>
      <button
        className="light"
        onClick={() => {
          try {
            show(parsePacket(b, raw));
            fail("");
          } catch (e) {
            show(null);
            fail(problem(e));
          }
        }}
      >
        Preview notes
      </button>
      <p role="status" className="bad">
        {error}
      </p>
      {preview && (
        <>
          <h3>
            {preview.caseId} · revision {preview.revision}
          </h3>
          {preview.notes.map((n, i) => (
            <p key={i}>
              {n.row} → proposer · {n.note}
            </p>
          ))}
          <button onClick={() => accept(raw)}>Import notes only</button>
        </>
      )}
    </details>
  );
}
export function synthetic(b: Bid) {
  const index = ids.indexOf(b.id);
  if (index === -1 || sources[index] !== b.source) return null;
  const expected = sample(index),
    lower = !index && b.match === "19999";
  let mask = 0;
  if (!index) {
    if (lower) {
      expected.match = "19999";
      budget(expected);
    }
    [4, 6, 7].forEach((i, j) => {
      if (b.rows[i].status === "Met") {
        correct(expected.rows[i], i);
        mask |= 1 << j;
      }
    });
  }
  if (
    b.version !== expected.version ||
    b.rows.length !== expected.rows.length ||
    b.rows.some((r, i) => {
      const v = expected.rows[i];
      return (
        r.quote !== v.quote ||
        r.status !== v.status ||
        r.evidence.fact !== v.evidence.fact ||
        r.evidence.verified !== v.evidence.verified ||
        r.mandatory !== v.mandatory
      );
    })
  )
    return null;
  return { index, lower, mask, revision: b.revision, consent: true };
}
type Suggestion = {
  revision: number;
  version: string;
  task: Task;
  items: { index: number; value: string; base: string; source: string }[];
};
export function Assistant({
  b,
  log,
  apply,
}: {
  b: Bid;
  log: (text: string, latency: number, result: string) => void;
  apply: (task: Task, items: Suggestion["items"]) => void;
}) {
  const [consent, allow] = useState(false),
    [pending, loading] = useState(false),
    [status, notice] = useState(""),
    [proposal, compare] = useState<Suggestion | null>(null);
  const safe = synthetic(b);
  async function ask(task: Task) {
    if (!safe || !consent || pending) return;
    loading(true);
    allow(false);
    compare(null);
    notice("Waiting up to 12 seconds…");
    const start = Date.now();
    try {
      const out = await postAPI("proposer", task, safe);
      if (out.unavailable) throw Error(out.unavailable);
      if (!current(b.revision, b.version, out))
        throw Error("Stale model response rejected.");
      const items: Suggestion["items"] =
        task === "extract"
          ? (out.result as Extraction).rows.map((x) => {
              const index = b.rows.findIndex((r) => r.chunkId === x.chunkId),
                r = b.rows[index];
              if (r.quote !== x.quote || r.mandatory !== x.mandatory)
                throw Error(
                  "Classification disagreement: keep source rules and review.",
                );
              return { index, value: x.kind, base: r.kind, source: x.quote };
            })
          : (out.result as Proposal).sections.map((x) => {
              const index = b.rows.findIndex((r) => r.id === x.row),
                r = b.rows[index];
              return {
                index,
                value: x.text,
                base: r.section,
                source: r.evidence.fact,
              };
            });
      if (!items.length)
        throw Error("No supported prose. Keep evidence gaps open.");
      compare({ task, items, version: b.version, revision: b.revision });
      notice("Compare changes. Gaps remain open. No edits applied.");
      log("AI " + task, Date.now() - start, "Preview");
    } catch (e) {
      notice(problem(e));
      log("AI " + task + ": " + problem(e), Date.now() - start, "Fallback");
    } finally {
      loading(false);
    }
  }
  return (
    <details className="assistant">
      <summary>AI extract &amp; AI draft · optional</summary>
      <p>
        {safe
          ? "Only the selected synthetic source and mapped sample facts can be reconstructed by the server. No edits or uploads are sent."
          : "This record includes local changes. Use Rules and Template — not AI. No upload is permitted."}{" "}
        TokenHarbor · {model}. Regions and retention unknown. Three
        calls/session; distributed quotas may differ. Public calls require a
        separate authorized budget.
      </p>
      {safe && (
        <>
          <label>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => allow(e.target.checked)}
            />{" "}
            I consent to this synthetic provider call.
          </label>
          <div className="buttons">
            <button
              disabled={!consent || pending}
              onClick={() => ask("extract")}
            >
              AI extract
            </button>
            <button disabled={!consent || pending} onClick={() => ask("draft")}>
              AI draft
            </button>
          </div>
        </>
      )}
      <p role="status">{status}</p>
      {proposal && (
        <>
          <p>
            Human review required. Accept only after checking each suggestion.
            Accepting replaces the listed fields.
          </p>
          {proposal.items.map((item, i) => (
            <div className="line" key={i}>
              <b>
                {b.rows[item.index].id} · {item.source}
              </b>
              <p>Current: {item.base || "Empty"}</p>
              <textarea
                aria-label="Proposed change"
                value={item.value}
                maxLength={proposal.task === "extract" ? 55 : 600}
                onChange={(e) => {
                  const items = proposal.items.slice();
                  items[i] = { ...item, value: e.target.value };
                  compare({ ...proposal, items });
                }}
              />
            </div>
          ))}
          <div className="buttons">
            <button
              onClick={() => {
                if (
                  !current(b.revision, b.version, proposal) ||
                  proposal.items.some((x) => !x.value.trim())
                )
                  return notice("Stale or empty. Regenerate.");
                apply(proposal.task, proposal.items);
              }}
            >
              Accept checked changes
            </button>
            <button
              className="light"
              onClick={() => {
                compare(null);
                notice("Proposal rejected. No changes.");
                log("Human rejected suggestion", 0, "Rejected");
              }}
            >
              Reject
            </button>
          </div>
        </>
      )}
    </details>
  );
}
