import { useState } from "react";
import { type Bid, packet, parsePacket } from "../domain";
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
