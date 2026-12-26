import { browser, url, enterShowcase } from "./chrome.mjs";
import assert from "node:assert/strict";
const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
page.on("console", (e) => {
  if (e.type() === "error") errors.push(e.text().slice(0, 100));
});
async function click(name, container = page) {
  await container.getByRole("button", { name, exact: true }).first().click();
  await page.locator("fieldset:not([disabled])").waitFor();
}
async function has(v) {
  await page.getByText(v, { exact: false }).first().waitFor();
}
try {
  await page.goto(url + "/app");
  await enterShowcase(page);
  await click("Draft response");
  const field = (i) => page.getByLabel(`R0${i} response`, { exact: true });
  await field(4).fill("Monitoring: 120 learners.");
  await field(5).fill("Step-free venue.");
  await click("I reviewed the draft · Request review");
  await has("Save or discard unsaved sections first");
  await click("Save section", page.locator("#R04"));
  assert.equal(await field(5).inputValue(), "Step-free venue.");
  await click("Save section", page.locator("#R05"));
  await click("Add large-print workbook");
  await has("Evidence changed. Recheck");
  assert.equal(await field(5).inputValue(), "Step-free venue.");
  await page.reload();
  await has("Evidence changed. Recheck");
  assert.equal(await field(4).inputValue(), "Monitoring: 120 learners.");
  console.log("PASS unsaved, stale, reload");
  await click("Reset example");
  await page.locator(".intake summary").click();
  const file = page.locator("input[type=file]").first();
  const upload = (buffer) =>
    file.setInputFiles({ name: "fiction.txt", mimeType: "text/plain", buffer });
  await upload(Buffer.from([0, 255, 27]));
  await has("Use nonempty UTF-8");
  await upload(Buffer.from("x".repeat(12001)));
  await has("Use nonempty UTF-8");
  await upload(
    Buffer.from(
      "Budget cap USD 500.\nBudget cap USD 700.\nApplication deadline 2027-03-04T11:00:00Z",
    ),
  );
  await page.getByLabel("Source text").evaluate((e) => e.blur());
  await click("Extract local copy");
  await has("4 Mar 2027 17:00 Dhaka");
  assert.equal(
    await page.locator(".tag.bad").filter({ hasText: "Conflict" }).count(),
    2,
  );
  await has("Clarify conflict");
  console.log("PASS UTF-8, rejection, active caps and explicit zone");
  await click("Delete demo");
  await page.waitForURL(url + "/");
  assert(
    await page.evaluate(
      () => !Object.keys(sessionStorage).some((k) => k.startsWith("cb:")),
    ),
  );
  console.log("PASS deletion");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
