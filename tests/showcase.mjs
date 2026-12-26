import { browser, url } from "./chrome.mjs";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

// The old integration remains available only in the competition tag.
for (const file of readdirSync("app", { recursive: true }).filter((f) =>
  /\.tsx?$/.test(f),
)) {
  assert.doesNotMatch(
    readFileSync("app/" + file, "utf8"),
    /TOKENHARBOR_API_KEY|CLAUSEBRIDGE_PUBLIC_AI_BUDGET|chat\/completions|tokenharbor\.ai/i,
  );
}
const check = async (width) => {
  const page = await browser.newPage({
    viewport: { width, height: width === 360 ? 740 : 900 },
  });
  const failures = [];
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("request", (r) => {
    if (new URL(r.url()).origin !== url) failures.push("off-site request");
  });
  const dialog = page.getByRole("dialog", { name: "Welcome to ClauseBridge" });
  try {
    await page.goto(url + (width === 360 ? "/features" : "/"));
    await dialog.waitFor();
    assert(
      await dialog.evaluate(
        (e) =>
          e.matches(":modal") &&
          e.scrollWidth <= e.clientWidth &&
          e.contains(document.activeElement),
      ),
    );
    assert.equal(
      await dialog
        .getByRole("link", { name: "View GitHub" })
        .getAttribute("href"),
      "https://github.com/kawsher-hridoy/ztl-final-clausebridge-261226",
    );
    await page.screenshot({ path: `scratch/showcase-${width}.png` });
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.reload();
    await page.waitForLoadState("networkidle");
    assert.equal(await dialog.count(), 0);
    await page.goto(url + "/");
    const badge = page.getByRole("button", { name: /Zero to Launch winner/ });
    await badge.click();
    await dialog.getByRole("button", { name: "Close showcase notice" }).click();
    assert(await badge.evaluate((e) => document.activeElement === e));
    await page
      .getByRole("link", { name: "Open the sample opportunity" })
      .click();
    await page.locator("fieldset:not([disabled])").waitFor();
    assert.equal(await dialog.count(), 0);
    for (const action of ["extract", "draft"]) {
      const result = await page.request.post(url + "/api", {
        headers: { origin: url },
        data: {
          action,
          role: "proposer",
          index: 0,
          mask: 0,
          lower: false,
          consent: true,
          revision: 1,
        },
      });
      assert.equal(result.status(), 410);
      assert.match((await result.json()).message, /retired/);
    }
    assert.deepEqual(failures, []);
    console.log(
      "PASS",
      width,
      "welcome, escape, reload, navigation, badge, legacy API and no external requests",
    );
  } finally {
    await page.close();
  }
};
try {
  await Promise.all([check(1366), check(360)]);
} finally {
  await browser.close();
}
