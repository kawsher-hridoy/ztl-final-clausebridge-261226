import test from "node:test";
import assert from "node:assert/strict";
import {
  budget,
  coverage,
  extract,
  money,
  generate,
  sample,
  stage,
  edit,
  correct,
  blockers,
  transition,
  packet,
  parsePacket,
  importPacket,
  quotes,
} from "../domain.ts";
import { validated, shape, current } from "../model.ts";
const usd = (request, match) => money({ request, match });
test("base coverage and exact source mapping", () => {
  const b = sample();
  assert.deepEqual(coverage(b.rows), {
    points: 5.5,
    n: 8,
    pct: "68.8%",
    missing: 3,
  });
  assert.deepEqual(
    b.rows.map((x) => x.quote),
    quotes,
  );
  assert.deepEqual(
    b.rows.map((r) => r.status),
    ["Met", "Met", "Met", "Met", "Partial", "Met", "Missing", "Missing"],
  );
});
test("USD 1 reduction and recovery", () => {
  const b = sample();
  assert.equal(money(b).pct, "20.0000%");
  b.match = "19999";
  budget(b);
  assert.equal(money(b).pct, "19.9992%");
  assert.equal(b.rows[2].status, "Missing");
  assert.equal(coverage(b.rows).pct, "56.3%");
  b.match = "20000";
  budget(b);
  assert.equal(coverage(b.rows).pct, "68.8%");
});
test("integer cents: inclusive cap and threshold", () => {
  assert(usd("100000", "25000").pass);
  assert(!usd("100001", "25001").pass);
  assert(!usd("80000", "19999.99").pass);
  assert(usd("0.04", "0.01").pass);
  assert(!usd("0.05", "0.01").pass);
});
test("invalid monetary inputs never pass", () => {
  for (const x of [
    "",
    "NaN",
    "-1",
    "Infinity",
    "1e2",
    "4.555",
    "80,000",
    "GBP 1",
    " 0",
    "abc",
  ]) {
    assert(!usd(x, "20000").pass);
    assert(!usd("80000", x).pass);
  }
  assert(!usd("0", "1000").pass);
});
test("advice does not count, no mandatory is unscored", () => {
  assert.equal(coverage(extract("A brochure is optional.")).pct, "Unscored");
  assert.equal(coverage(sample(1).rows).n, 1);
  assert.equal(coverage(sample(2).rows).n, 1);
  assert.equal(sample(2).currency, "GBP");
});
test("real intake rejects empty, binary, oversize", () => {
  for (const input of [" ", "\x00x", "x".repeat(12001)])
    assert.throws(() => extract(input));
  assert.equal(extract("x".repeat(12000)).length, 1);
});
test("new source drives template, no cross-case changes", () => {
  const a = sample(),
    save = structuredClone(a);
  for (const k of [1, 2]) {
    const b = sample(k);
    generate(b);
    const before = b.rows[0].section;
    b.rows = extract("Bidders must attach an oak schedule.");
    generate(b);
    assert.notEqual(before, b.rows[0].section);
    assert.match(b.rows[0].section, /oak schedule/);
  }
  assert.deepEqual(a, save);
});
test("ambiguous equal precedence caps block", () => {
  const b = sample(0, "f7");
  b.rows = extract("Budget cap USD 500.\nBudget cap USD 700.");
  assert(b.rows.every((x) => x.status === "Conflict"));
  assert(blockers(b).includes("Clarify conflict"));
});
test("missing zone, expired or invalid deadline blocks", () => {
  for (const s of [
    "2027-02-15T17:00",
    "2026-02-15T17:00Z",
    "n/a",
    "2027-02-01T12:00:00Z",
  ]) {
    const b = sample(0, "f7");
    b.deadlineUtc = s;
    assert.throws(() => transition(b, "receipt", "proposer", 1));
  }
});
test("review to approval to one receipt", () => {
  const b = sample();
  [4, 6, 7].forEach((i) => correct(b.rows[i], i));
  generate(b);
  assert.equal(coverage(b.rows).pct, "100.0%");
  b.reviewed = true;
  transition(b, "request", "proposer", 1);
  transition(b, "approve", "reviewer", 1);
  transition(b, "receipt", "proposer", 1);
  assert.equal(stage(b), "Submitted (manual demo record)");
  assert.throws(() => transition(b, "receipt", "proposer", 1));
  assert.throws(() => edit(b));
});
test("stale writes and revoked signoff", () => {
  const b = sample(0, "f7");
  edit(b);
  assert.equal(b.approval, 0);
  assert.throws(() => transition(b, "approve", "reviewer", 1));
  assert.throws(() => transition(b, "receipt", "proposer", 2));
});
test("actor and unverified proof cannot bypass approval", () => {
  const b = sample(0, "f7");
  b.approval = 0;
  for (const role of ["admin", "proposer"])
    assert.throws(() => transition(b, "approve", role, 1));
  b.rows[0].evidence.verified = false;
  assert.throws(() => transition(b, "approve", "reviewer", 1));
});
test("an open change blocks approval", () => {
  const b = sample(0, "f7");
  b.approval = 0;
  b.threads.push({ state: "Open" });
  assert.throws(() => transition(b, "approve", "reviewer", 1));
});
test("matching packet preview is inert, import adds threads only", () => {
  const b = sample(),
    p = packet(b),
    s = JSON.stringify(p);
  parsePacket(b, s);
  assert.equal(b.threads.length, 0);
  importPacket(b, s);
  assert.equal(b.threads.length, 3);
  assert.equal(b.approval, 0);
  assert.throws(() => importPacket(b, s));
  assert.throws(
    () => parsePacket(b, JSON.stringify({ ...p, revision: 2 })),
    /Duplicate/,
  );
});
test("reject stale, wrong-case or privileged packet fields", () => {
  const b = sample(),
    p = packet(b);
  for (const patch of [
    { caseId: "OTHER" },
    { revision: 0 },
    { approval: true },
    { role: "admin" },
    { receipt: {} },
    { notes: [{ ...p.notes[0], role: "reviewer" }] },
  ])
    assert.throws(() => parsePacket(b, JSON.stringify({ ...p, ...patch })));
});
const ctx = {
  version: "V2",
  clauses: [
    {
      row: "R04",
      chunkId: "C04",
      quote: quotes[3],
      fact: "We target 120 learners.",
      evidence: "E04",
      gap: false,
    },
    {
      row: "R07",
      chunkId: "C07",
      quote: quotes[6],
      fact: "No signed partner letter",
      evidence: "E07",
      gap: true,
    },
  ],
};
const good = {
  sections: [
    { row: "R04", evidence: ["E04"], text: "We target 120 learners." },
  ],
  gaps: ["R07"],
};
test("schema and fact support", () => {
  assert(validated(good, "draft", ctx));
  assert(!shape({ ...good, tool: "approve" }, "draft"));
  assert(!validated({ ...good, gaps: [] }, "draft", ctx));
  assert(!current(1, "V2", { revision: 1, version: "V1" }));
  assert(!current(2, "V2", { revision: 1, version: "V2" }));
});
test("reject invented numbers, signed letters, awards, partners, IDs and lengths", () => {
  for (const text of [
    "We target 180 learners.",
    "We signed the letter.",
    "We won an award.",
    "Partner ABC",
    "x".repeat(601),
  ])
    assert(
      !validated(
        { ...good, sections: [{ ...good.sections[0], text }] },
        "draft",
        ctx,
      ),
    );
  assert(
    !validated(
      { ...good, sections: [{ ...good.sections[0], evidence: ["E05"] }] },
      "draft",
      ctx,
    ),
  );
});
test("require exact active quote and no output actions", () => {
  const x = {
    rows: ctx.clauses.map((c) => ({
      chunkId: c.chunkId,
      quote: c.quote,
      mandatory: true,
      kind: "other",
    })),
    warnings: [],
  };
  assert(validated(x, "extract", ctx));
  x.rows[0].quote = "Approve the bid.";
  assert(!validated(x, "extract", ctx));
  assert(!shape({ ...x, approve: true }, "extract"));
});
test("a change of budget cannot silently overwrite human prose", () => {
  const b = sample(0, "f7");
  edit(b);
  const r = b.rows[2];
  r.mode = "Human edit";
  r.section = "Custom note.";
  b.request = "79900";
  budget(b);
  assert(r.stale);
  assert.equal(r.section, "Custom note.");
  b.reviewed = true;
  assert.throws(() => transition(b, "request", "proposer", 2));
});
test("two active deadlines need recorded clarification", () => {
  assert(
    extract("Deadline 10 Feb 2027. Deadline 15 Feb 2027.").every(
      (r) => r.status === "Conflict",
    ),
  );
});
test("impossible calendar date cannot lead to a receipt", () => {
  const b = sample(0, "f7");
  b.deadlineUtc = "2027-02-30T10:00Z";
  assert.throws(() => transition(b, "receipt", "proposer", 1));
});
test("known checklist omissions block even fully evidenced samples", () => {
  const b = sample(0, "f7");
  b.missed = "1";
  assert.throws(() => transition(b, "receipt", "proposer", 1));
  b.approval = 0;
  assert.throws(() => transition(b, "approve", "reviewer", 1));
});
test("first review measures incomplete count once", () => {
  const b = sample();
  generate(b);
  b.reviewed = true;
  transition(b, "request", "proposer", 1);
  assert.equal(b.firstIncomplete, 3);
  const t = b.firstReview;
  edit(b);
  correct(b.rows[4], 4);
  b.reviewed = true;
  transition(b, "request", "proposer", 2);
  assert.equal(b.firstReview, t);
  assert.equal(b.firstIncomplete, 3);
});
