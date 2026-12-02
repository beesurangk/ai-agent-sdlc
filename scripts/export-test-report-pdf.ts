/**
 * Prints `/testing-report.html` to a PDF.
 *
 * The page is the source of truth; this only drives a browser at it, so the
 * PDF and the live page can never say different things. Playwright is
 * already a dev dependency for the Storybook test run, so nothing new is
 * installed to produce a document.
 *
 * Needs a server: the page fetches `/test-report.json`, and a browser will
 * not let a `file://` page fetch anything. Start `npm run dev` (or
 * `npm start`) first, or point `REPORT_URL` somewhere else.
 */

import { mkdirSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { chromium } from "playwright";

const URL = process.env.REPORT_URL ?? "http://localhost:3000/testing-report.html";
const OUT = resolve(process.env.REPORT_PDF ?? "reports/farmart-testing-report.pdf");

const browser = await chromium.launch();
try {
  const page = await browser.newPage();

  const response = await page.goto(URL, { waitUntil: "load", timeout: 30_000 });
  if (!response?.ok()) {
    throw new Error(`${URL} answered ${response?.status() ?? "nothing"}.`);
  }
  // The document renders from a fetch, so the PDF has to wait for content
  // rather than for the document load event.
  await page.waitForSelector("#doc:not([hidden])", { timeout: 20_000 });

  mkdirSync(dirname(OUT), { recursive: true });
  await page.pdf({
    path: OUT,
    format: "A4",
    printBackground: true,
    margin: { top: "16mm", bottom: "16mm", left: "14mm", right: "14mm" },
    displayHeaderFooter: true,
    headerTemplate:
      '<div style="font:400 8px sans-serif;color:#62646b;width:100%;padding:0 14mm;display:flex;justify-content:space-between">' +
      '<span class="date"></span><span>Farmart API — Testing Report</span></div>',
    footerTemplate:
      '<div style="font:400 8px sans-serif;color:#62646b;width:100%;padding:0 14mm;text-align:right">' +
      '<span class="pageNumber"></span>/<span class="totalPages"></span></div>',
  });

  console.log(`Wrote ${relative(process.cwd(), OUT)} from ${URL}`);
} catch (cause) {
  console.error(
    `Could not export the report: ${cause instanceof Error ? cause.message : cause}\n` +
      `Is the dev server running? \`npm run dev\`, then \`npm run test:report:pdf\`.`,
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
