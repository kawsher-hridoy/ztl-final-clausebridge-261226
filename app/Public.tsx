import { WinnerBadge } from "./Showcase";
import { ModelReport } from "./Evaluation";
import { claims, post, tagline, live, repo } from "./registry";
import { evidence } from "./results";
import { quotes } from "../domain";
export function Mark() {
  return (
    <a className="brand" href="/">
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden>
        <rect width="40" height="40" rx="10" fill="#006759" />
        <path
          d="M8 30V10h9m15 20V10h-9M8 28a12 12 0 0 1 24 0"
          stroke="white"
          fill="none"
          strokeWidth="3"
        />
      </svg>
      ClauseBridge
    </a>
  );
}
export function Links() {
  return (
    <footer>
      <Mark />
      <nav>
        {"app features demo-user demo-admin admin data security architecture presentation pitchdeck audit project"
          .split(" ")
          .map((x) => (
            <a key={x} href={"/" + x}>
              {x.replace("-", " ")}
            </a>
          ))}
      </nav>
    </footer>
  );
}
export function Launch() {
  return (
    <section className="pair">
      <article>
        <small>Competition channel plan · Projection</small>
        <h3>Reach proposal leads in Dhaka</h3>
        <p>
          Run nonprofit workshops with regional associations and invite opt-in
          referrals from bid consultants. Demonstrate one clause, one evidence
          gap and one revision. Follow up only with consent.
        </p>
        <a href="/pitchdeck">See the five-year plan →</a>
      </article>
      <article>
        <small>Original launch post · Final</small>
        <p>{post}</p>
        <button
          className="light"
          onClick={async (e) => {
            const el = e.currentTarget;
            try {
              await navigator.clipboard.writeText(post);
              el.innerText = "Copied ✓";
            } catch {
              el.innerText = "Select the paragraph to copy manually";
            }
          }}
        >
          Copy post
        </button>
      </article>
    </section>
  );
}
export function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <WinnerBadge />
          <h1>
            Turn a solicitation into an <em>evidence-linked,</em> review-ready
            proposal.
          </h1>
          <p>
            Extract a source-linked compliance matrix and generate an editable,
            cited draft for your next grant, RFP or tender.
          </p>
          <a className="btn" href="/demo-user">
            Open the sample opportunity <span aria-hidden>→</span>
          </a>
          <div className="tiny">
            Interactive showcase · Live AI off · Nothing filed
          </div>
        </div>
        <div className="desk">
          <div className="backpaper" />
          <div className="paper">
            <div className="row">
              <small>Community Digital Skills</small>
              <b className="tag">V2</b>
            </div>
            <h3>Evidence coverage</h3>
            <div className="row">
              <strong className="num">68.8%</strong>
              <b className="tag amber">Review required</b>
            </div>
            <div className="bar">
              <div style={{ width: "68.8%" }} />
            </div>
            <div className="segments">
              {["Budget & match", "Alternative format", "Partner letter"].map(
                (x, i) => (
                  <div key={x}>
                    <code>{["R03", "R05", "R07"][i]}</code>
                    {x}
                    <b className={["ok", "warn", "bad"][i]}>
                      {["✓ Met", "◐ Partial", "! Missing"][i]}
                    </b>
                  </div>
                ),
              )}
            </div>
            <a className="cite" href="/app?case=f5">
              <code>C07</code> “Include one signed partner letter with the
              application.” <span>↗</span>
            </a>
          </div>
        </div>
      </section>
      <section className="tour">
        <div className="row">
          <h2>Follow a bid from source to review</h2>
          <small>90-second tour</small>
        </div>
        <div className="trio">
          {[
            [
              "Extract requirements",
              "Trace every obligation back to the active source.",
              "f2",
            ],
            [
              "Draft a response",
              "Turn applicant facts into editable, cited sections.",
              "f4",
            ],
            [
              "Check readiness",
              "Change the match by one dollar. See what blocks approval.",
              "f3",
            ],
          ].map(([a, b, c], i) => (
            <a href={"/app?case=" + c} key={a}>
              <small>
                0{i + 1} <span>↗</span>
              </small>
              <h3>{a}</h3>
              <p>{b}</p>
            </a>
          ))}
        </div>
      </section>
      <Launch />
    </>
  );
}
export function Features() {
  return (
    <>
      <small>Interactive guide · F1–F8</small>
      <h1>Try a workflow</h1>
      <p>
        Each link starts a fresh, isolated example. Use the main workspace to
        keep edits across pages.
      </p>
      <section className="pair">
        {claims.map((x, i) => {
          const [label, path, body] = x.split(/(\/(?:app|admin)\?case=f\d)/);
          return (
            <article key={x}>
              <div className="claim">
                <strong>{label.split(" |")[0]}</strong> | Where:{" "}
                <a href={path}>{path}</a>
                {body}
              </div>
              <hr />
              <div className="row">
                <a className="btn" href={path}>
                  Try F{i + 1} →
                </a>
                <small>{evidence.claims[i] || "Unverified"}</small>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
export function Results() {
  return (
    <section>
      <small>Competition archive · separate from this tab</small>
      <h2>Final verification record</h2>
      <article className="report">
        <small>
          26 Dec 2026 · 17:42 Dhaka · Production ·{" "}
          <a href={repo + "/commit/87b0362"}>87b0362 ↗</a>
        </small>
        <h3>Signed-out Chrome · Rules and Template — not AI</h3>
        <div className="pair">
          <div className="line">
            <small>Feature actions</small>
            <h2>16 / 16 passed</h2>
            <p>
              16/16 executed. F8 first with Undo, then F3, F6, F1, F5, F7, F2
              and F4 in isolated browser contexts at 1366 and 360 px.
            </p>
          </div>
          <div className="line">
            <small>Route checks</small>
            <h2>26 / 26 passed</h2>
            <p>
              26/26 executed. All 13 routes loaded and refreshed at both widths.
              Public content, visible Tab focus, internal targets, exact feature
              lines and no horizontal overflow matched expectations.
            </p>
          </div>
          <div className="line">
            <small>Workflows &amp; safeguards</small>
            <h2>11 / 11 passed</h2>
            <p>
              11/11 executed at 360 px. Eight workflow cases plus three editor
              and intake checks. No unexpected console errors, failures or skips
              in the browser suites.
            </p>
          </div>
          <div className="line">
            <small>Local · Node 22</small>
            <h2>23 / 23 passed</h2>
            <p>
              23/23 executed, zero skips or failures. Includes stale revision,
              cents, deadline, conflict, mandatory omissions, approvals,
              duplicate packet and receipt guards, and model output validation.
              Typecheck and production build passed.
            </p>
          </div>
        </div>
        <h3 className="line">Expected vs observed</h3>
        <p>{evidence.summary[5]}</p>
        <p>{evidence.summary[1]}</p>
        <p>{evidence.summary[2]}</p>
        <p>
          Unsaved text blocked review, saving one section retained the second
          edit, and changed evidence marked saved prose stale after refresh.
          Invalid UTF-8 and oversized input were rejected. Two conflicting caps
          remained flagged and an explicit UTC deadline converted to Dhaka.
          Delete demo cleared tab records. All matched expectations.
        </p>
        <p>
          <a href="/features">Repeat the checks →</a> ·{" "}
          <a href={repo + "/tree/87b0362/tests"}>Test source ↗</a>
        </p>
        <details>
          <summary>Earlier checks and repair history</summary>
          {evidence.summary.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </details>
      </article>
      <ModelReport />
    </section>
  );
}
export function Docs({ page }: { page: string }) {
  return (
    <div className="docs">
      <small>ClauseBridge / {page}</small>
      {page === "pitchdeck" ? (
        <Pitch />
      ) : page === "project" ? (
        <>
          <h1>Public project record</h1>
          <article>
            <h2>AI Grant &amp; RFP Response Automation Platform</h2>
            <p>
              Winner of Zero to Launch 2026 at the International AI Builders
              Congress. Built by{" "}
              <a href="https://github.com/kawsher-hridoy">@kawsher-hridoy</a>{" "}
              with OpenAI Codex in the 60-minute Final. This post-event showcase
              keeps the local workflows available without live AI.{" "}
              <a href={repo + "/tree/zero-to-launch-winning-submission"}>
                View the original winning submission ↗
              </a>
            </p>
            <p>
              <a href={repo}>Public GitHub repository ↗</a> ·{" "}
              <a href={live}>Production deployment ↗</a> ·{" "}
              <a href="/architecture">Architecture</a> ·{" "}
              <a href="/audit">Verification</a> ·{" "}
              <a href={repo + "/commit/87b0362"}>
                Competition test build 87b0362
              </a>
            </p>
            <p>
              Next.js 16, TypeScript and React 19. Synthetic one-tab sandbox,
              not authenticated collaboration. No issuer connection, compliance
              certification, PDF or OCR. Review the{" "}
              <a href="/security">safeguards</a>.
            </p>
          </article>
          <Results />
        </>
      ) : page === "presentation" ? (
        <>
          <h1>Catch the one-dollar shortfall.</h1>
          <article>
            <h2>Before · scattered evidence</h2>
            <p>
              Scenario: a Dhaka education nonprofit reconciles addenda,
              spreadsheets and proposal drafts on four bids a month. Four hours
              each means 16 staff-hours a month. A reviewer may miss a changed
              deadline or accept a rounded percentage.
            </p>
            <h2>After · one source of review</h2>
            <p>
              Trace the revised deadline. Extract each duty, then draft from
              cited facts. USD 20,000 / 100,000 passes at 20.0000%. Reduce the
              match by one dollar: 19,999 / 99,999 is 19.9992%. Coverage falls
              from 68.8% to 56.3%. Approval stops.
            </p>
            <a className="btn" href="/app?case=f3">
              Try the one-dollar test →
            </a>
            <p>
              Restore the match, add a large-print workbook, signed partner
              letter and signed budget. At 100%, a human must still review and
              approve the current revision before a receipt can be recorded.
            </p>
            <h2>Pilot target, not a result</h2>
            <p>
              Across 20 pilot bids, cut median intake-to-review-request time
              from 240 to ≤30 minutes. Compare both timestamps and count
              incomplete items and missed mandatory clauses against a human
              checklist. Target zero approvals with known blockers.
            </p>
          </article>
        </>
      ) : page === "data" ? (
        <>
          <h1>Trace the evidence</h1>
          <article>
            <h2>One clause, two kinds of information</h2>
            <p>
              V2 C07 → R07 → E07 has no signed letter. The obligation is not
              proof. Approval stays blocked until a signed reference is supplied
              and verified. Correcting E07 adds synthetic REF-L07. Recheck the
              draft and obtain review again.
            </p>
            <h3>Browser schema</h3>
            <p>
              Workspace / case / revision → opportunity (ID, type, version,
              supersedes, deadline UTC, currency, numbered source chunks) →
              requirement (ID, chunk, quote, mandatory, status, owner) →
              evidence (ID, fact, verified) → editable section (text, mode,
              inherited row citations).
            </p>
            <p>
              Threads store row, role, assignee, note and state. Reviews record
              decision, revision and reason; receipt records ID and time.
              Reminder stores days. Events carry action ID, time, actor, object,
              revision, changes, reason, mode, model, latency and result.
            </p>
            <h3>Fictional issuer library</h3>
            <p>
              SYNTH-RFP-001: V2 replaces V1, moving 10 to 15 Feb 2027 at 17:00
              UTC. No change to scored text.
            </p>
            {quotes.map((q, i) => (
              <p key={q}>
                C0{i + 1} · {q}
              </p>
            ))}
            <p>
              GRANT-02 · Applicants must attach a safeguarding policy. An
              evaluation plan is recommended.
            </p>
            <p>
              TENDER-03 · Bidders shall include a signed price schedule in GBP.
            </p>
          </article>
          <Privacy />
        </>
      ) : page === "security" ? (
        <>
          <h1>Human decisions only</h1>
          <article>
            <h2>Demo permissions</h2>
            <p>
              Proposer: verify evidence, draft, request review, record receipt.
              Reviewer: comment, resolve and approve. Admin: reminder settings
              and reversal only. Explicit role POST, same-origin JSON checks and
              an HttpOnly SameSite cookie gate actions. Roles can be switched
              freely and browser state can be altered: this is not
              authentication or a trustworthy record system.
            </p>
            <h3>Live AI retired</h3>
            <p>
              The AI buttons explain the end of the competition. They send no
              requests and cannot change a draft. The server rejects legacy
              inference requests. Coverage and approval gates use deterministic
              rules, and only the demo reviewer can approve a revision.
            </p>
            <p>
              English heuristics can miss exceptions, undervalue unfamiliar
              wording and confuse advice with obligations. Review every source,
              flag ambiguous clauses, add missed duties and correct
              classifications. In the Final, the model missed a conflict
              warning. Never rely on model output to reconcile conflicting
              terms. A paired name test cannot establish fairness. No legal or
              eligibility advice.
            </p>
          </article>
          <Privacy />
        </>
      ) : (
        <>
          <h1>Architecture &amp; failure paths</h1>
          <article>
            <h2>01 / Browser</h2>
            <p>
              Next.js + React → tab-scoped record → active numbered text and
              mapped facts → rules matrix → cited editable template. Integer USD
              cents and deterministic coverage drive blockers. Edits revoke
              signoff. Human review controls receipt entry.
            </p>
            <h2>02 / Server boundary</h2>
            <p>
              Same-origin POST /api checks the demo role and action. No document
              text is sent. If a permission check fails, the action is denied.
              Review the record in the same tab and re-enter your demo role to
              retry.
            </p>
            <h2>03 / From competition to showcase</h2>
            <p>
              The competition build could send allowlisted synthetic data to
              TokenHarbor for proposed changes. That integration has been
              removed. The showcase runs local rules and templates without an
              inference provider. The <a href="/audit">audit page</a> separates
              current session events from the original evaluation results.
            </p>
          </article>
        </>
      )}
    </div>
  );
}
function Privacy() {
  return (
    <article>
      <h2>Storage, transfer &amp; deletion</h2>
      <p>
        Use fictional data only. Browser: sessionStorage in this tab, two-hour
        expiry on access. Reload the main workspace for recovery. Resettable
        examples restart on entry. Delete demo clears this tab’s records.
        Closing a tab usually clears data, but browser restore may retain it.
        Exported packets are separate local files; delete them manually. No
        database, account recovery or cross-device sync.
      </p>
      <p>
        Vercel serves the app and API; infrastructure may retain request
        metadata such as IP and routing logs. The showcase does not contact an
        AI provider. The Final used synthetic examples for six historical
        provider calls. Processing locations and retention for those calls and
        platform logs are unverified. Browser deletion does not erase
        third-party records. No real data pending contractual and transfer
        review.
      </p>
    </article>
  );
}
function Pitch() {
  return (
    <>
      <h1>{tagline}</h1>
      <a className="btn" href="/demo-user">
        Open the sample opportunity
      </a>
      <article>
        <small>Projection · all figures below · USD</small>
        <h2>Sell to the nonprofit director</h2>
        <p>
          Replace spreadsheet coordination. Saving 3.5 hours × 48 bids ×
          $35/hour returns $5,880/year against Team at $4,000/year. Network
          costs $12,000/year for multi-program teams. No customers or revenue
          claimed.
        </p>
        <h3>Projection · annual economics, not cumulative</h3>
        <p>
          10% churn on opening accounts. Even changes: organization-years =
          (open + close) / 2. Network share of paid organization-years: 0%, 50%,
          then 75%. Inference + hosting + support per organization-year: $200 +
          $200 + $800 = $1,200 in Y1–2; $300 + $300 + $900 = $1,500 thereafter.
        </p>
        {[
          [0, 0, 100, 100, 50, 4000],
          [100, 10, 810, 900, 500, 8000],
          [900, 90, 2290, 3100, 2000, 10000],
          [3100, 310, 4610, 7400, 5250, 10000],
          [7400, 740, 5940, 12600, 10000, 10000],
        ].map(([o, c, n, end, avg, price], i) => {
          const f = (n: number) => n.toLocaleString("en-US"),
            cost = avg * (i < 2 ? 1200 : 1500);
          return (
            <div className="line" key={i}>
              <small>Projection · Y{i + 1}</small>
              <p>
                {f(o)} open − {f(c)} churn + {f(n)} new = {f(end)} close
              </p>
              <p>
                {f(avg)} × ${f(price)} ={" "}
                <strong>${f(avg * price)} revenue</strong> − ${f(cost)} delivery
                = ${f(avg * price - cost)} gross contribution, not profit.
              </p>
            </div>
          );
        })}
      </article>
      <article>
        <small>Projection · acquisition &amp; capacity</small>
        <h2>First 100 distinct paying organizations</h2>
        <p>
          50 selling weeks × (24 qualified opt-ins/week from partnerships-led
          nonprofit workshops + 16 from founder-led bid-consultant referrals).
          Deduplicate by organization. 2,000 leads × 25% = 500 demos × 40% = 200
          pilots × 50% = 100 paid. Track source, consent, conversion, support
          hours and renewals weekly.
        </p>
        <p>
          At 5% conversion, Y2–5 need 16,200 / 45,800 / 92,200 / 118,800
          qualified leads. Y5 needs 198 productive partners × 600/year and about
          50 support specialists × 200 average accounts. Halve Y5 conversion
          alone: 2,970 new, 9,630 close, 8,515 average, $85.15M annual revenue.
          Pause expansion below 90% renewal or above service cost plan.
        </p>
      </article>
      <article>
        <small>Projection · market plans, not current compliance</small>
        <h2>From Dhaka to regional partners</h2>
        <p>
          Education nonprofit pilot: English with Bangla onboarding, planned BDT
          invoicing and low-bandwidth text. Across Bangladesh: regional
          associations, Bangla clause review, local payment providers and
          records/privacy review.
        </p>
        <p>
          UK · English / GBP, UK GDPR and Data Protection Act 2018, London
          hosting, UK dates.
        </p>
        <p>
          Singapore · English / SGD, PDPA transfer review, Singapore hosting,
          local tender templates.
        </p>
        <p>
          Kenya · English and Swahili / KES, Data Protection Act 2019, proposed
          Nairobi hosting, offline-friendly review packets.
        </p>
        <p>
          Before real data in any market, verify processing regions, contracts,
          transfer basis and retention.
        </p>
      </article>
      <Launch />
    </>
  );
}
