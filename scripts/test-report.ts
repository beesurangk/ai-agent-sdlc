/**
 * Turns Vitest's raw JSON into the small file `/test-report.html` reads.
 *
 * Two reasons this exists rather than pointing the page at Vitest's own
 * output. The raw report embeds the whole V8 coverage map and weighs about
 * 8 MB — a page that fetches that to draw a table is a page nobody waits for.
 * And the two halves of a run land in different files: results from the JSON
 * reporter, percentages from `coverage-summary.json`. The report is one
 * thing, so it should be one file.
 *
 * It also decides the run's exit code, because it runs *after* Vitest in the
 * `test:report` script: a failing suite has to keep failing, or CI would go
 * green on a report that says "3 failed".
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";

const RAW = resolve("node_modules/.cache/farmart/vitest-raw.json");
const COVERAGE = resolve("public/test-coverage/coverage-summary.json");
const OUT = resolve("public/test-report.json");

type RawAssertion = {
  title: string;
  fullName: string;
  ancestorTitles: string[];
  status: string;
  duration?: number;
  failureMessages: string[];
};

type RawFile = {
  name: string;
  status: string;
  startTime: number;
  endTime?: number;
  message?: string;
  assertionResults: RawAssertion[];
};

type RawReport = {
  numTotalTests: number;
  numPassedTests: number;
  numFailedTests: number;
  numPendingTests: number;
  startTime: number;
  success: boolean;
  testResults: RawFile[];
};

type CoverageEntry = { pct: number; covered: number; total: number };
type CoverageFile = Record<"statements" | "branches" | "functions" | "lines", CoverageEntry>;

function read<T>(path: string): T | undefined {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch {
    return undefined;
  }
}

const raw = read<RawReport>(RAW);
if (!raw) {
  throw new Error(
    `No Vitest output at ${RAW}. Run \`npm run test:report\`, not this script alone.`,
  );
}

const coverage = read<Record<string, CoverageFile>>(COVERAGE);
const pct = (file: CoverageFile | undefined) =>
  file
    ? {
        statements: file.statements.pct,
        branches: file.branches.pct,
        functions: file.functions.pct,
        lines: file.lines.pct,
        coveredLines: file.lines.covered,
        totalLines: file.lines.total,
      }
    : undefined;

/**
 * Which project a file belongs to. Taken from the filename rather than from
 * the reporter, which does not record it: `*.stories.tsx` is the browser
 * project, everything else is the Node one.
 */
const projectOf = (file: string) =>
  file.endsWith(".stories.tsx") ? "storybook" : "backend";

const files = raw.testResults
  .map((file) => {
    const path = relative(process.cwd(), file.name);
    return {
      path,
      project: projectOf(path),
      status: file.status,
      durationMs: (file.endTime ?? file.startTime) - file.startTime,
      message: file.message || undefined,
      tests: file.assertionResults.map((test) => ({
        name: [...test.ancestorTitles, test.title].join(" › "),
        status: test.status,
        durationMs: Math.round(test.duration ?? 0),
        failureMessages: test.failureMessages,
      })),
    };
  })
  .sort((a, b) => a.project.localeCompare(b.project) || a.path.localeCompare(b.path));

const byProject = (project: string) => {
  const inProject = files.filter((file) => file.project === project);
  const tests = inProject.flatMap((file) => file.tests);
  return {
    files: inProject.length,
    tests: tests.length,
    failed: tests.filter((test) => test.status === "failed").length,
  };
};

const report = {
  generatedAt: new Date(raw.startTime).toISOString(),
  success: raw.success,
  totals: {
    files: files.length,
    tests: raw.numTotalTests,
    passed: raw.numPassedTests,
    failed: raw.numFailedTests,
    skipped: raw.numPendingTests,
    durationMs: files.reduce((sum, file) => sum + file.durationMs, 0),
  },
  projects: {
    backend: byProject("backend"),
    storybook: byProject("storybook"),
  },
  coverage: coverage
    ? {
        total: pct(coverage.total),
        files: Object.entries(coverage)
          .filter(([path]) => path !== "total")
          .map(([path, entry]) => ({
            path: relative(process.cwd(), path),
            ...pct(entry),
          }))
          .sort((a, b) => (a.lines ?? 0) - (b.lines ?? 0)),
      }
    : undefined,
  files,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(report, null, 2)}\n`);

const size = (JSON.stringify(report).length / 1024).toFixed(0);
console.log(
  `Wrote ${relative(process.cwd(), OUT)} (${size} KB): ` +
    `${report.totals.passed}/${report.totals.tests} passed` +
    (report.coverage?.total
      ? `, ${report.coverage.total.lines}% of lines covered`
      : ", no coverage data"),
);

// Vitest already exited by the time this runs, so the failure has to be
// re-raised here or `npm run test:report` would always succeed.
if (!report.success || report.totals.failed > 0) process.exit(1);
