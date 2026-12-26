import { browser, url, enterShowcase } from "./chrome.mjs";
import assert from "node:assert/strict";
import { quotes } from "../domain.ts";
import { claims } from "../app/registry.ts";
let failed = 0;
const jobs = process.argv.slice(3).map(Number);
const widths = [1366, 360];
async function check(w, i) {
  const page = await browser.newPage({
    viewport: { width: w, height: w === 360 ? 780 : 900 },
  });
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 90)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 90));
  });
  const click = async (name) => {
    await page.getByRole("button", { name, exact: true }).first().click();
    await page.locator("fieldset:not([disabled])").first().waitFor();
  };
  const text = async () =>
    (await page.locator("body").innerText()).replace(/\s+/g, " ");
  async function has(...x) {
    const v = await text();
    for (const t of x)
      assert(
        v.toLowerCase().includes(t.toLowerCase()),
        "missing " + t + " in " + v.slice(0, 350),
      );
  }
  try {
    const path = claims[i - 1].split("Where: ")[1].split(" |")[0];
    await page.goto(url + path);
    await enterShowcase(page);
    await page.locator("fieldset").waitFor();
    await page.waitForLoadState("networkidle");
    switch (i) {
      case 8:
        await has("10 Feb 2027 23:00 Dhaka");
        await click("Enter admin demo");
        await click("Apply 3 days");
        await has("12 Feb 2027 23:00 Dhaka");
        await page.getByText("View event", { exact: true }).click();
        await page.getByRole("button", { name: "Undo" }).waitFor();
        await has("admin", "demo review timing", "5 → 3 days", "UTC");
        await click("Undo");
        await has("3 → 5 days");
        break;
      case 1:
        await click("Load sample opportunity");
        await has(
          "SYNTH-RFP-001",
          "active V2",
          "10 Feb 2027 17:00 UTC",
          "15 Feb 2027 17:00 UTC",
          "15 Feb 2027 23:00 Dhaka",
          quotes[0],
        );
        break;
      case 2:
        await click("Extract requirements");
        await has("8 mandatory", "Review required", ...quotes);
        assert.equal(await page.locator(".matrix").count(), 8);
        break;
      case 3:
        await click("Set match to USD 19,999");
        await has(
          "20.0000% → 19.9992%",
          "R03 Met → Missing",
          "68.8% → 56.3%",
          "no submission",
        );
        await click("Restore USD 20,000");
        await has("56.3% → 68.8%");
        break;
      case 4:
        await click("Draft response");
        await has(
          "R04/C04/E04",
          "Template — not AI",
          "Human review required",
          "R07",
          "missing signed partner letter",
        );
        assert.equal(await page.locator("#R03 .budget").count(), 1);
        const r = page.getByLabel("R04 response");
        assert(await r.isEditable());
        assert.match(await r.inputValue(), /120 learners.*80%/);
        break;
      case 5:
        await click("Why R07?");
        await has(
          "68.8%",
          "5.5/8",
          "R08 (0)",
          "C07",
          "missing signed partner letter blocks approval",
        );
        break;
      case 6:
        await click("Review as reviewer");
        await click("Request alternative format");
        await has(
          "R05",
          "Changes requested",
          "assigned to proposer",
          "Partial",
          "Audit event recorded.",
        );
        break;
      case 7:
        await click("Record demo receipt");
        await has(
          "Submitted (manual demo record)",
          "DEMO-REC-001",
          "Nothing sent to issuer",
        );
        assert.match(await text(), /\d{4}-\d\d-\d\dT/);
        break;
    }
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow",
    );
    assert.equal(errors.length, 0, errors.join());
    console.log("PASS", w, i);
  } catch (e) {
    console.log("FAIL", w, i, e.message.slice(0, 440), errors.slice(0, 2));
    failed++;
    await page
      .screenshot({ path: `scratch/fail${w}-${i}.png` })
      .catch(() => {});
  } finally {
    await page.close();
  }
}
const run = (i) => Promise.all(widths.map((w) => check(w, i)));
if (jobs.length) {
  for (const i of jobs) await run(i);
} else {
  await run(8);
  for (const batch of [[3, 6], [1, 5], [7, 2], [4]])
    await Promise.all(batch.map(run));
}
await browser.close();
process.exitCode = failed ? 1 : 0;
