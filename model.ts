// Pure input and output contracts. Never send a client-supplied document to a provider.
export const model = "deepseek-v4.1-flash-1214-fast";
export type Clause = {
  chunkId: string;
  quote: string;
  row: string;
  evidence: string;
  fact: string;
  gap: boolean;
};
export type Context = {
  version: string;
  clauses: Clause[];
  applicant?: string;
};
export type Extraction = {
  rows: Array<{
    chunkId: string;
    quote: string;
    mandatory: boolean;
    kind: string;
  }>;
  warnings: string[];
};
export type Proposal = {
  sections: Array<{ row: string; evidence: string[]; text: string }>;
  gaps: string[];
};
export type Task = "extract" | "draft";
export const exact = (v: unknown, keys: string) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).sort().join(",") === keys.split(",").sort().join(",");
const text = (x: unknown, max = 600) =>
  typeof x === "string" &&
  !!x.trim() &&
  x.length <= max &&
  !/[\x00-\x08\x0b-\x1f]/.test(x);
const unique = (xs: string[]) => new Set(xs).size === xs.length;
export function shape(v: unknown, task: Task): v is Extraction | Proposal {
  if (task === "extract") {
    const x = v as Extraction;
    return (
      exact(x, "rows,warnings") &&
      Array.isArray(x.rows) &&
      x.rows.length <= 12 &&
      x.rows.every(
        (r) =>
          exact(r, "chunkId,quote,mandatory,kind") &&
          text(r.chunkId, 4) &&
          text(r.quote) &&
          typeof r.mandatory === "boolean" &&
          [
            "attachment",
            "eligibility",
            "budget",
            "deadline",
            "delivery",
            "monitoring",
            "privacy",
            "other",
          ].includes(r.kind),
      ) &&
      Array.isArray(x.warnings) &&
      x.warnings.length <= 12 &&
      x.warnings.every((w) => text(w, 200))
    );
  }
  const x = v as Proposal;
  return (
    exact(x, "sections,gaps") &&
    Array.isArray(x.sections) &&
    x.sections.length <= 12 &&
    x.sections.every(
      (s) =>
        exact(s, "row,evidence,text") &&
        text(s.row, 4) &&
        Array.isArray(s.evidence) &&
        s.evidence.length === 1 &&
        text(s.evidence[0], 4) &&
        text(s.text),
    ) &&
    Array.isArray(x.gaps) &&
    x.gaps.length <= 12 &&
    x.gaps.every((g) => text(g, 4))
  );
}
export function supported(fact: string, value: string) {
  // Closed vocabulary: permit a framing phrase, not arbitrary new factual assertions.
  const norm = (s: string) => s.trim().replace(/\.$/, "").toLowerCase();
  if (!fact) return false;
  return [
    "",
    "Our proposal: ",
    "Applicant evidence: ",
    "We confirm: ",
    "Project plan: ",
    "The applicant reports: ",
  ].some((prefix) => norm(value) === norm(prefix + fact));
}
export function validated(result: unknown, task: Task, ctx: Context) {
  if (!shape(result, task)) return false;
  if ("rows" in result) {
    const { rows, warnings } = result;
    return (
      unique(rows.map((r) => r.chunkId)) &&
      rows.length === ctx.clauses.length &&
      rows.every((r) =>
        ctx.clauses.some((c) => c.chunkId === r.chunkId && c.quote === r.quote),
      ) &&
      warnings.every((w) => ctx.clauses.some((c) => c.chunkId === w))
    );
  }
  const { sections, gaps } = result;
  return (
    unique(sections.map((s) => s.row)) &&
    unique(gaps) &&
    gaps.every((g) => ctx.clauses.some((c) => c.row === g && c.gap)) &&
    ctx.clauses.every((c) =>
      c.gap ? gaps.includes(c.row) : sections.some((s) => s.row === c.row),
    ) &&
    sections.every((s) =>
      ctx.clauses.some(
        (c) =>
          c.row === s.row &&
          !c.gap &&
          s.evidence[0] === c.evidence &&
          supported(c.fact, s.text),
      ),
    )
  );
}
export function current(
  rev: number,
  version: string,
  answer: { revision: number; version: string },
) {
  return rev === answer.revision && version === answer.version;
}
