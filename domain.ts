export const quotes = [
  "Eligible applicants are incorporated nonprofit organizations registered in Bangladesh.",
  "Projects must serve communities in Dhaka.",
  "Requested grant funds must not exceed USD 100,000. Applicant match must equal at least 20 percent of the total project budget.",
  "State a numeric learner target and measurement method; include a completion target.",
  "Describe accessible delivery and at least one alternative format.",
  "Describe consent, purpose limitation and a retention/deletion plan.",
  "Include one signed partner letter with the application.",
  "Include the narrative and a signed budget attachment.",
];
export const facts = [
  "Learning Circle is an incorporated Bangladesh-registered nonprofit",
  "The venue is in Dhaka",
  "",
  "We target 120 learners and 80% completion, measured with a pre/post skills assessment",
  "Step-free venue; no alternative format yet",
  "Opt-in consent, assessment-only use; delete records after 90 days",
  "No signed partner letter",
  "Narrative present; signed budget missing",
];
export const fixes: Record<number, string> = {
  4: "Step-free venue and large-print workbook",
  6: "Synthetic signed partner letter REF-L07",
  7: "Narrative and synthetic signed budget REF-B08",
};
export const labels = [
  "Eligibility",
  "Delivery area",
  "Budget & match",
  "Objectives & monitoring",
  "Accessible delivery",
  "Data protection",
  "Partner letter",
  "Narrative & budget",
];
export const sources = [
  quotes.join("\n"),
  "Applicants must attach a safeguarding policy.\nAn evaluation plan is recommended.",
  "Bidders shall include a signed price schedule in GBP.",
];
export const ids = ["SYNTH-RFP-001", "GRANT-02", "TENDER-03"],
  types = ["RFP", "Grant", "Tender"];
export const clock = "2027-02-01T12:00:00Z",
  deadline = "2027-02-15T17:00:00Z";
export type Status = "Met" | "Partial" | "Missing" | "Unknown" | "Conflict";
export type Role = "proposer" | "reviewer" | "admin";
export type Row = {
  id: string;
  chunkId: string;
  quote: string;
  mandatory: boolean;
  kind: string;
  status: Status;
  evidence: { id: string; fact: string; verified: boolean };
  owner: string;
  reason: string;
  section: string;
  mode: string;
  stale?: boolean;
};
export type Thread = {
  row: string;
  role: Role;
  assignee: string;
  note: string;
  state: "Open" | "Resolved";
  id: string;
};
export type Bid = {
  id: string;
  type: string;
  version: string;
  supersedes: string;
  deadlineUtc: string;
  currency: string;
  source: string;
  rows: Row[];
  revision: number;
  request: string;
  match: string;
  drafted: boolean;
  reviewed: boolean;
  requested: number;
  approval: number;
  receipt: null | { id: string; time: string };
  threads: Thread[];
  start: string;
  firstReview: string;
  firstIncomplete?: number;
  reason: string;
  extracted: boolean;
  missed: string;
};
export const rid = (i: number) => "R" + String(i + 1).padStart(2, "0");
export function cents(s: string) {
  if (!/^(?:0|[1-9]\d{0,10})(?:\.\d{1,2})?$/.test(s)) return null;
  const [d, f = ""] = s.split(".");
  return Number(d) * 100 + Number(f.padEnd(2, "0"));
}
export function money(b: Pick<Bid, "request" | "match">) {
  const x = cents(b.request),
    y = cents(b.match);
  if (!x || y === null)
    return {
      pass: false,
      pct: "Invalid USD",
      why: "Enter a positive request and nonnegative match in USD, up to two decimals.",
    };
  const t = x + y;
  return {
    pass: x <= 10000000 && 5 * y >= t,
    pct: ((100 * y) / t).toFixed(4) + "%",
    why: `USD ${y / 100} / ${t / 100} total · ${x > 10000000 ? "Over USD 100,000 cap. Reduce request." : "Within cap."} ${5 * y < t ? "Increase match to at least 20%." : "Match ≥ 20%."}`,
  };
}
export function budget(b: Bid) {
  const m = money(b),
    r = b.rows[2];
  r.status = m.pass ? "Met" : "Missing";
  r.reason = m.why;
  r.evidence.fact = `USD ${b.request} requested and USD ${b.match} match · ${m.pct}`;
  r.evidence.verified = m.pass;
  refreshSection(r);
}
export const clean = (s: string) =>
  s.trim().length > 0 &&
  s.length <= 12000 &&
  !/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(s);
export function extract(s: string, seed = false): Row[] {
  if (!clean(s)) throw Error("Use 1–12,000 characters of plain UTF-8 text.");
  const lines = s
    .trim()
    .split(/\r?\n+/)
    .map((x) => x.trim())
    .filter(Boolean);
  const chunks = seed ? lines : lines.flatMap((x) => x.split(/(?<=[.!?])\s+/));
  const capPattern =
    /(?:budget cap|maximum (?:request|grant)|not exceed)[: ]+([A-Z]{3}\s*[\d,]+(?:\.\d+)?)/i;
  const caps = new Set(
    chunks
      .map((q) => q.match(capPattern)?.[1]?.toUpperCase().replace(/[, ]/g, ""))
      .filter(Boolean),
  );
  const dates = new Set(
    chunks
      .filter((q) => /deadline|due by|submit by/i.test(q))
      .map((q) => q.toLowerCase()),
  );
  return chunks.map((q, i) => {
    const id = rid(i),
      mandatory =
        !/\b(optional|recommended|advisory|may|should)\b/i.test(q) ||
        /\b(must|shall|required)\b/i.test(q),
      conflict =
        (caps.size > 1 && capPattern.test(q)) ||
        (dates.size > 1 && dates.has(q.toLowerCase()));
    const status: Status = seed
      ? i === 4
        ? "Partial"
        : i >= 6
          ? "Missing"
          : "Met"
      : conflict
        ? "Conflict"
        : /\b(must|shall|attach|include|required)\b/i.test(q)
          ? "Missing"
          : "Unknown";
    return {
      id,
      chunkId: id.replace("R", "C"),
      quote: q,
      mandatory,
      kind: seed
        ? labels[i]
        : /attach|signed|include/i.test(q)
          ? "Attachment"
          : /deadline|due/i.test(q)
            ? "Deadline"
            : /\b(USD|GBP|EUR|BDT)\b/i.test(q)
              ? "Budget"
              : "Clause",
      status,
      evidence: {
        id: id.replace("R", "E"),
        fact: seed ? facts[i] : "",
        verified: status === "Met",
      },
      owner: "proposer",
      reason: conflict
        ? "Conflicting active terms. Record human clarification."
        : seed
          ? (
              {
                4: "Add an alternative format.",
                6: "Missing signed partner letter blocks approval. Add a signed reference.",
                7: "Attach signed budget.",
              } as Record<number, string>
            )[i] || "Supported by sample evidence."
          : "Check source and provide evidence.",
      section: "",
      mode: "Rules",
    };
  });
}
export function draft(r: Row) {
  return `${r.kind} — ${r.evidence.fact || "Evidence needed for: " + r.quote}${r.status === "Met" ? "" : `\n${r.status} · ${r.reason}`}`;
}
export function generate(b: Bid) {
  b.drafted = true;
  for (const r of b.rows) {
    r.stale = false;
    r.section = draft(r);
    r.mode = "Template — not AI";
  }
}
export function refreshSection(r: Row) {
  if (!r.section) return;
  if (r.mode === "Template — not AI") {
    r.section = draft(r);
    r.stale = false;
  } else r.stale = true;
}
export function correct(r: Row, i: number) {
  r.status = "Met";
  r.evidence = { ...r.evidence, verified: true, fact: fixes[i] };
  r.reason = "Synthetic reference recorded.";
  refreshSection(r);
}
export function sample(k = 0, c = ""): Bid {
  const b: Bid = {
    id: ids[k],
    type: types[k],
    version: k ? "V1" : "V2",
    supersedes: k ? "" : "V1",
    deadlineUtc: [deadline, "2027-03-12T09:00:00Z", "2027-04-02T15:00:00Z"][k],
    currency: ["USD", "BDT", "GBP"][k],
    source: sources[k],
    rows: extract(sources[k], !k),
    revision: 1,
    request: "80000",
    match: "20000",
    drafted: false,
    reviewed: false,
    requested: 0,
    approval: 0,
    receipt: null,
    threads: [],
    start: new Date().toISOString(),
    firstReview: "",
    reason: "",
    extracted: !["f1", "f2"].includes(c),
    missed: "",
  };
  if (!k) budget(b);
  if (c === "f7") {
    [4, 6, 7].forEach((i) => correct(b.rows[i], i));
    b.approval = 1;
    b.reviewed = true;
    b.reason = "Seeded reviewer approval";
  }
  if (["f6", "f7"].includes(c)) {
    generate(b);
    b.requested = 1;
    b.firstReview = b.start;
    b.firstIncomplete = coverage(b.rows).missing;
  }
  return b;
}
export function coverage(rows: Row[]) {
  const mandatory = rows.filter((r) => r.mandatory),
    n = mandatory.length,
    points = mandatory.reduce(
      (t, r) => t + (r.status === "Met" ? 1 : r.status === "Partial" ? 0.5 : 0),
      0,
    );
  return {
    points,
    n,
    pct: n
      ? (Math.round((1000 * points) / n) / 10).toFixed(1) + "%"
      : "Unscored",
    missing: mandatory.filter((r) => r.status !== "Met" || !r.evidence.verified)
      .length,
  };
}
export function blockers(b: Bid) {
  const s = coverage(b.rows);
  return [
    !b.extracted || !s.n ? "No scored requirements" : "",
    s.missing ? `${s.missing} mandatory gaps` : "",
    Number(b.missed) > 0 ? "Human checklist still reports omissions" : "",
    b.rows.some((r) => r.status === "Conflict") ? "Clarify conflict" : "",
    !b.drafted ||
    !b.reviewed ||
    b.rows.some((r) => !r.section.trim() || r.stale)
      ? "Review draft"
      : "",
    b.threads.some((t) => t.state === "Open") ? "Open changes" : "",
    !validDeadline(b.deadlineUtc) ||
    !(Date.parse(b.deadlineUtc) > Date.parse(clock))
      ? "Expired or unknown deadline"
      : "",
    b.requested !== b.revision ? "Request current revision" : "",
  ].filter(Boolean);
}
export function stage(b: Bid) {
  return b.receipt
    ? "Submitted (manual demo record)"
    : b.approval === b.revision
      ? "Approved to submit"
      : b.threads.some((t) => t.state === "Open")
        ? "Changes requested"
        : b.requested === b.revision
          ? "Internal review"
          : b.drafted
            ? "Drafting"
            : b.extracted
              ? "Requirements review"
              : "Intake";
}
export function edit(b: Bid) {
  if (b.receipt) throw Error("Record is closed.");
  b.revision++;
  b.approval = 0;
  b.requested = 0;
  b.reviewed = false;
  b.reason = "";
}
export function transition(b: Bid, action: string, role: Role, rev: number) {
  if (b.revision !== rev || b.receipt)
    throw Error("Stale revision or closed record.");
  const now = new Date().toISOString();
  if (
    action === "request" &&
    role === "proposer" &&
    b.drafted &&
    b.reviewed &&
    !b.requested &&
    b.rows.every((r) => r.section.trim() && !r.stale)
  ) {
    b.requested = rev;
    if (!b.firstReview) {
      b.firstReview = now;
      b.firstIncomplete = coverage(b.rows).missing;
    }
    return;
  }
  if (!blockers(b).length) {
    if (action === "approve" && role === "reviewer" && !b.approval) {
      b.approval = rev;
      b.reason = "Reviewed current evidence and draft";
      return;
    }
    if (action === "receipt" && role === "proposer" && b.approval === rev) {
      b.receipt = { id: "DEMO-REC-001", time: now };
      return;
    }
  }
  throw Error(
    "Blocked: " + (blockers(b).join(" · ") || "Check role and revision"),
  );
}
export type Packet = {
  caseId: string;
  revision: number;
  packetId: string;
  notes: { row: string; note: string }[];
};
export function packet(b: Bid): Packet {
  if (!ids.includes(b.id) || b.receipt)
    throw Error("Use an open synthetic sample.");
  return {
    caseId: b.id,
    revision: b.revision,
    packetId: crypto.randomUUID(),
    notes: b.rows
      .filter((r) => r.mandatory && r.status !== "Met")
      .map((r) => ({
        row: r.id,
        note: `Review ${r.chunkId} against ${r.evidence.id} before sign-off.`,
      })),
  };
}
export function parsePacket(b: Bid, raw: string) {
  if (!ids.includes(b.id) || !clean(raw) || b.receipt)
    throw Error(
      "Only open synthetic cases and small review notes are supported.",
    );
  let v: Packet;
  try {
    v = JSON.parse(raw);
  } catch {
    throw Error("Invalid JSON");
  }
  if (
    !v ||
    Object.keys(v).sort().join() !== "caseId,notes,packetId,revision" ||
    v.caseId !== b.id ||
    v.revision !== b.revision ||
    typeof v.packetId !== "string" ||
    !/^[-\da-f]{36}$/i.test(v.packetId) ||
    !Array.isArray(v.notes) ||
    !v.notes.length ||
    v.notes.length > 12
  )
    throw Error("Wrong case, stale revision or invalid packet.");
  const seen = new Set<string>();
  for (const n of v.notes) {
    if (
      !n ||
      Object.keys(n).sort().join() !== "note,row" ||
      !b.rows.some((r) => r.id === n.row) ||
      typeof n.note !== "string" ||
      n.note.length > 350 ||
      !clean(n.note)
    )
      throw Error("Invalid note or prohibited fields.");
    const key = n.row + n.note.trim().toLowerCase();
    if (
      seen.has(key) ||
      b.threads.some(
        (t) =>
          t.id.startsWith(v.packetId + ":") ||
          t.row + t.note.trim().toLowerCase() === key,
      )
    )
      throw Error("Duplicate note or packet.");
    seen.add(key);
  }
  return v;
}
export function importPacket(b: Bid, raw: string) {
  const p = parsePacket(b, raw);
  b.threads.push(
    ...p.notes.map((n, i): Thread => ({
      row: n.row,
      note: n.note.trim(),
      id: p.packetId + ":" + i,
      state: "Open",
      role: "reviewer",
      assignee: "proposer",
    })),
  );
  edit(b);
}

export function validDeadline(v: string) {
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(v) ||
    !Number.isFinite(Date.parse(v))
  )
    return false;
  return (
    new Date(v.slice(0, 10) + "T00:00:00Z").toISOString().slice(0, 10) ===
    v.slice(0, 10)
  );
}
export function findDeadline(s: string) {
  const dates =
    s.match(
      /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})/g,
    ) || [];
  return dates.length === 1 &&
    validDeadline(dates[0]) &&
    /(deadline|due|submit by)/i.test(s)
    ? dates[0]
    : "";
}
