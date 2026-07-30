import * as slack from "@withone/sdk/slack";
import { oneClient, connections, slackChannel } from "./config.js";
import type { Briefed } from "./brief.js";

const STARS = ["", "1", "2", "3", "4", "5"];

export function digestText(brief: Briefed, since: Date, runAt: Date): string {
  const window = `${since.toISOString().slice(0, 10)} to ${runAt.toISOString().slice(0, 10)}`;
  const lines = [`*Competitor radar* (${window})`, "", brief.summary];

  let current = "";
  for (const f of brief.findings) {
    if (f.competitor !== current) {
      current = f.competitor;
      lines.push("", `*${current}*`);
    }
    lines.push(
      `• [${f.category} ${STARS[f.significance]}/5] ${f.headline}`,
      `   ${f.why_it_matters}`,
      `   ${f.sources[0]}`,
    );
  }

  if (!brief.findings.length) lines.push("", "_Nothing new worth reporting._");
  return lines.join("\n");
}

export async function postDigest(text: string): Promise<string> {
  const res = await oneClient()
    .connection(connections.slack())
    .run(slack.sendMessageChannelChatPostmessage({ body: { channel: slackChannel(), text } }));
  const data = res.data as { ok?: boolean; error?: string; ts?: string };
  if (data?.ok === false) {
    throw new Error(`Slack rejected the message: ${data.error}`);
  }
  return data?.ts ?? "";
}

/** Used by the verification pass to clean up after itself. */
/**
 * Removes a digest this repo posted. Slack's chat.delete wants channel and ts in the
 * query string AND in the JSON body: send only the query and it answers
 * `invalid_arguments`, which is not obvious from the error text.
 */
export async function deleteMessage(ts: string): Promise<void> {
  const channel = slackChannel();
  const res = await oneClient()
    .connection(connections.slack())
    .run(
      slack
        .deleteMessageChatDelete({
          headers: { "Content-Type": "application/json" },
          query: { channel, ts },
        })
        .mergeBody({ channel, ts }),
    );
  const data = res.data as { ok?: boolean; error?: string };
  if (data?.ok === false) {
    throw new Error(`Slack refused to delete ${ts}: ${data.error}`);
  }
}
