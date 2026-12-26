"use client";
import { useState, useEffect, useRef } from "react";
import { Home, Mark, Links, Features, Docs, Results } from "./Public";
import { fresh, read, persist, postAPI, event, key, type Store } from "./state";
import { Assistant, Packets } from "./Tools";
import { model } from "../model";
import {
  importPacket,
  findDeadline,
  validDeadline,
  refreshSection,
} from "../domain";
import { claims } from "./registry";
import {
  blockers,
  stage,
  transition,
  coverage,
  sample,
  generate,
  correct,
  edit,
  budget,
  money,
  extract,
  ids,
  types,
  sources,
  fixes,
  rid,
  clean,
  type Bid,
  type Role,
  type Row,
} from "../domain";
const dhaka = (utc: string, days = 0) =>
  !validDeadline(utc)
    ? "Unknown timezone or date"
    : new Date(Date.parse(utc) - days * 86400000)
        .toLocaleString("en-GB", {
          timeZone: "Asia/Dhaka",
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
        .replace(",", "") + " Dhaka";
const err = (e: unknown) =>
  e instanceof Error ? e.message : "Please try again.";
const isRfp = (b: Bid) => b.id === ids[0] && b.source === sources[0];
const tone = (r: Row) =>
  r.status === "Met" ? "ok" : r.status === "Partial" ? "warn" : "bad";
export default function View({ page }: { page: string }) {
  const [s, set] = useState<Store | null>(null),
    [c, caseId] = useState(""),
    [msg, say] = useState(""),
    [working, writeSection] = useState<Record<string, string>>({}),
    [busy, wait] = useState(false),
    [bad, deny] = useState(false),
    [why, explain] = useState(false),
    [days, daysTo] = useState("3"),
    [reason, because] = useState("demo review timing"),
    [filter, search] = useState(""),
    [selected, select] = useState(""),
    [note, write] = useState(""),
    [row, assign] = useState("R05");
  const lock = useRef(false),
    root = useRef<HTMLDivElement>(null);
  const admin = ["admin", "demo-admin"].includes(page),
    audit = page === "audit",
    workspace = ["app", "demo-user"].includes(page),
    interactive = admin || audit || workspace;
  const error = (t: string) => {
    say(t);
    deny(true);
    requestAnimationFrame(() =>
      root.current?.scrollIntoView({ block: "center" }),
    );
  };
  const unsaved = Object.keys(working);
  useEffect(() => {
    if (!unsaved.length) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved.length]);
  useEffect(() => {
    if (!interactive) return;
    const q = new URLSearchParams(location.search);
    let k = q.get("case") || "";
    if (!/^f[1-8]$/.test(k)) k = "";
    if (q.has("follow")) k = sessionStorage.getItem("cb:last") || "";
    caseId(k);
    try {
      for (const name of Object.keys(sessionStorage))
        if (name.startsWith("cb:3:")) read(name.slice(5));
      const saved = read(k);
      const st = k && !audit && !q.has("follow") ? fresh(k) : saved || fresh(k);
      st.stamp = saved?.stamp || "";
      if (page === "demo-admin") st.role = "admin";
      if (page === "demo-user") st.role = "proposer";
      persist(st, k);
      sessionStorage.setItem("cb:last", k);
      set(st);
      wait(true);
      postAPI(st.role, "role")
        .catch((e) => error(err(e)))
        .finally(() => wait(false));
      const timer = setInterval(() => {
        if (Date.now() - st.at >= 7200000) {
          sessionStorage.removeItem(key(k));
          location.reload();
        }
      }, 30000);
      return () => clearInterval(timer);
    } catch {
      error("Tab storage unavailable. Enable session storage and reload.");
    }
  }, [page, interactive, admin, audit]);
  const go = (id: string) => {
    select(id);
    setTimeout(() => {
      const el = document.getElementById(id);
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      el?.focus({ preventScroll: true });
    }, 60);
  };
  function save(st: Store, message: string) {
    persist(st, c);
    set(st);
    say(message);
    deny(false);
    if (
      window.scrollY > 950 &&
      !/evidence corrected|draft saved|evidence reviewed|Recorded human|Confirmation/.test(
        message,
      )
    )
      requestAnimationFrame(() =>
        root.current?.scrollIntoView({ block: "center" }),
      );
  }
  async function run(
    action: string,
    label: string,
    fn: (st: Store) => string,
    reason = "",
    role?: Role,
    mode = "Rules",
  ) {
    if (!s || lock.current) return;
    const saving = label.match(/^(R\d+) draft saved$/)?.[1];
    if (!saving && unsaved.length) {
      error("Save or discard unsaved sections first: " + unsaved.join(", "));
      return;
    }
    const st = structuredClone(s),
      t = Date.now(),
      before = stage(st.b);
    lock.current = true;
    wait(true);
    try {
      await postAPI(role || st.role, action);
      if (role) st.role = role;
      const text = fn(st);
      const setting = action === "setting" || action === "undo";
      const rowMatch = label.match(/^(R\d+)/)?.[1];
      const describe = (record: Bid) => {
        const r = record.rows.find((x) => x.id === rowMatch);
        return (
          `${stage(record)} · v${record.revision}` +
          (r ? ` · ${r.id} ${r.status} · ${r.owner}` : "") +
          (label === "Update budget"
            ? ` · ${money(record).pct} · ${coverage(record.rows).pct}`
            : "")
        );
      };
      event(
        st,
        label,
        reason || label,
        setting ? `${s.days} days` : describe(s.b),
        setting ? `${s.days} → ${st.days} days` : describe(st.b),
        "Saved",
        Date.now() - t,
        mode,
        mode.startsWith("AI") ? model : "",
      );
      save(st, text);
      if (saving)
        writeSection((prev) => {
          const next = { ...prev };
          delete next[saving];
          return next;
        });
    } catch (e) {
      const copy = structuredClone(s);
      event(copy, label, err(e), before, before, "Denied", Date.now() - t);
      try {
        persist(copy, c);
        set(copy);
      } catch {}
      error(err(e));
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  function change(
    label: string,
    fn: (b: Bid) => void,
    reason = "",
    mode = "Rules",
  ) {
    return run(
      "edit",
      label,
      (st) => {
        edit(st.b);
        fn(st.b);
        return label + " · New revision. Check the draft before review.";
      },
      reason,
      undefined,
      mode,
    );
  }
  function role(r: Role) {
    return run(
      "role",
      "Switch role",
      () => `Acting as ${r}.`,
      "Demo role selected",
      r,
    );
  }
  function reset() {
    if (!s) return;
    const st = fresh(c);
    st.stamp = s.stamp;
    try {
      save(st, "Example reset.");
      writeSection({});
      write("");
      assign("R05");
      explain(false);
      select("");
      daysTo("3");
      because("demo review timing");
      wait(true);
      postAPI("proposer", "role")
        .catch((e) => error(err(e)))
        .finally(() => wait(false));
    } catch (e) {
      error(err(e));
    }
  }
  function clear() {
    for (const k of Object.keys(sessionStorage))
      if (k.startsWith("cb:")) sessionStorage.removeItem(k);
    writeSection({});
    setTimeout(() => location.replace("/"), 100);
  }
  const header = (
    <header>
      <div>
        <Mark />
        <nav>
          <a href="/app">Workspace</a>
          <a href="/features">Features</a>
          <a href={c ? "/audit?case=" + c : "/audit"}>Audit</a>
          <a href="/admin">Admin</a>
        </nav>
        <a className="btn light" href={workspace ? "/features" : "/demo-user"}>
          {workspace ? "Try examples" : "Open workspace"} ↗
        </a>
      </div>
    </header>
  );
  if (!interactive)
    return (
      <>
        {header}
        <main>
          {page === "home" ? (
            <Home />
          ) : page === "features" ? (
            <Features />
          ) : (
            <Docs page={page} />
          )}
        </main>
        <Links />
      </>
    );
  if (!s)
    return (
      <>
        {header}
        <main>
          {msg || "Opening your tab workspace…"}
          {msg && <button onClick={() => location.reload()}>Retry</button>}
        </main>
      </>
    );
  const { b } = s,
    sc = coverage(b.rows),
    rfp = isRfp(b),
    pro = s.role === "proposer" && !b.receipt,
    reviewer = s.role === "reviewer" && !b.receipt,
    blocks = blockers(b),
    f = Number(c.slice(1)),
    auditLink = "/audit" + (c ? "?case=" + c : ""),
    appLink = "/app" + (c ? "?follow=1" : ""),
    adminLink = "/admin" + (c ? "?follow=1" : "");
  const label = stage(b),
    due = dhaka(b.deadlineUtc),
    reminder = dhaka(b.deadlineUtc, s.days);
  const update = (n: number, undo = false) =>
    run(
      undo ? "undo" : "setting",
      undo ? "Undo reminder" : "Reminder",
      (st) => {
        if (
          !Number.isInteger(n) ||
          n < 1 ||
          n > 14 ||
          !reason.trim() ||
          n === st.days
        )
          throw Error("Choose a different value from 1–14 and enter a reason.");
        st.undo = undo ? null : st.days;
        st.days = n;
        return `Reminder: ${reminder} → ${dhaka(b.deadlineUtc, n)} · ${s.days} → ${n} days`;
      },
      undo ? "Reversed reminder" : reason,
    );
  const receipt = () =>
    run("receipt", "Record receipt", (st) => {
      transition(st.b, "receipt", st.role, b.revision);
      return (
        "Submitted (manual demo record) · DEMO-REC-001 · " +
        st.b.receipt?.time +
        " · Nothing sent to issuer"
      );
    });
  const comment = (quick = false) =>
    run(
      "comment",
      "Reviewer comment",
      (st) => {
        const id = quick
            ? "R05"
            : b.rows.some((r) => r.id === row)
              ? row
              : b.rows[0].id,
          text = quick
            ? "Provide an alternative format such as a large-print workbook."
            : note.trim();
        if (
          !text ||
          !st.b.rows.some((r) => r.id === id) ||
          st.b.receipt ||
          !st.b.requested ||
          st.b.approval
        )
          throw Error(
            "Choose a current row and add a note during internal review.",
          );
        st.b.threads.push({
          row: id,
          note: text,
          role: "reviewer",
          assignee: "proposer",
          state: "Open",
          id: crypto.randomUUID(),
        });
        st.b.requested = 0;
        st.b.reviewed = false;
        write("");
        return `${id} · Reviewer comment assigned to proposer: ${text} Changes requested · ${b.rows.find((r) => r.id === id)?.status} · Audit event recorded.`;
      },
      "Changes requested",
    );
  const match = (value: string, request = b.request) =>
    run("edit", "Update budget", (st) => {
      const d = st.b;
      edit(d);
      d.match = value;
      d.request = request;
      budget(d);
      return `${money(b).pct} → ${money(d).pct} · R03 ${b.rows[2].status} → ${d.rows[2].status} · readiness ${sc.pct} → ${coverage(d.rows).pct} · no submission. Check any existing draft.`;
    });
  const drafting = () =>
    change(
      "Draft generated · Template — not AI · Human review required",
      generate,
      "Generate from current evidence",
      "Template — not AI",
    );
  const load = () =>
    run("edit", "Load sample", (st) => {
      st.loaded = true;
      st.b = sample(0, "f2");
      return "SYNTH-RFP-001 · active V2 · Revised deadline 15 Feb 2027 23:00 Dhaka";
    });
  const parse = () =>
    run("edit", "Extract requirements", (st) => {
      st.b.rows = extract(b.source, rfp);
      if (rfp) budget(st.b);
      st.b.extracted = true;
      return `${coverage(st.b.rows).n} mandatory rows · ${st.b.rows.length - coverage(st.b.rows).n} advisory · Review required`;
    });
  const quick = (
    <div className="buttons">
      {!s.loaded ? (
        <button onClick={load}>Load sample opportunity</button>
      ) : !b.extracted ? (
        <button onClick={parse}>Extract requirements</button>
      ) : b.receipt ? (
        <strong>
          {b.receipt.id} · {b.receipt.time} · Nothing sent to issuer
        </strong>
      ) : (
        <>
          {pro && b.approval === b.revision && (
            <button onClick={receipt}>Record demo receipt</button>
          )}
          {pro && b.requested > 0 && !b.approval && (
            <button onClick={() => role("reviewer")}>Review as reviewer</button>
          )}
          {reviewer &&
            rfp &&
            b.rows[4].status !== "Met" &&
            b.requested > 0 &&
            !b.approval && (
              <button onClick={() => comment(true)}>
                Request alternative format
              </button>
            )}
          {pro && b.drafted && !b.requested && (
            <button onClick={() => go("review")}>Prepare review ↓</button>
          )}
          {pro && !b.drafted && (
            <button onClick={drafting}>Draft response</button>
          )}
          {pro && rfp && (
            <button
              className="light"
              onClick={() => match(b.match === "19999" ? "20000" : "19999")}
            >
              {b.match === "19999"
                ? "Restore USD 20,000"
                : "Set match to USD 19,999"}
            </button>
          )}
          {rfp && (
            <button className="light" onClick={() => explain(!why)}>
              {why ? "Hide calculation" : "Why R07?"}
            </button>
          )}
          {!(pro && b.drafted && !b.requested) && (
            <button className="light" onClick={() => go("review")}>
              Review &amp; history ↓
            </button>
          )}
        </>
      )}
    </div>
  );
  function aiLog(text: string, ms: number, result: string) {
    const copy = structuredClone(s!);
    event(
      copy,
      "Model decision",
      text,
      stage(copy.b),
      stage(copy.b),
      result,
      ms,
      "AI",
      model,
    );
    try {
      persist(copy, c);
      set(copy);
    } catch {
      error("Stale response discarded.");
    }
  }
  const events = s.events.filter((e) =>
    JSON.stringify(e).toLowerCase().includes(filter.toLowerCase()),
  );
  const tools = (
    <div className="row toolbar">
      <small>
        {c ? `${c.toUpperCase()} · Isolated example` : "Guided workspace"} /{" "}
        {s.role}
      </small>
      <div className="buttons">
        <button className="link" onClick={reset}>
          Reset example
        </button>
        <button className="link" onClick={clear}>
          Delete demo
        </button>
      </div>
    </div>
  );
  const notice = (
    <div
      ref={root}
      role="status"
      className={busy || msg ? "notice " + (bad ? "danger" : "") : ""}
    >
      {busy ? "Checking action…" : msg}
      {bad &&
        !busy &&
        !unsaved.length &&
        /role|Permission|fetch|network/i.test(msg) && (
          <button className="link" onClick={() => role(s.role)}>
            Retry role
          </button>
        )}
    </div>
  );
  return (
    <>
      {header}
      <main className="work">
        {tools}
        <fieldset disabled={busy}>
          {admin ? (
            <>
              <h1>Review reminders</h1>
              <p>
                Plan internal review before the active deadline. No messages are
                sent.
              </p>
              <article>
                <small>
                  {b.id} · {s.days} days before
                </small>
                <h2>{reminder}</h2>
                {s.role !== "admin" ? (
                  <button onClick={() => role("admin")}>
                    Enter admin demo
                  </button>
                ) : (
                  <>
                    <div className="fields">
                      <label>
                        Days before deadline
                        <input
                          type="number"
                          min="1"
                          max="14"
                          value={days}
                          onChange={(e) => daysTo(e.target.value)}
                        />
                      </label>
                      <label>
                        Reason
                        <input
                          maxLength={120}
                          value={reason}
                          onChange={(e) => because(e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="buttons">
                      <button onClick={() => update(Number(days))}>
                        Apply {days} days
                      </button>
                      {s.undo !== null && (
                        <a className="btn light" href={auditLink}>
                          View event
                        </a>
                      )}
                    </div>
                  </>
                )}
                {notice}
              </article>
              <a href={appLink}>See reminder in workspace →</a>
            </>
          ) : audit ? (
            <>
              <h1>Audit trail</h1>
              <p>
                Session events · current tab · real UTC · newest 300 actions.
                Not tamper-proof.
              </p>
              <div className="buttons">
                <a href={appLink}>Open workspace</a>
                <a href={adminLink}>Reminder settings</a>
                <a href="#tests">Test evidence ↓</a>
              </div>
              {notice}
              <article>
                <label>
                  Filter events
                  <input
                    placeholder="Role, action, reason or revision"
                    value={filter}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                {s.role === "admin" && s.undo !== null && (
                  <button onClick={() => update(s.undo!, true)}>Undo</button>
                )}
                {!events.length && <p>No matching actions in this tab.</p>}
                {events.map((e) => (
                  <div className="line" key={e.actionId}>
                    <small>
                      {e.time} · {e.actor} · v{e.revision}
                    </small>
                    <h3>
                      {e.object} · {e.result}
                    </h3>
                    <p>
                      {e.after.endsWith(" days")
                        ? e.after
                        : e.before + " → " + e.after}{" "}
                      · {e.reason}
                    </p>
                    <div className="tiny">
                      {e.mode} {e.model} · {e.latency} ms · {e.actionId}
                    </div>
                  </div>
                ))}
              </article>
              <div id="tests">
                <Results />
              </div>
            </>
          ) : (
            <>
              <div className="row">
                <h1>
                  {s.loaded
                    ? rfp
                      ? "Community Digital Skills"
                      : b.id
                    : "Import an opportunity"}
                </h1>
                <div className="buttons">
                  {(["proposer", "reviewer", "admin"] as Role[]).map((x) => (
                    <button
                      className={s.role === x ? "active" : "light"}
                      aria-pressed={s.role === x}
                      key={x}
                      onClick={() =>
                        x === "admin" ? location.assign(adminLink) : role(x)
                      }
                    >
                      {x}
                    </button>
                  ))}
                </div>
              </div>
              {c && <p>{claims[f - 1]?.split("| Do: ")[1]?.split(" |")[0]}</p>}
              {s.loaded && (
                <div className="summary">
                  <div>
                    <small>
                      {b.id} · {b.type} · active {b.version} ·{" "}
                      <span className="nowrap">Rev {b.revision}</span>
                    </small>
                    <h2>{label}</h2>
                    {rfp && (
                      <div>
                        V2 replaces V1 · Original: 10 Feb 2027 17:00 UTC
                        <br />
                        Revised: 15 Feb 2027 17:00 UTC
                      </div>
                    )}
                    <strong>Deadline · {due}</strong>
                    <div className="tiny">
                      Reminder · {reminder} · <a href={adminLink}>Adjust</a>
                    </div>
                  </div>
                  {b.extracted && (
                    <div className="score">
                      <small>Evidence coverage</small>
                      <div className="num">{sc.pct}</div>
                      <b>
                        {sc.n ? `${sc.points}/${sc.n}` : "No mandatory rows"} ·{" "}
                        {b.approval ? "Approved" : "Review required"}
                      </b>
                      <div className="bar">
                        <div style={{ width: sc.n ? sc.pct : "0%" }} />
                      </div>
                    </div>
                  )}
                </div>
              )}
              {quick}
              {notice}
              {unsaved.length > 0 && (
                <div className="notice danger">
                  Unsaved changes · Save or discard before continuing.{" "}
                  {unsaved.map((id) => (
                    <button className="link" key={id} onClick={() => go(id)}>
                      {id} ↓
                    </button>
                  ))}
                </div>
              )}
              {rfp && b.drafted && !b.receipt && (
                <article className="excerpt">
                  <div>
                    <small>Draft excerpt · {b.rows[3].mode}</small>
                    <p>{b.rows[3].section}</p>
                    <button className="link" onClick={() => go("R04")}>
                      R04/C04/E04 · {pro ? "Edit" : "View"} section ↓
                    </button>
                  </div>
                  <div>
                    <small>Partner letter · R07</small>
                    <p className={tone(b.rows[6])}>
                      {b.rows[6].status === "Met"
                        ? b.rows[6].evidence.fact
                        : "Evidence gap · " + b.rows[6].reason}
                    </p>
                    <button className="link" onClick={() => go("R07")}>
                      Check evidence ↓
                    </button>
                  </div>
                </article>
              )}
              {why && rfp && (
                <article className="explain">
                  <h3>
                    {sc.points}/{sc.n} = {sc.pct}
                  </h3>
                  <p>
                    {b.rows
                      .filter((r) => r.mandatory)
                      .map(
                        (r) =>
                          `${r.id} (${r.status === "Met" ? 1 : r.status === "Partial" ? 0.5 : 0})`,
                      )
                      .join(" + ")}
                  </p>
                  <strong>C07 · {b.rows[6].quote}</strong>
                  <p>
                    {b.rows[6].status === "Met"
                      ? "Letter reference verified."
                      : "The missing signed partner letter blocks approval. Supply a signed reference and verify it."}
                  </p>
                </article>
              )}
              {s.role === "proposer" && (
                <details className="intake" open={!s.loaded || undefined}>
                  <summary>Switch opportunity or import text</summary>
                  <div className="buttons">
                    {ids.map((id, i) => (
                      <button
                        className="light"
                        key={id}
                        onClick={() =>
                          run("edit", "Switch opportunity", (st) => {
                            if (st.loaded) st.bids[st.b.id] = st.b;
                            st.b = st.bids[id] || sample(i);
                            st.loaded = true;
                            return "Opened " + id;
                          })
                        }
                      >
                        {types[i]} · {id}
                      </button>
                    ))}
                  </div>
                  <Intake
                    key={b.id + b.version}
                    b={b}
                    submit={(source, type, date) =>
                      run("edit", "Import source", (st) => {
                        const lines = extract(source);
                        if (st.loaded) st.bids[st.b.id] = st.b;
                        const typeIndex = types.indexOf(type),
                          id = "LOCAL-" + crypto.randomUUID().slice(0, 6);
                        st.b = {
                          ...sample(typeIndex),
                          id,
                          version: "V1",
                          supersedes: "",
                          type,
                          currency:
                            source
                              .match(/\b(USD|GBP|EUR|BDT|KES|SGD)\b/i)?.[0]
                              .toUpperCase() || "Unknown",
                          deadlineUtc: date.trim() || findDeadline(source),
                          source,
                          rows: lines,
                        };
                        st.loaded = true;
                        return "Local copy extracted. No evidence carried over. Review every clause.";
                      })
                    }
                  />
                  {Object.keys(s.bids)
                    .filter((id) => id.startsWith("LOCAL") && id !== b.id)
                    .map((id) => (
                      <button
                        className="light"
                        key={id}
                        onClick={() =>
                          run("edit", "Switch local opportunity", (st) => {
                            st.bids[b.id] = st.b;
                            st.b = st.bids[id];
                            return id;
                          })
                        }
                      >
                        {id}
                      </button>
                    ))}
                </details>
              )}
              {s.loaded && (
                <>
                  {!b.extracted ? (
                    <article>
                      <small>Fictional source · {b.version}</small>
                      <p className="pre">{b.source}</p>
                    </article>
                  ) : (
                    <>
                      {!rfp && (
                        <details>
                          <summary>
                            Source &amp; deadline · {b.currency} · {b.version}
                          </summary>
                          <div className="pre">{b.source}</div>
                          {pro && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const f = new FormData(e.currentTarget),
                                  v = String(f.get("date"));
                                if (!validDeadline(v))
                                  return error(
                                    "Include an ISO date, time and explicit Z or UTC offset.",
                                  );
                                change(
                                  "Human deadline clarification",
                                  (d) => {
                                    d.deadlineUtc = v;
                                  },
                                  String(f.get("why")),
                                );
                              }}
                            >
                              <label>
                                Confirmed deadline including zone
                                <input
                                  placeholder="2027-03-12T09:00:00Z"
                                  name="date"
                                  defaultValue={b.deadlineUtc}
                                  required
                                />
                              </label>
                              <label>
                                Clarification reason
                                <input required maxLength={180} name="why" />
                              </label>
                              <button>Confirm deadline</button>
                            </form>
                          )}
                        </details>
                      )}
                      <div className="row">
                        <h2>Compliance matrix</h2>
                        <small>
                          {sc.n} mandatory · {b.rows.length - sc.n} advisory ·
                          Rules
                        </small>
                      </div>
                      <p>
                        Next:{" "}
                        {blocks[0] ||
                          (!b.approval
                            ? "Reviewer approval"
                            : b.receipt
                              ? "Receipt recorded"
                              : "Record external receipt")}
                        .{" "}
                        {b.drafted && !b.approval
                          ? "Human review required. "
                          : ""}
                        Coverage is not certification or odds of winning.
                      </p>
                      <details className="method">
                        <summary>How is {sc.pct} calculated?</summary>
                        <p>
                          Count mandatory rows only. Met = 1, Partial = 0.5,
                          Missing / Unknown / Conflict = 0. Round half-up to one
                          decimal. A document duty does not prove it has been
                          met.
                        </p>
                        <p>
                          {b.rows
                            .filter((r) => r.mandatory)
                            .map(
                              (r) =>
                                `${r.id} ${r.status} (${r.status === "Met" ? 1 : r.status === "Partial" ? 0.5 : 0})`,
                            )
                            .join(" + ")}
                        </p>
                        <strong>
                          {sc.n
                            ? `${sc.points}/${sc.n} = ${sc.pct}`
                            : "Unscored · no mandatory requirements"}
                        </strong>
                        <p>
                          {rfp &&
                            "R03: request ≤ USD 100,000 and 5 × match ≥ request + match. Compare cents before rounding."}
                        </p>
                      </details>
                      {b.rows.some((r) => r.status !== "Met") && (
                        <div className="buttons gaps">
                          {b.rows
                            .filter((r) => r.status !== "Met" && r.mandatory)
                            .slice(0, 12)
                            .map((r) => (
                              <button
                                className="light"
                                key={r.id}
                                onClick={() => go(r.id)}
                              >
                                {r.id} · {r.status} ↓
                              </button>
                            ))}
                        </div>
                      )}
                      {pro && (
                        <Assistant
                          key={b.id + b.revision}
                          b={b}
                          log={aiLog}
                          apply={(task, items) =>
                            change(
                              "AI " + task + " accepted",
                              (d) => {
                                if (task === "draft" && !d.drafted) generate(d);
                                for (const item of items) {
                                  const r = d.rows[item.index];
                                  if (task === "extract") r.kind = item.value;
                                  else {
                                    r.section = item.value;
                                    r.stale = false;
                                    r.mode = "AI draft — human review required";
                                  }
                                }
                              },
                              "Human accepted preview",
                              "AI " + task,
                            )
                          }
                        />
                      )}
                      {b.drafted && (
                        <div className="buttons">
                          {pro && (
                            <details>
                              <summary>Regenerate local draft</summary>
                              <p>
                                This replaces all sections, including edits.
                              </p>
                              <button onClick={drafting}>
                                Confirm replacement
                              </button>
                            </details>
                          )}
                        </div>
                      )}
                      {b.rows.map((r, i) => (
                        <article
                          className="matrix"
                          id={r.id}
                          tabIndex={-1}
                          key={b.id + r.id}
                        >
                          <div className="row">
                            <h3>
                              {r.id} · {r.kind}
                            </h3>
                            <b className={"tag " + tone(r)}>{r.status}</b>
                          </div>
                          <div className="pair">
                            <div>
                              <small>
                                {b.id.startsWith("LOCAL")
                                  ? "Local"
                                  : "Fictional"}{" "}
                                source · {b.version} / {r.chunkId} ·{" "}
                                {r.mandatory ? "Mandatory" : "Advisory"} ·{" "}
                                {r.owner}
                              </small>
                              <blockquote
                                id={r.chunkId}
                                tabIndex={-1}
                                className={
                                  selected === r.chunkId ? "highlight" : ""
                                }
                              >
                                {r.quote}
                              </blockquote>
                              <small id={r.evidence.id} tabIndex={-1}>
                                Applicant evidence · {r.evidence.id} ·{" "}
                                {r.evidence.verified
                                  ? "Verified"
                                  : "Unverified"}
                              </small>
                              <p>{r.evidence.fact || "No evidence mapped."}</p>
                              <div className={tone(r)}>{r.reason}</div>
                            </div>
                            <div>
                              {b.drafted ? (
                                <>
                                  <div className="row">
                                    <button
                                      className="link"
                                      onClick={() => go(r.chunkId)}
                                    >
                                      {r.id}/{r.chunkId}/{r.evidence.id} ↗
                                    </button>
                                    <small>{r.mode}</small>
                                  </div>
                                  {r.stale && (
                                    <p className="bad">
                                      Evidence changed. Recheck and save this
                                      section to unblock review.
                                    </p>
                                  )}
                                  <form
                                    key={b.revision}
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      const text = String(
                                        new FormData(e.currentTarget).get(
                                          "text",
                                        ),
                                      ).trim();
                                      if (!text)
                                        return error(
                                          "Section cannot be empty.",
                                        );
                                      change(r.id + " draft saved", (d) => {
                                        d.rows[i].section = text;
                                        d.rows[i].stale = false;
                                        d.rows[i].mode = "Human edit";
                                      });
                                    }}
                                  >
                                    <textarea
                                      name="text"
                                      aria-label={r.id + " response"}
                                      readOnly={!pro}
                                      rows={4}
                                      required
                                      maxLength={1200}
                                      value={working[r.id] ?? r.section}
                                      onChange={(e) => {
                                        const next = { ...working };
                                        if (e.target.value === r.section)
                                          delete next[r.id];
                                        else next[r.id] = e.target.value;
                                        writeSection(next);
                                      }}
                                    />
                                    {working[r.id] !== undefined && (
                                      <button
                                        className="link"
                                        type="button"
                                        onClick={() => {
                                          const next = { ...working };
                                          delete next[r.id];
                                          writeSection(next);
                                        }}
                                      >
                                        Discard unsaved edit
                                      </button>
                                    )}
                                    {pro && (
                                      <button className="light">
                                        Save section
                                      </button>
                                    )}
                                  </form>
                                </>
                              ) : (
                                <p className="muted">
                                  Draft not generated · {r.owner}
                                </p>
                              )}
                              {rfp && i === 2 && pro && (
                                <form
                                  className="budget"
                                  key={b.revision}
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    const data = new FormData(e.currentTarget);
                                    match(
                                      String(data.get("match")),
                                      String(data.get("request")),
                                    );
                                  }}
                                >
                                  <div className="fields">
                                    <label>
                                      Request USD
                                      <input
                                        name="request"
                                        defaultValue={b.request}
                                      />
                                    </label>
                                    <label>
                                      Match USD
                                      <input
                                        name="match"
                                        defaultValue={b.match}
                                      />
                                    </label>
                                  </div>
                                  <button>Update budget</button>
                                </form>
                              )}
                              {pro && rfp && fixes[i] && r.status !== "Met" && (
                                <button
                                  onClick={() =>
                                    change(r.id + " evidence corrected", (d) =>
                                      correct(d.rows[i], i),
                                    )
                                  }
                                >
                                  {
                                    (
                                      {
                                        4: "Add large-print workbook",
                                        6: "Add signed partner letter",
                                        7: "Add signed budget",
                                      } as Record<number, string>
                                    )[i]
                                  }
                                </button>
                              )}
                              {pro && (
                                <Correction
                                  key={b.revision}
                                  row={r}
                                  fixed={rfp}
                                  money={rfp && i === 2}
                                  save={(v) =>
                                    change(
                                      r.id + " evidence reviewed",
                                      (d) => {
                                        d.rows[i] = v;
                                        refreshSection(d.rows[i]);
                                      },
                                      v.reason,
                                    )
                                  }
                                />
                              )}
                            </div>
                          </div>
                        </article>
                      ))}
                      {pro && (
                        <details>
                          <summary>Add missed requirement</summary>
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const q = String(
                                new FormData(e.currentTarget).get("quote"),
                              ).trim();
                              if (!q || !b.source.includes(q))
                                return error(
                                  "Paste an exact span from this source.",
                                );
                              change("Added missed requirement", (d) => {
                                const i = d.rows.length;
                                d.rows.push({
                                  ...extract(q)[0],
                                  quote: q,
                                  id: rid(i),
                                  chunkId: rid(i).replace("R", "C"),
                                  mandatory: true,
                                  status: "Unknown",
                                  evidence: {
                                    id: rid(i).replace("R", "E"),
                                    fact: "",
                                    verified: false,
                                  },
                                });
                              });
                            }}
                          >
                            <label>
                              Exact quote
                              <input name="quote" required />
                            </label>
                            <button>Add row</button>
                          </form>
                        </details>
                      )}
                      <article id="review" tabIndex={-1}>
                        <small>Internal review · revision {b.revision}</small>
                        <h2>{label}</h2>
                        <p>
                          {blocks.join(" · ") ||
                            b.reason ||
                            "Ready for reviewer decision"}
                        </p>
                        {b.threads.map((t, i) => (
                          <div className="line" key={t.id}>
                            <b>
                              {t.row} · {t.role} → {t.assignee} · {t.state}
                            </b>
                            <p>{t.note}</p>
                            {reviewer && t.state === "Open" && (
                              <button
                                onClick={() =>
                                  run("resolve", "Resolve comment", (st) => {
                                    const r = st.b.rows.find(
                                      (x) => x.id === t.row,
                                    );
                                    if (
                                      r?.status !== "Met" ||
                                      !r.evidence.verified
                                    )
                                      throw Error(
                                        "Correct and verify evidence first.",
                                      );
                                    st.b.threads[i].state = "Resolved";
                                    return "Correction confirmed by reviewer.";
                                  })
                                }
                              >
                                Confirm correction
                              </button>
                            )}
                          </div>
                        ))}
                        <div className="buttons">
                          {pro && b.drafted && !b.requested && (
                            <button
                              onClick={() =>
                                run("request", "Request review", (st) => {
                                  st.b.reviewed = true;
                                  transition(
                                    st.b,
                                    "request",
                                    st.role,
                                    b.revision,
                                  );
                                  return "Internal review requested.";
                                })
                              }
                            >
                              I reviewed the draft · Request review
                            </button>
                          )}
                          {pro && !!b.requested && !b.approval && (
                            <button onClick={() => role("reviewer")}>
                              Switch to reviewer
                            </button>
                          )}
                          {reviewer && !b.approval && (
                            <button
                              onClick={() =>
                                run("approve", "Approve revision", (st) => {
                                  transition(
                                    st.b,
                                    "approve",
                                    st.role,
                                    b.revision,
                                  );
                                  return "Approved to submit";
                                })
                              }
                            >
                              Approve current revision
                            </button>
                          )}
                          {!pro && !b.receipt && (
                            <button
                              className="light"
                              onClick={() => role("proposer")}
                            >
                              Return to proposer
                            </button>
                          )}
                        </div>
                        {reviewer && !!b.requested && !b.approval && (
                          <>
                            <label>
                              Assign to proposer
                              <select
                                value={
                                  b.rows.some((r) => r.id === row)
                                    ? row
                                    : b.rows[0].id
                                }
                                onChange={(e) => assign(e.target.value)}
                              >
                                {b.rows.map((r) => (
                                  <option key={r.id}>{r.id}</option>
                                ))}
                              </select>
                            </label>
                            <textarea
                              aria-label="Comment"
                              value={note}
                              maxLength={350}
                              onChange={(e) => write(e.target.value)}
                            />
                            <button onClick={() => comment()}>
                              Return with comment
                            </button>
                          </>
                        )}
                        {pro && ids.includes(b.id) && (
                          <Packets
                            key={b.id + b.revision}
                            b={b}
                            accept={(raw) =>
                              run("import", "Review notes", (st) => {
                                importPacket(st.b, raw);
                                return "Notes imported. Changes requested.";
                              })
                            }
                          />
                        )}
                        {pro && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const count = String(
                                new FormData(e.currentTarget).get("missed"),
                              );
                              run("edit", "Checklist comparison", (st) => {
                                edit(st.b);
                                st.b.missed = count;
                                return "Recorded human comparison.";
                              });
                            }}
                          >
                            <label>
                              Missed mandatory clauses vs human checklist
                              <input
                                type="number"
                                min="0"
                                required
                                name="missed"
                                defaultValue={b.missed}
                              />
                            </label>
                            <button className="light">Record count</button>
                          </form>
                        )}
                        <p className="tiny">
                          Missed vs checklist: {b.missed || "Not assessed"} ·
                          Intake {b.start} · First review request{" "}
                          {b.firstReview || "Pending"} · Incomplete now:{" "}
                          {sc.missing}{" "}
                          {b.firstReview && (
                            <>
                              {" "}
                              · At request:{" "}
                              {b.firstIncomplete ?? "not measured"} · Elapsed{" "}
                              {(
                                (Date.parse(b.firstReview) -
                                  Date.parse(b.start)) /
                                60000
                              ).toFixed(1)}{" "}
                              min (demo, not pilot evidence)
                            </>
                          )}
                          · Demo clock 1 Feb 2027 12:00 UTC
                        </p>
                        <a href={auditLink}>
                          Revision history &amp; audit events →
                        </a>
                      </article>
                    </>
                  )}
                </>
              )}
            </>
          )}
        </fieldset>
      </main>
      <Links />
    </>
  );
}
function Intake({
  b,
  submit,
}: {
  b: Bid;
  submit: (text: string, type: string, date: string) => void;
}) {
  const [v, text] = useState(b.source),
    [error, fail] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        if (!clean(v)) return fail("Enter 1–12,000 characters of plain text.");
        submit(v, String(data.get("type")), String(data.get("date")));
      }}
    >
      <p>
        Paste or edit a local copy. Only fictional text, no personal or
        confidential data. UTF-8 .txt or paste, up to 12,000 characters. No PDF
        or OCR. Enter one clause per line. Text stays in this tab.
      </p>
      <div className="fields">
        <label>
          Type
          <select name="type" defaultValue={b.type}>
            {types.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Deadline with zone (ISO)
          <input name="date" placeholder="2027-02-15T17:00:00Z" />
        </label>
      </div>
      <label>
        UTF-8 .txt
        <input
          type="file"
          accept=".txt"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f)
              try {
                if (!/\.txt$/i.test(f.name) || f.size > 48000) throw Error();
                const t = new TextDecoder("utf-8", { fatal: true }).decode(
                  await f.arrayBuffer(),
                );
                if (!clean(t)) throw Error();
                text(t);
                fail("");
              } catch {
                text("");
                fail("Use nonempty UTF-8 .txt, no binary, ≤12,000 characters.");
              }
          }}
        />
      </label>
      <label>
        Source text
        <textarea
          rows={6}
          value={v}
          onChange={(e) => {
            text(e.target.value);
            fail("");
          }}
        />
      </label>
      <p role="alert" className="bad">
        {error}
      </p>
      <button>Extract local copy</button>
    </form>
  );
}
function Correction({
  row: r,
  fixed,
  money,
  save,
}: {
  row: Row;
  fixed: boolean;
  money: boolean;
  save: (r: Row) => void;
}) {
  const [error, fail] = useState("");
  return (
    <details>
      <summary>Review evidence &amp; assignment</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            v = (k: string) => String(f.get(k) || "").trim(),
            status = money ? r.status : (v("status") as Row["status"]),
            fact = money ? r.evidence.fact : v("fact"),
            verified = money ? r.evidence.verified : f.has("verified");
          if (
            status === "Met" &&
            (!fact ||
              !verified ||
              (fixed && r.status !== "Met" && fact === r.evidence.fact))
          )
            return fail(
              "Met requires a new verified fact for an outstanding gap.",
            );
          if (
            r.status === "Conflict" &&
            status !== "Conflict" &&
            v("why").length < 8
          )
            return fail("Record an explicit human clarification.");
          if (!v("why")) return fail("Explain the correction.");
          save({
            ...r,
            mandatory: fixed || f.has("mandatory"),
            owner: v("owner"),
            evidence: { ...r.evidence, fact, verified },
            status,
            reason: v("why"),
          });
        }}
      >
        <label>
          Owner
          <select name="owner" defaultValue={r.owner}>
            <option>proposer</option>
            <option>reviewer</option>
          </select>
        </label>
        {!money && (
          <>
            <label>
              Applicant fact
              <input
                name="fact"
                maxLength={450}
                defaultValue={r.evidence.fact}
              />
            </label>
            <label>
              <input
                type="checkbox"
                name="verified"
                defaultChecked={r.evidence.verified}
              />{" "}
              Verified against evidence
            </label>
            <label>
              Status
              <select name="status" defaultValue={r.status}>
                {["Met", "Missing", "Partial", "Unknown", "Conflict"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
          </>
        )}
        {!fixed && (
          <label>
            <input
              type="checkbox"
              name="mandatory"
              defaultChecked={r.mandatory}
            />{" "}
            Mandatory
          </label>
        )}
        <label>
          Reason or human clarification
          <input required maxLength={250} name="why" />
        </label>
        <div className="bad">{error}</div>
        <button>Save evidence</button>
      </form>
    </details>
  );
}
