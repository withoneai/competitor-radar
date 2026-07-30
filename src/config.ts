import "dotenv/config";
import { readFileSync } from "node:fs";
import { One } from "@withone/sdk";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
  return value;
}

// Built on first use so that --demo and --dry-run need no keys at all.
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
