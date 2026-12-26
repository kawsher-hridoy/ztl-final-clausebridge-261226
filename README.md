# ClauseBridge

[Live demo](https://ztl-final-clausebridge-261226.vercel.app) · [Independent examples](https://ztl-final-clausebridge-261226.vercel.app/features) · [Verification record](https://ztl-final-clausebridge-261226.vercel.app/audit)

OpenAI Codex project for AI Grant & RFP Response Automation Platform. Trace solicitation clauses to applicant evidence, draft a cited response, check weighted readiness and record a human decision. The supplied RFP uses fictional rules, not actual procurement guidance.

## Local

Use Node 22. `npm ci`, `npm run dev` or `npm run build && npm start`. Run `npx tsc --noEmit` and `npm test`. Open `/app` in one tab and `/features` for isolated examples. No secret is needed for Rules or Template mode.

## Limits

Use synthetic text only. No accounts, authenticated collaboration, payments, external filing, OCR or compliance certification. The main workspace lives in browser session storage for two hours on access; examples restart on entry. Roles simulate permissions, not identity. Coverage is not probability of success. Review every extracted span and every claim. Check `/security`, `/data` and `/architecture` before testing. Do not commit environment files or output logs.

## Optional inference

`TOKENHARBOR_API_KEY` is server-only. Public inference stays off unless a deployment owner has authorized the spend and explicitly configures `CLAUSEBRIDGE_PUBLIC_AI_BUDGET` as `authorized`. Session and per-instance counters are not a global quota; add centralized cost controls before enabling public inference. Only allowlisted samples can be reconstructed. The public demo defaults to local rules and templates. Evaluation uses fixed synthetic probes, isolated from ordinary user actions. No model training or outside builder delegation.
