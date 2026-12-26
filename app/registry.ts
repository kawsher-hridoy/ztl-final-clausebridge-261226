export const claims =
  `F1. Import an opportunity | Where: /app?case=f1 | Do: Click “Load sample opportunity” | See: SYNTH-RFP-001, active V2, original and revised deadlines, 15 Feb 2027 23:00 Dhaka and the fictional source.
F2. Extract requirements | Where: /app?case=f2 | Do: Click “Extract requirements” on the loaded RFP | See: Eight mandatory rows R01–R08 with exact C01–C08 quotes, evidence states and Review required.
F3. Test the match rule | Where: /app?case=f3 | Do: Click “Set match to USD 19,999” | See: 20.0000% → 19.9992%, R03 Met → Missing, readiness 68.8% → 56.3% and no submission.
F4. Generate a response | Where: /app?case=f4 | Do: Click “Draft response” | See: Editable cited sections including 120 learners and 80% completion linked to R04/C04/E04, an R07 evidence gap, generation mode and Human review required.
F5. Explain a blocker | Where: /app?case=f5 | Do: Click “Why R07?” | See: 68.8%, the eight-row calculation, C07 and an explanation that the missing signed partner letter blocks approval.
F6. Request a revision | Where: /app?case=f6 | Do: Click “Review as reviewer” then “Request alternative format” | See: A reviewer comment on R05 assigned to the proposer, Changes requested and an audit event; R05 remains Partial.
F7. Track submission | Where: /app?case=f7 | Do: On the fully evidenced, internally approved sample click “Record demo receipt” | See: Submitted (manual demo record), DEMO-REC-001, timestamp and “Nothing sent to issuer”.
F8. Change a reminder | Where: /admin?case=f8 | Do: Click “Enter admin demo”, then “Apply 3 days” with the prefilled reason, then “View event” | See: Reminder changes from 10 to 12 Feb 2027 at 23:00 Dhaka; /audit shows admin, demo review timing, 5 → 3 days, timestamp and Undo.`.split(
    "\n",
  );
export const live = "https://ztl-final-clausebridge-261226.vercel.app",
  repo = "https://github.com/kawsher-hridoy/ztl-final-clausebridge-261226";
export const tagline =
  "Turn a solicitation into an evidence-linked, review-ready proposal.";
export const post =
  "Proposal teams: turn a public RFP into a cited checklist and editable draft with ClauseBridge. Try the fictional Dhaka bid. Change the match by one dollar and see why approval stops. Nothing is filed. We welcome pilot feedback from nonprofit proposal teams.";
