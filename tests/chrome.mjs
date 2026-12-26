// Use the installed Playwright CLI's engine. Browser artifacts stay ignored.
import { mkdirSync } from "node:fs";
const { chromium } = await import(
  process.env.PLAYWRIGHT_CORE_ENTRY || "playwright-core"
);
mkdirSync("scratch", { recursive: true });
export const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
});
export const url = process.argv[2] || "http://localhost:3000";
