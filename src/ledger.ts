import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("../.state/ledger.json", import.meta.url));

interface LedgerFile {
  lastRunAt: string | null;
  /** Every URL that has already appeared in a briefing, newest last. */
  urls: string[];
}

const EMPTY: LedgerFile = { lastRunAt: null, urls: [] };

// Keeps the file from growing without bound on a daily schedule. A URL that falls out
// of the window is one nobody has seen in thousands of results, so re-reporting it is
// no longer a duplicate, it is a resurfaced story.
const MAX_URLS = 5000;

function read(): LedgerFile {
  try {
    const parsed = JSON.parse(readFileSync(FILE, "utf8")) as Partial<LedgerFile>;
    return {
      lastRunAt: parsed.lastRunAt ?? null,
      urls: Array.isArray(parsed.urls) ? parsed.urls : [],
    };
  } catch {
    return { ...EMPTY };
  }
}

export function lastRunAt(): Date | null {
  const raw = read().lastRunAt;
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** URLs already briefed. Filtering on these is what makes a re-run quiet. */
export function seenUrls(): Set<string> {
  return new Set(read().urls);
}

export function record(urls: string[], runAt: Date): void {
  const current = read();
  const merged = [...current.urls.filter((u) => !urls.includes(u)), ...urls];
  const file: LedgerFile = {
    lastRunAt: runAt.toISOString(),
    urls: merged.slice(-MAX_URLS),
  };
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, `${JSON.stringify(file, null, 2)}\n`);
}

export function reset(): void {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, `${JSON.stringify(EMPTY, null, 2)}\n`);
}

export function ledgerPath(): string {
  return FILE;
}
