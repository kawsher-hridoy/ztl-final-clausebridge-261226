import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { exact, validated, model } from "../../model";
import { context, provider } from "./provider";
const allowed: Record<string, string[]> = {
  proposer: ["edit", "request", "receipt", "import", "extract", "draft"],
  reviewer: ["approve", "comment", "resolve"],
  admin: ["setting", "undo"],
};
const sessions = new Map<string, { calls: number; until: number }>();
let period = 0,
  total = 0;
const opts = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 7200,
  path: "/",
};
export async function POST(req: NextRequest) {
  const fail = (message: string, status = 400) =>
    NextResponse.json({ message }, { status });
  const host = req.headers.get("host");
  const origin = `${host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? "http" : "https"}://${host}`;
  if (
    !host ||
    req.headers.get("origin") !== origin ||
    !/^application\/json(;|$)/i.test(req.headers.get("content-type") || "")
  )
    return fail("Origin or type denied", 403);
  try {
    if (Number(req.headers.get("content-length")) > 1024)
      return fail("Too large", 413);
    const raw = await req.text();
    if (raw.length > 1024) return fail("Too large", 413);
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body))
      return fail("Invalid payload");
    const { action, role } = body;
    if (
      typeof role !== "string" ||
      !Object.hasOwn(allowed, role) ||
      typeof action !== "string"
    )
      return fail("Invalid role or action");
    const id = req.cookies.get("cb-session")?.value;
    if (action === "role" && !exact(body, "action,role"))
      return fail("Unexpected role fields");
    if (action === "role" && exact(body, "action,role")) {
      const res = NextResponse.json({ role });
      res.cookies.set("cb-role", role, opts);
      if (!id) res.cookies.set("cb-session", randomUUID(), opts);
      return res;
    }
    if (
      req.cookies.get("cb-role")?.value !== role ||
      !allowed[role].includes(action)
    )
      return fail("Permission denied. Re-enter your demo role.", 403);
    if (action === "extract" || action === "draft") {
      const { index, mask, lower, revision, consent } = body,
        now = Date.now();
      const fallback = (message: string) =>
        NextResponse.json({
          unavailable:
            message + ". Local Rules and Template — not AI remain available.",
        });
      if (!id || !Number.isInteger(index) || index < 0)
        return fail("Invalid session or input");
      if (
        !exact(body, "action,role,index,mask,lower,revision,consent") ||
        index > 2 ||
        !Number.isInteger(mask) ||
        mask < 0 ||
        mask > 7 ||
        typeof lower !== "boolean" ||
        (index !== 0 && (mask || lower)) ||
        !Number.isSafeInteger(revision) ||
        revision < 1 ||
        consent !== true
      )
        return fail("Only approved synthetic inputs allowed");
      if (!process.env.TOKENHARBOR_API_KEY)
        return fallback("Missing provider key");
      if (process.env.CLAUSEBRIDGE_PUBLIC_AI_BUDGET !== "authorized")
        return fallback(
          "Public AI calls disabled: no ongoing budget authorized",
        );
      if (now - period > 60000) {
        total = 0;
        period = now;
        for (const [k, v] of sessions) if (v.until < now) sessions.delete(k);
      }
      const session = sessions.get(id) || { calls: 0, until: now + 7200000 };
      if (session.calls >= 3 || total >= 9)
        return fallback("Session or instance quota reached");
      total++;
      session.calls++;
      sessions.set(id, session);
      try {
        const ctx = context(index, mask, lower),
          result = await provider(action, ctx);
        if (!validated(result, action, ctx))
          return fallback("Invalid or unsupported model output rejected");
        return NextResponse.json({
          result,
          model,
          revision,
          version: ctx.version,
        });
      } catch (e) {
        return fallback(e instanceof Error ? e.message : "Model unavailable");
      }
    }
    if (!exact(body, "action,role")) return fail("Unexpected fields");
    return NextResponse.json({ ok: true });
  } catch {
    return fail("Unreadable request");
  }
}
