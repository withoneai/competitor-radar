import { radarSheetId, slackChannel } from "./config.js";
import { buildSearchPlan } from "./plan.js";
import { sweep } from "./search.js";
import { writeBriefing, type Briefed } from "./brief.js";
import { appendRows, findingRows } from "./sheet.js";
import { digestText, postDigest } from "./slack.js";
import { lastRunAt, record, reset, seenUrls, ledgerPath } from "./ledger.js";
import { DEMO_BRIEF, DEMO_SINCE } from "./demo.js";
import type { Hit, SearchPlan } from "./types.js";

const STEPS = ["sheet", "slack"] as const;
type Step = (typeof STEPS)[number];

const DEFAULT_WINDOW_DAYS = 7;

function usage(): never {
  console.log(`Competitor Radar

  npm start                     sweep everything since the last run
  npm start -- --since 14d      sweep a fixed window instead
  npm start -- --demo           canned briefing, zero keys, no network

Flags
  --since 7d | 2026-07-01   how far back to look. Default: the last run, or ${DEFAULT_WINDOW_DAYS} days
                            on a first run.
  --dry-run                 search and brief, then print. Writes nothing anywhere, and
                            leaves the ledger alone so the next real run still sees it all.
  --demo                    skip Exa and Claude too, print a bundled sample briefing.
  --only sheet,slack        write to some destinations, not all.
  --competitor "Netlify"    sweep one competitor from the watchlist.
  --include-seen            ignore the ledger and re-brief links already reported.
  --reset-ledger            forget every link ever briefed, then exit.
`);
  process.exit(0);
}

interface Options {
  since: Date | null;
  demo: boolean;
  dryRun: boolean;
  includeSeen: boolean;
  competitor?: string;
  steps: Set<Step>;
}

function parseSince(raw: string): Date {
  const relative = /^(\d+)d$/.exec(raw);
  if (relative) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - Number(relative[1]));
    return date;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    console.error(`Could not read --since "${raw}". Use 7d or 2026-07-01.`);
    process.exit(1);
  }
  return date;
}

function parseArgs(argv: string[]): Options {
  const opts: Options = {
    since: null,
    demo: false,
    dryRun: false,
    includeSeen: false,
    steps: new Set(STEPS),
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i] ?? "";
    switch (arg) {
      case "--help":
      case "-h":
        usage();
      case "--demo":
        opts.demo = true;
        opts.dryRun = true;
        break;
      case "--dry-run":
        opts.dryRun = true;
        break;
      case "--include-seen":
        opts.includeSeen = true;
        break;
      case "--since":
        opts.since = parseSince(next());
        break;
      case "--competitor":
        opts.competitor = next();
        break;
      case "--only": {
        const picked = next()
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const bad = picked.filter((s) => !STEPS.includes(s as Step));
        if (bad.length) {
          console.error(`Unknown step: ${bad.join(", ")}. Pick from ${STEPS.join(", ")}.`);
          process.exit(1);
        }
        opts.steps = new Set(picked as Step[]);
        break;
      }
      case "--reset-ledger":
        reset();
        console.log(`Ledger cleared: ${ledgerPath()}`);
        process.exit(0);
      default:
        console.error(`Unknown argument: ${arg}`);
        usage();
    }
  }
  return opts;
}

function printBriefing(brief: Briefed): void {
  console.log("");
  console.log(brief.summary);
  console.log("");
  for (const f of brief.findings) {
    console.log(`   [${f.competitor} | ${f.category} | ${f.significance}/5] ${f.headline}`);
    console.log(`      ${f.what_happened}`);
    console.log(`      So what: ${f.why_it_matters}`);
    for (const s of f.sources) console.log(`      ${s}`);
    console.log("");
  }
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const runAt = new Date();

  if (opts.demo) {
    console.log("── demo mode: bundled briefing, no keys and no network");
    printBriefing(DEMO_BRIEF);
    console.log(digestText(DEMO_BRIEF, DEMO_SINCE, runAt));
    console.log("");
    console.log("Nothing was written. Fill in .env and drop --demo to run it for real.");
    return;
  }

  const since =
    opts.since ??
    lastRunAt() ??
    (() => {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - DEFAULT_WINDOW_DAYS);
      return d;
    })();

  console.log(`── window: published since ${since.toISOString().slice(0, 10)}`);

  const plan: SearchPlan = await buildSearchPlan(opts.competitor);
  const queryCount = plan.targets.reduce((n, t) => n + t.queries.length, 0);
  console.log(
    `   plan: ${queryCount} queries across ${plan.targets.length} competitor${plan.targets.length === 1 ? "" : "s"}`,
  );

  const raw = await sweep(plan, since, (competitor, query, found) => {
    console.log(`   exa: ${competitor} | ${found} new | ${query}`);
  });

  const seen = opts.includeSeen ? new Set<string>() : seenUrls();
  const hits: Hit[] = raw.filter((h) => !seen.has(h.url));
  const skipped = raw.length - hits.length;
  console.log(
    `   ${raw.length} results, ${hits.length} unseen${skipped ? ` (${skipped} already briefed)` : ""}`,
  );

  if (!hits.length) {
    console.log("   nothing new since the last run. No briefing written.");
    if (!opts.dryRun) record([], runAt);
    return;
  }

  const brief = await writeBriefing(hits, plan.priorities);
  console.log(`   ${brief.findings.length} findings after deduping`);
  printBriefing(brief);

  if (opts.dryRun) {
    console.log("── dry run: nothing written, ledger untouched");
    return;
  }

  if (opts.steps.has("sheet") && brief.findings.length) {
    await appendRows(radarSheetId(), findingRows(brief.findings, runAt));
    console.log(`   logged ${brief.findings.length} rows to the findings sheet`);
  }

  if (opts.steps.has("slack")) {
    await postDigest(digestText(brief, since, runAt));
    console.log(`   posted the digest to ${slackChannel()}`);
  }

  // Every URL Exa surfaced is marked seen, not just the ones that reached a finding.
  // A page Claude read and judged as noise has been considered, and considering it again
  // tomorrow just spends tokens to reach the same answer. If the story turns out to be
  // real, the follow-up coverage arrives at new URLs and those are still unseen.
  record(
    hits.map((h) => h.url),
    runAt,
  );
  console.log("   ledger updated. The next run starts where this one stopped.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
