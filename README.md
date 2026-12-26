<h1 align="center">
  <a href="https://ztl-final-clausebridge-261226.vercel.app/"><img src="docs/images/clausebridge.svg" width="100%" alt="ClauseBridge — Zero to Launch Winner 2026, International AI Builders Congress"></a>
</h1>

<h3 align="center">Turn a solicitation into an evidence-linked, review-ready proposal.</h3>

<p align="center">
  <a href="https://ztl-final-clausebridge-261226.vercel.app/"><b>Open the showcase</b></a> ·
  <a href="https://ztl-final-clausebridge-261226.vercel.app/features">Try eight workflows</a> ·
  <a href="https://ztl-final-clausebridge-261226.vercel.app/audit">View test results</a> ·
  <a href="https://github.com/kawsher-hridoy/ztl-final-clausebridge-261226/tree/zero-to-launch-winning-submission">Winning submission</a>
</p>

**ClauseBridge** helps proposal teams check grants, requests for proposals (RFPs) and tenders before a reviewer signs off. It puts each requirement next to the issuer’s exact words, the applicant’s evidence and the paragraph that uses it. When a claim lacks support, the reviewer can see what’s missing and send it back.

> [!NOTE]
> **This is the post-competition showcase.** Live AI is retired. You can still extract requirements with local rules, draft with editable templates, change evidence and complete a review. No account, payment or API key is needed. Use fictional data only.

<p align="center">
  <a href="https://ztl-final-clausebridge-261226.vercel.app/app?case=f4"><img src="docs/images/workspace.png" width="74%" alt="Desktop workspace showing a cited draft, revised deadline, 68.8% coverage and missing partner letter"></a>
  <a href="https://ztl-final-clausebridge-261226.vercel.app/app?case=f3"><img src="docs/images/mobile.png" width="23.6%" alt="Phone layout after a one-dollar match reduction lowers coverage to 56.3%"></a>
</p>

## Why I built it

A proposal lead at a Dhaka education nonprofit has a revised deadline in one document, a budget in a spreadsheet and a draft that says a partner letter is attached. **The issuer’s instruction to include a signed letter is not proof that the applicant has one.** A polished paragraph can hide that difference.

In the fictional *Community Digital Skills* bid, ClauseBridge keeps the letter requirement (`C07`), the review row (`R07`) and the missing evidence (`E07`) separate. A reviewer can trace the gap to its source. A proposer can correct it. Editing the bid invalidates the previous sign-off.

## Try the one-dollar test

[Open the budget example](https://ztl-final-clausebridge-261226.vercel.app/app?case=f3) and click **Set match to USD 19,999**. The fictional issuer requires the applicant to fund at least 20% of the **total** project budget. The request stays at $80,000.

| Applicant match | Total budget | Match share | R03 | Evidence coverage |
| ---: | ---: | ---: | :--- | ---: |
| $20,000 | $100,000 | 20.0000% | Met | 68.8% |
| $19,999 | $99,999 | 19.9992% | Missing | 56.3% |

Both shares look like 20% if rounded to one decimal. ClauseBridge compares integer cents **before** rounding: `5 × match ≥ request + match`. It also checks the $100,000 request cap. Restore the dollar to recover the budget row. The missing attachments still block approval.

<details>
<summary><b>See the budget row and how the score is calculated</b></summary>

![Budget requirement R03 with the exact issuer clause, verified amounts and editable budget inputs](docs/images/matrix.png)

Each mandatory row earns **1** for Met, **0.5** for Partial or **0** for Missing, Unknown or Conflict. Advisory rows are excluded. Five met rows and one partial across eight mandatory rows give `5.5 ÷ 8 = 68.75%`, displayed as **68.8%**. Losing R03 gives `4.5 ÷ 8 = 56.25%`, displayed as **56.3%**. With no mandatory rows, the score is **Unscored**.

Coverage measures the evidence recorded in the workspace. It does not certify compliance, determine eligibility or predict a win.

</details>

## How a proposal moves through review

```mermaid
flowchart LR
    A[Import text] --> B[Check requirements]
    B --> C[Draft with citations]
    C --> D{Human review}
    D -->|Changes requested| B
    D -->|Approved| E[Record receipt]
```

1. **Import and verify.** Choose the RFP, grant or tender sample, paste text or open a UTF-8 `.txt` file up to 12,000 characters. Check the active version and deadline. The example RFP’s second version moves the deadline from 10 to 15 February 2027.
2. **Build the matrix.** Review mandatory and advisory clauses, add missed requirements and map applicant facts. Flag conflicting terms for human clarification.
3. **Draft and trace.** Generate an editable response from the mapped facts. Select a citation to highlight the source. Here, the issuer asks for measurable targets; the applicant supplies **120 learners** and **80% completion**.

[![Draft section R04 beside highlighted clause C04 and verified evidence E04](docs/images/citation.png)](https://ztl-final-clausebridge-261226.vercel.app/app?case=f4)

4. **Review the current revision.** Switch between proposer and reviewer, assign changes, confirm corrections or exchange a JSON packet of review notes. Approval requires verified mandatory evidence, a reviewed draft, a valid deadline and no unresolved changes.
5. **Record the outcome.** After approval, the proposer can record a simulated receipt. ClauseBridge never files anything with an issuer. The admin role manages reminders, not approvals.

### Eight independent demos

Each link starts with its own resettable example. For a continuous walkthrough, stay in the [main workspace](https://ztl-final-clausebridge-261226.vercel.app/app) in one tab.

| Demo | What to try |
| :--- | :--- |
| [01 · Import](https://ztl-final-clausebridge-261226.vercel.app/app?case=f1) | Load the sample and compare the original deadline with the active revision. |
| [02 · Extract](https://ztl-final-clausebridge-261226.vercel.app/app?case=f2) | Find eight mandatory rows and their original quotes. |
| [03 · Budget](https://ztl-final-clausebridge-261226.vercel.app/app?case=f3) | Reduce the match by one dollar, then restore it. |
| [04 · Draft](https://ztl-final-clausebridge-261226.vercel.app/app?case=f4) | Generate a response and trace `R04` to `C04` and `E04`. |
| [05 · Explain](https://ztl-final-clausebridge-261226.vercel.app/app?case=f5) | Select **Why R07?** to see the score and the missing partner letter. |
| [06 · Collaborate](https://ztl-final-clausebridge-261226.vercel.app/app?case=f6) | Request an accessible alternative format as the reviewer. |
| [07 · Track](https://ztl-final-clausebridge-261226.vercel.app/app?case=f7) | Record a demo receipt for an already approved revision. |
| [08 · Admin](https://ztl-final-clausebridge-261226.vercel.app/admin?case=f8) | Move a reminder from five days to three, inspect the event and undo it. |

## 🏆 Zero to Launch · 2026

<img align="right" width="134" src="docs/images/zero-to-launch.png" alt="The AI Builders Congress trophy marked Winner, Zero to Launch">

**Winner · International AI Builders Congress**<br>26 December 2026 · Daffodil International University, Ashulia, Bangladesh

I chose **AI Grant & RFP Response Automation Platform** from ten Final challenges. Each finalist had **60 minutes**, one locked challenge and one builder. I used a single Master Prompt with **OpenAI Codex** to build, test and deploy ClauseBridge.

**The selected brief**

> A proposal intelligence system that ingests RFPs, grants, and tenders; extracts compliance requirements; auto-generates proposal drafts; manages collaboration; scores readiness; and tracks submission workflows. Global solution.

[Original winning code](https://github.com/kawsher-hridoy/ztl-final-clausebridge-261226/tree/zero-to-launch-winning-submission) · [Final commit `3e9991a`](https://github.com/kawsher-hridoy/ztl-final-clausebridge-261226/commit/3e9991aef281a8c2570d3339d3567bde4cd0fd38) · [Project record](https://ztl-final-clausebridge-261226.vercel.app/project)

<br clear="right">

<details>
<summary><b>All ten Final challenges</b></summary>

*“Choose one challenge to build for the next 60 minutes. This choice is final and cannot be changed.”*

1. **AI Probate & Estate Administration Platform**<br>A workflow automation platform for probate attorneys, executors, and estate administrators that manages court filings, beneficiary communications, asset tracking, inheritance distribution, AI-generated legal summaries, timeline monitoring, and document automation. The system reduces manual coordination across courts, law firms, banks, and families.
2. **AI Construction Compliance & Permit Tracker**<br>A centralized construction operations platform that automates permit tracking, municipality approvals, OSHA compliance, inspection scheduling, subcontractor documentation, AI risk detection, and project milestone reporting. The system acts as a compliance control tower for contractors. All must be United States organizations.
3. **AI Healthcare Prior Authorization Copilot**<br>An AI-assisted healthcare workflow system that automates insurance prior authorization requests, clinical documentation validation, eligibility checks, payer communication, denial prediction, and escalation workflows. Starts with United States, then optionally global.
4. **AI Grant & RFP Response Automation Platform — selected**<br>A proposal intelligence system that ingests RFPs, grants, and tenders; extracts compliance requirements; auto-generates proposal drafts; manages collaboration; scores readiness; and tracks submission workflows. Global solution.
5. **AI HOA & Property Violation Management System**<br>A smart property governance platform for HOAs and municipalities that automates inspection workflows, resident notices, fine management, compliance tracking, visual evidence capture, and AI-based violation detection.
6. **AI SMB Cybersecurity Compliance Copilot**<br>A lightweight compliance automation platform helping SMBs achieve SOC2, HIPAA, GDPR, CMMC, ISO27001, and cyber insurance readiness through AI-assisted evidence collection, policy generation, audit preparation, and monitoring.
7. **AI Insurance Claim Documentation Assistant**<br>An AI-driven claims operations platform that automates claim intake, damage evidence processing, OCR extraction, AI-generated summaries, adjuster workflows, fraud indicators, and insurer communication management.
8. **AI School Workforce & Skills Alignment Platform**<br>A workforce intelligence platform that aligns educational programs with real-time labor market demand using employer requirements, skills mapping, AI career coaching, curriculum analytics, and graduate outcome tracking.
9. **AI Vendor Risk & Procurement Intelligence Platform**<br>A procurement governance platform that automates vendor onboarding, third-party risk assessments, compliance questionnaires, contract intelligence, AI risk scoring, renewal tracking, and supplier analytics.
10. **AI Immigration Case Workflow System**<br>A legal workflow platform for immigration attorneys and visa consultants that automates case management, deadline tracking, evidence organization, AI interview preparation, multilingual client communication, and form generation.

</details>

## Engineering and verification

<kbd>Next.js 16</kbd> &nbsp; <kbd>React 19</kbd> &nbsp; <kbd>TypeScript</kbd> &nbsp; <kbd>Node.js 22</kbd> &nbsp; <kbd>CSS</kbd> &nbsp; <kbd>Vercel</kbd>

| Boundary | What happens there |
| :--- | :--- |
| Browser | Local English-language rules, editable templates, cent-accurate comparisons and revision checks. Documents and drafts stay in tab-scoped `sessionStorage`. |
| Server | Same-origin `POST /api` checks demo actions against an HttpOnly role cookie. Roles are switchable for demonstration, not authenticated identities. |
| AI | The competition version used allowlisted synthetic inputs and checked structured suggestions. The showcase has no inference integration. The AI controls reopen the showcase notice. The server returns `410 Gone` for authorized requests to the retired actions. |

The winning build passed **23 local checks** and **53 browser checks**: 16 feature runs, 26 route and viewport checks, and 11 workflow and editor checks. The [competition audit](https://ztl-final-clausebridge-261226.vercel.app/audit) separates these results from activity in your tab.

**What the AI missed:** Five of six historical model checks passed. The model quoted two conflicting budget caps correctly but failed to flag both. The local rules detected the conflict and blocked approval. This is why a model suggestion could never approve a bid.

**Limits:** Use fictional text only. No PDF/OCR, database, authenticated collaboration, email, payment or external filing. Session records expire after two hours on access. **Delete demo** clears this tab’s records, not downloaded packets. The fictional deadline checks use 1 February 2027 at 12:00 UTC; audit events use actual UTC.

[Architecture](https://ztl-final-clausebridge-261226.vercel.app/architecture) · [Data and deletion](https://ztl-final-clausebridge-261226.vercel.app/data) · [Security](https://ztl-final-clausebridge-261226.vercel.app/security) · [Presentation](https://ztl-final-clausebridge-261226.vercel.app/presentation) · [Business projections](https://ztl-final-clausebridge-261226.vercel.app/pitchdeck)

## Run locally

With Node.js 22.13 or newer in the 22.x line and npm installed:

```sh
git clone https://github.com/kawsher-hridoy/ztl-final-clausebridge-261226.git
cd ztl-final-clausebridge-261226
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No `.env` file, database or provider credentials are required. For a production-style run, stop the development server first.

```sh
npx tsc --noEmit
npm test
npm run build
npm start
```

<details>
<summary><b>Run the browser checks with Google Chrome</b></summary>

Keep `npm start` running. In another terminal, install the optional Playwright runner without changing the lockfile. The checks use fresh Chrome contexts and require no AI access.

```sh
npm install --no-save --package-lock=false @playwright/cli@0.1.26
node --experimental-strip-types tests/showcase.mjs
node --experimental-strip-types tests/check.mjs
node --experimental-strip-types tests/routes.mjs
node --experimental-strip-types tests/flow.mjs
node --experimental-strip-types tests/edit.mjs
```

Each runner accepts an optional origin, such as `http://localhost:3000`, as its first argument. If using an existing CLI installation, `PLAYWRIGHT_CORE_ENTRY` can point to its absolute `playwright-core/index.mjs` path. Screenshots and temporary output stay in the ignored `scratch/` directory.

</details>

---

Created by [@kawsher-hridoy](https://github.com/kawsher-hridoy) for Zero to Launch 2026. The competition build is preserved in Git; `main` contains the public showcase.
