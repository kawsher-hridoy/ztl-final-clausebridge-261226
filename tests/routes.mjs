import { browser, url, enterShowcase } from "./chrome.mjs";
import assert from "node:assert/strict";
import { claims } from "../app/registry.ts";
let failed = 0;
const routes = [
  "",
  "app",
  "features",
  "demo-user",
  "demo-admin",
  "admin",
  "data",
  "security",
  "architecture",
  "presentation",
  "pitchdeck",
  "audit",
  "project",
];
async function run(w) {
  const p = await browser.newPage({
      viewport: { width: w, height: w === 360 ? 790 : 880 },
    }),
    errors = [];
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 125));
  });
  for (const r of routes) {
    try {
      for (const reload of [false, true]) {
        const res = await (reload ? p.reload() : p.goto(url + "/" + r));
        assert.equal(res.status(), 200);
        if (!reload && !r) await enterShowcase(p);
        await p.locator("main h1").waitFor();
        if (!reload && ["", "app", "admin", "features"].includes(r))
          await p.screenshot({ path: `scratch/r${w}${r}.png` });
        const info = await p.evaluate(() => [
          document.documentElement.scrollWidth <= innerWidth,
          document.querySelector("main").innerText.length,
          Array.from(document.links).map((a) => a.getAttribute("href")),
        ]);
        assert(info[0], "horizontal overflow");
        assert(info[1] > 60, "blank");
        assert(
          info[2].every(
            (l) =>
              l &&
              (/^(https:\/\/|#)/.test(l) ||
                routes.includes(l.split("?")[0].slice(1))),
          ),
          "broken route target",
        );
        if (r === "features") {
          const items = await p.locator(".claim").allTextContents();
          assert.deepEqual(items, claims);
        }
        await p.keyboard.press("Tab");
        assert(
          await p.evaluate(() =>
            document.activeElement.matches(
              "a:focus-visible,button:focus-visible,summary:focus-visible,input:focus-visible",
            ),
          ),
          "keyboard",
        );
        if (errors.length) throw Error(errors.splice(0).join(" "));
      }
      console.log("PASS", w, r || "home");
    } catch (e) {
      failed++;
      console.log("FAIL", w, r, e.message.slice(0, 175), errors.splice(0));
    }
  }
  await p.close();
}
await Promise.all([run(1366), run(360)]);
await browser.close();
process.exitCode = failed ? 1 : 0;
