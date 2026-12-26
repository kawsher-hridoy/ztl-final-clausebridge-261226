# ClauseBridge

[Live demo](https://ztl-final-clausebridge-261226.vercel.app) · [Independent examples](https://ztl-final-clausebridge-261226.vercel.app/features) · [Verification record](https://ztl-final-clausebridge-261226.vercel.app/audit)

OpenAI Codex project for AI Grant & RFP Response Automation Platform. Trace solicitation clauses to applicant evidence, draft a cited response, check weighted readiness and record a human decision. The supplied RFP uses fictional rules, not actual procurement guidance.

## Local

Use Node 22. `npm ci`, `npm run dev` or `npm run build && npm start`. Run `npx tsc --noEmit` and `npm test`. Open `/app` in one tab and `/features` for isolated examples. No secret is needed for Rules or Template mode.

## Limits

Use synthetic text only. No accounts, authenticated collaboration, payments, external filing, OCR or compliance certification. The main workspace lives in browser session storage for two hours on access; examples restart on entry. Roles simulate permissions, not identity. Coverage is not probability of success. Review every extracted span and every claim. Check `/security`, `/data` and `/architecture` before testing. Do not commit environment files or output logs.

## Optional inference

`TOKENHARBOR_API_KEY` is server-only. Public inference stays off unless a deployment owner has authorized the spend and explicitly configures `CLAUSEBRIDGE_PUBLIC_AI_BUDGET` as `authorized`. Session and per-instance counters are not a global quota; add centralized cost controls before enabling public inference. Only allowlisted samples can be reconstructed. The public demo defaults to local rules and templates. Evaluation uses fixed synthetic probes, isolated from ordinary user actions. No model training or outside builder delegation.

## Browser verification

With Google Chrome and a separate installation of `@playwright/cli@0.1.26`, point `PLAYWRIGHT_CORE_ENTRY` to its `playwright-core/index.mjs` if that package isn't already on the module path. Use a clean browser against your own `npm start` instance. Keep public inference **off** so the fallback check cannot spend provider credits. Browser runners accept an optional origin; default is `http://localhost:3000`.

```sh
node --experimental-strip-types tests/check.mjs   # F8 first, then shuffled independent features
node --experimental-strip-types tests/routes.mjs  # initial + refresh at both widths
node --experimental-strip-types tests/flow.mjs    # role denials, packets and signoff
node --experimental-strip-types tests/edit.mjs    # UTF-8, stale drafts, conflict and deletion
```

The six historical live calls are documented at `/audit`. The evaluator in `tests/evaluation.ts` is not a public route or part of `npm test`. No additional AI calls are required to reproduce the rules tests. A single paired comparison is not evidence of population fairness. The live model failed to flag both conflicting caps; deterministic checks remain necessary.
