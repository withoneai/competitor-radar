import * as googleSheets from "@withone/sdk/googleSheets";
import { oneClient, connections } from "./config.js";
import type { ResolvedFinding } from "./types.js";

export const HEADER = [
  "Logged",
  "Competitor",
  "Category",
  "Significance",
  "Headline",
  "What happened",
  "Why it matters",
  "Sources",
];

export function findingRows(findings: ResolvedFinding[], runAt: Date): string[][] {
  const logged = runAt.toISOString().slice(0, 10);
  return findings.map((f) => [
    logged,
    f.competitor,
    f.category,
    String(f.significance),
    f.headline,
    f.what_happened,
    f.why_it_matters,
    f.sources.join("\n"),
  ]);
}

export async function appendRows(
  spreadsheetId: string,
  rows: string[][],
): Promise<void> {
  if (!rows.length) return;
  await oneClient()
    .connection(connections.sheets())
    .run(
      googleSheets.appendValuesSpreadsheetRange({
        path: { spreadsheetId, range: "Sheet1!A1" },
        query: { valueInputOption: "USER_ENTERED" },
        body: { values: rows },
      }),
    );
}

export async function createRadarSheet(title: string): Promise<string> {
  // The typed body omits `properties.title`; mergeBody is the SDK's escape hatch.
  const res = await oneClient()
    .connection(connections.sheets())
    .run(
      googleSheets.createSpreadsheet({ body: {} }).mergeBody({ properties: { title } }),
    );
  const id = (res.data as { spreadsheetId?: string })?.spreadsheetId;
  if (!id) throw new Error("Google Sheets did not return a spreadsheet ID.");
  await appendRows(id, [HEADER]);
  return id;
}
