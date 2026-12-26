import { browser, url, enterShowcase } from "./chrome.mjs";
import assert from "node:assert/strict";
const p = await browser.newPage({ viewport: { width: 360, height: 780 } });
p.setDefaultTimeout(9000);
let errors = 0;
p.on("pageerror", (e) => {
  errors++;
  console.log("Error", e.message.slice(0, 100));
});
p.on("console", (e) => {
  if (e.type() === "error") {
    errors++;
    console.log("console", e.text().slice(0, 100));
  }
});
async function click(name) {
  await p.getByRole("button", { name, exact: true }).first().click();
  await p.locator("fieldset:not([disabled])").waitFor();
}
async function goto(v) {
  await p.goto(url + v);
  await p.locator("fieldset").waitFor();
  await p.waitForLoadState("networkidle");
}
async function has(v) {
  await p.getByText(v, { exact: false }).first().waitFor();
}
const run = async (name, fn) => {
  try {
    await fn();
    console.log("PASS", name);
  } catch (e) {
    console.log(
      "FAIL",
      name,
      e.message.slice(0, 320),
      (
        await p
          .locator("[role=status]")
          .first()
          .textContent()
          .catch(() => "")
      )?.slice(0, 120),
    );
    process.exitCode = 1;
  }
};
await run("approval and receipt", async () => {
  await goto("/app");
  await enterShowcase(p);
  await click("Reset example");
  await click("Add large-print workbook");
  await click("Add signed partner letter");
  await click("Add signed budget");
  await has("100.0%");
  await click("Draft response");
  await click("I reviewed the draft · Request review");
  await click("Review as reviewer");
  await click("Approve current revision");
  await has("Approved to submit");
  await click("Return to proposer");
  await click("Record demo receipt");
  await has("DEMO-REC-001");
  await p.reload();
  await has("Nothing sent to issuer");
});
await run("reviewer confirmation", async () => {
  await goto("/app?case=f6");
  await click("Review as reviewer");
  await click("Request alternative format");
  await click("Confirm correction");
  await has("Correct and verify evidence first");
  await click("Return to proposer");
  await click("Add large-print workbook");
  await click("reviewer");
  await click("Confirm correction");
  await has("Resolved");
});
await run("retired AI explains the showcase and preserves edits", async () => {
  await goto("/app?case=f4");
  await click("Draft response");
  const section = p.getByLabel("R04 response");
  const before = (await section.inputValue()) + " Unsaved local note.";
  await section.fill(before);
  const dialog = p.getByRole("dialog");
  const requests = [];
  const observe = (r) => requests.push(r.method());
  p.on("request", observe);
  for (const name of ["AI extract", "AI draft"]) {
    const trigger = p.getByRole("button", { name, exact: true });
    await trigger.click();
    await dialog.waitFor();
    assert.match(
      await dialog.innerText(),
      /live AI extraction and drafting are turned off/i,
    );
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert(await trigger.evaluate((e) => document.activeElement === e));
    assert.equal(await section.inputValue(), before);
  }
  p.off("request", observe);
  assert.deepEqual(requests, []);
  await click("Discard unsaved edit");
});
await run("packet preview and import", async () => {
  await goto("/app?case=f3");
  await p.getByText("Asynchronous review packet").click();
  await click("Export review packet");
  await click("Preview notes");
  await click("Import notes only");
  await has("Notes imported. Changes requested.");
});
await run("grant tender edits isolated", async () => {
  await goto("/app");
  await click("Reset example");
  for (const [key, quote] of [
    ["Grant · GRANT-02", "Applicants must attach a green policy."],
    ["Tender · TENDER-03", "Bidders shall submit a red price schedule in GBP."],
  ]) {
    if (!(await p.locator(".intake").evaluate((e) => e.open)))
      await p.locator(".intake summary").click();
    await click(key);
    if (!(await p.locator(".intake").evaluate((e) => e.open)))
      await p.locator(".intake summary").click();
    await p.getByLabel("Source text").fill(quote);
    await click("Extract local copy");
    await click("Draft response");
    assert((await p.getByLabel("R01 response").inputValue()).includes(quote));
    assert.equal(await p.locator(".matrix").count(), 1);
  }
  if (!(await p.locator(".intake").evaluate((e) => e.open)))
    await p.locator(".intake summary").click();
  await click("RFP · SYNTH-RFP-001");
  await has("68.8%");
  assert.equal(await p.locator(".matrix").count(), 8);
});
await run("reset clears case only", async () => {
  await goto("/app?case=f3");
  await click("Set match to USD 19,999");
  await click("Reset example");
  await has("68.8%");
  await goto("/app");
  await has("68.8%");
});
await run("admin shared reminder", async () => {
  await goto("/demo-admin");
  await click("Apply 3 days");
  await goto("/app");
  await has("12 Feb 2027 23:00 Dhaka");
  await goto("/audit");
  await click("Undo");
  await goto("/app");
  await has("10 Feb 2027 23:00 Dhaka");
});
await run("forged role POST and body validation", async () => {
  const send = async (data) =>
    p.request.post(url + "/api", { headers: { origin: url }, data });
  for (const [role, action] of [
    ["proposer", "approve"],
    ["reviewer", "setting"],
    ["admin", "approve"],
  ]) {
    assert.equal((await send({ action: "role", role })).status(), 200);
    const before = await p.evaluate(() => JSON.stringify(sessionStorage));
    assert.equal((await send({ role, action })).status(), 403);
    assert.equal(
      await p.evaluate(() => JSON.stringify(sessionStorage)),
      before,
    );
  }
  assert.equal(
    (await send({ action: "role", role: "admin", approval: true })).status(),
    400,
  );
  assert.equal(
    (
      await p.request.post(url + "/api", {
        headers: { origin: "https://example.org" },
        data: { role: "proposer", action: "role" },
      })
    ).status(),
    403,
  );
});
console.log("unexpected errors", errors);
if (errors) process.exitCode = 1;
await browser.close();
