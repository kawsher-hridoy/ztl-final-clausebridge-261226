import { NextRequest, NextResponse } from "next/server";
import { exact } from "../../model";
const allowed: Record<string, string[]> = {
  proposer: ["edit", "request", "receipt", "import", "extract", "draft"],
  reviewer: ["approve", "comment", "resolve"],
  admin: ["setting", "undo"],
};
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
    if (action === "role" && !exact(body, "action,role"))
      return fail("Unexpected role fields");
    if (action === "role" && exact(body, "action,role")) {
      const res = NextResponse.json({ role });
      res.cookies.set("cb-role", role, opts);
      return res;
    }
    if (
      req.cookies.get("cb-role")?.value !== role ||
      !allowed[role].includes(action)
    )
      return fail("Permission denied. Re-enter your demo role.", 403);
    if (action === "extract" || action === "draft") {
      // Old clients get an explicit sunset response, never a provider call.
      return fail(
        "Live AI has retired. Use the local rules and draft templates.",
        410,
      );
    }
    if (!exact(body, "action,role")) return fail("Unexpected fields");
    return NextResponse.json({ ok: true });
  } catch {
    return fail("Unreadable request");
  }
}
