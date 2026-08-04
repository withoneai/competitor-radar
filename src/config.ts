import "dotenv/config";
import { readFileSync } from "node:fs";
import { One } from "@withone/sdk";

export function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
    console.error("Or run `npm start -- --demo` to see a recorded run with no keys.");
    process.exit(1);
  }
  return value;
}

// Built on first use so that --demo needs no keys at all. --dry-run still runs the
// real sweep (Exa + Claude) and only skips the writes, so it needs the keys.
let client: One | undefined;
export function oneClient(): One {
  client ??= new One(required("ONE_SECRET"));
  return client;
}

export const connections = {
  exa: () => required("ONE_CONNECTION_EXA"),
  sheets: () => required("ONE_CONNECTION_SHEETS"),
  slack: () => required("ONE_CONNECTION_SLACK"),
};

export const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-opus-5";

// How many Exa results to pull per query. Higher costs more and finds more duplicates.
export const RESULTS_PER_QUERY = Number(process.env.RESULTS_PER_QUERY || 6);

export function radarSheetId(): string {
  return required("RADAR_SHEET_ID");
}

export function slackChannel(): string {
  return required("SLACK_CHANNEL");
}

export function loadWatchlist(): string {
  return readFileSync(new URL("../config/watchlist.md", import.meta.url), "utf8");
}
