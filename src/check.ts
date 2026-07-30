// Preflight: proves every connection this repo needs actually answers, and that the
// two resources it writes into are reachable. Read-only, writes nothing anywhere.

import * as exa from "@withone/sdk/exa";
import * as googleSheets from "@withone/sdk/googleSheets";
import * as slack from "@withone/sdk/slack";
import { oneClient, connections, radarSheetId, slackChannel } from "./config.js";

async function check(label: string, fn: () => Promise<string>): Promise<boolean> {
  try {
    console.log(`  ok    ${label}: ${await fn()}`);
    return true;
  } catch (err) {
    console.log(`  FAIL  ${label}: ${err instanceof Error ? err.message : err}`);
    return false;
  }
}

console.log("Checking connections...");

const results = [
  await check("exa", async () => {
    const res = await oneClient()
      .connection(connections.exa())
      .run(
        exa
          .search({ body: {} as never })
          .mergeBody({ query: "hosted application platform pricing", numResults: 1 }),
      );
    const count = ((res.data as { results?: unknown[] })?.results ?? []).length;
    return `search returned ${count} result`;
  }),

  // Reading the spreadsheet proves the token reaches THIS file, not just Sheets in
  // general. A connection scoped to the wrong Drive passes a naive check and fails here.
  await check("google-sheets", async () => {
    const id = radarSheetId();
    const res = await oneClient()
      .connection(connections.sheets())
      .run(googleSheets.getSpreadsheet({ path: { spreadsheetId: id } }));
    return (res.data as { properties?: { title?: string } })?.properties?.title ?? id;
  }),

  // conversations.info proves two things at once: the token works, and the bot can
  // actually see the channel it is about to post into.
  await check("slack", async () => {
    const channel = slackChannel();
    const res = await oneClient()
      .connection(connections.slack())
      .run(slack.retrieveConversationInfo({ query: { channel } }));
    const data = res.data as { ok?: boolean; error?: string; channel?: { name?: string } };
    if (data?.ok === false) {
      throw new Error(
        data.error === "channel_not_found"
          ? `cannot see ${channel}. Invite the One app to the channel, and check SLACK_CHANNEL is an ID (C01234ABCDE), not a name.`
          : data.error || "unknown error",
      );
    }
    return `#${data.channel?.name ?? channel}`;
  }),
];

if (process.env.ANTHROPIC_API_KEY) {
  console.log("  ok    anthropic: ANTHROPIC_API_KEY is set");
} else {
  console.log("  FAIL  anthropic: ANTHROPIC_API_KEY is not set");
  results.push(false);
}

console.log("");
if (results.every(Boolean)) {
  console.log("All good. `npm start` will run against real accounts.");
} else {
  console.log("Fix the failures above before running against real accounts.");
  process.exit(1);
}
