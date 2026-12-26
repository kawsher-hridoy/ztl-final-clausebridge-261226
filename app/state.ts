import { sample, type Bid, type Role, stage } from "../domain";
export type Entry = {
  actionId: string;
  time: string;
  actor: Role;
  object: string;
  revision: number;
  before: string;
  after: string;
  reason: string;
  mode: string;
  model: string;
  latency: number;
  result: string;
};
export type Store = {
  b: Bid;
  bids: Record<string, Bid>;
  role: Role;
  days: number;
  events: Entry[];
  loaded: boolean;
  at: number;
  stamp: string;
  undo: number | null;
};
export const fresh = (c: string): Store => ({
  b: sample(0, c),
  bids: {},
  role: "proposer",
  days: 5,
  events: [],
  loaded: c !== "f1",
  at: Date.now(),
  stamp: "",
  undo: null,
});
export const key = (c: string) => "cb:3:" + c;
export function read(c: string) {
  const raw = sessionStorage.getItem(key(c));
  if (raw) {
    const s = JSON.parse(raw) as Store;
    if (Date.now() - s.at < 7200000) return s;
    sessionStorage.removeItem(key(c));
  }
  return null;
}
export function persist(s: Store, c: string) {
  const old = read(c);
  if ((old?.stamp || "") !== s.stamp || Date.now() - s.at >= 7200000)
    throw Error("Session expired or stale. Reload to start again.");
  s.stamp = crypto.randomUUID();
  sessionStorage.setItem(key(c), JSON.stringify(s));
}
export function event(
  s: Store,
  object: string,
  reason: string,
  before: string,
  after = stage(s.b),
  result = "Saved",
  latency = 0,
  mode = "Rules",
  model = "",
) {
  s.events.unshift({
    actionId: crypto.randomUUID(),
    time: new Date().toISOString(),
    actor: s.role,
    object: s.b.id + " · " + object,
    revision: s.b.revision,
    before,
    after,
    reason,
    mode,
    model,
    latency,
    result,
  });
  s.events.length = Math.min(300, s.events.length);
}
export async function postAPI(role: Role, action: string, extra: object = {}) {
  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, action, ...extra }),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.message || "Request failed. Try again.");
  return data;
}
