import * as slack from "@withone/sdk/slack";
import { oneClient, connections, slackChannel } from "./config.js";
import type { Briefed } from "./brief.js";

const STARS = ["", "1", "2", "3", "4", "5"];

// Slack splits a message over 4,000 characters into several, and chat.postMessage then
// returns the timestamp of the LAST piece only. A busy week produced a 4,300 character
// digest that arrived as two posts, the second one starting mid sentence. So the digest
// is built to fit: findings are already sorted by significance, and the ones that do not
// fit are named as a count and left in the sheet, which holds all of them anyway.
const SLACK_LIMIT = 3800;

function render(brief: Briefed, window: string, take: number): string {
  const lines = [`*Competitor radar* (${window})`, "", brief.summary];
  const shown = brief.findings.slice(0, take);

  let current = "";
  for (const f of shown) {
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

  const dropped = brief.findings.length - shown.length;
  if (dropped > 0) {
    lines.push(
      "",
      `_${dropped} lower ranked finding${dropped === 1 ? "" : "s"} did not fit here. All of them are in the findings sheet._`,
    );
  }
  if (!brief.findings.length) lines.push("", "_Nothing new worth reporting._");
  return lines.join("\n");
}

export function digestText(brief: Briefed, since: Date, runAt: Date): string {
  const window = `${since.toISOString().slice(0, 10)} to ${runAt.toISOString().slice(0, 10)}`;

  for (let take = brief.findings.length; take > 0; take--) {
    const text = render(brief, window, take);
    if (text.length <= SLACK_LIMIT) return text;
  }
  return render(brief, window, 0);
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
