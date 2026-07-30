<h3 align="center">Competitor Radar</h3>
<p align="center">A competitive intelligence sweep on a schedule: Exa searches the open web for what your competitors did since the last run, Claude turns the hits into a ranked briefing, and it lands in a Google Sheet and a Slack channel.<br />Built on <a href="https://withone.ai">One</a>. You configure it by editing one English document.</p>

<p align="center">
  <a href="https://withone.ai"><strong>Website</strong></a>
  &nbsp;·&nbsp;
  <a href="https://withone.ai/docs"><strong>Docs</strong></a>
  &nbsp;·&nbsp;
  <a href="https://app.withone.ai"><strong>Dashboard</strong></a>
</p>

---

## What it does

You describe your competitors and what you care about in `config/watchlist.md`, in prose. Every run:

1. **Writes the searches.** Claude reads the watchlist and produces 3 to 5 [Exa](https://exa.ai) queries per competitor, some pinned to the competitor's own domain (blog, changelog, pricing) and some aimed at press coverage.
2. **Sweeps with Exa**, filtered to pages published since the last run. That date filter is what makes it a radar instead of a search box: what comes back is, by construction, what changed.
3. **Writes the briefing.** Claude collapses four articles about one launch into one finding, drops what the watchlist says to ignore, scores each finding 1 to 5, and says what it changes for you.
4. **Logs to a Google Sheet** so the history is queryable, and **posts a digest to Slack** so people read it.

A ledger of every URL already seen means no page is ever reported twice. Only pages nobody has read reach Claude.

```
$ npm start -- --since 14d

── window: published since 2026-07-16
   plan: 15 queries across 3 competitors
   exa: Vercel | 6 new | Vercel changes pricing plans, tiers, or free plan limits
   exa: Netlify | 6 new | Netlify moves an enterprise feature such as SSO down to a lower tier
   ...
   78 results, 78 unseen
   10 findings after deduping

   [Railway | funding | 4/5] Railway raises $100 million Series B led by TQ Ventures
      Railway announced on July 24, 2026 a $100 million Series B led by TQ Ventures...
      So what: This is the clearest signal of how aggressive Railway, our closest
      competitor on price and managed databases, can afford to be.

   logged 10 rows to the findings sheet
   posted the digest to C0AE22C9D5Y
```

Run `npm start -- --demo` to see the full output of that run with no keys and no network.

## Setup (about 5 minutes)

**1. Connect your accounts through One**

```bash
npm i -g @withone/cli
one init          # create an account or log in
one add exa
one add google-sheets
one add slack
```

**2. Configure this repo**

```bash
git clone https://github.com/withoneai/competitor-radar
cd competitor-radar
npm install
cp .env.example .env
```

Fill in `.env`:

- `ONE_SECRET`: your One API key (in `~/.one/config.json` after `one init`, or the [dashboard](https://app.withone.ai))
- `ANTHROPIC_API_KEY`: from [platform.claude.com](https://platform.claude.com)
- The three connection keys: run `one --agent list` and copy the `key` for exa, google-sheets, and slack
- `SLACK_CHANNEL`: the channel ID (`C01234ABCDE`, not `#name`). Invite the One app to that channel.

**3. Create your findings sheet**

```bash
npm run setup
```

This creates the spreadsheet with the right headers and prints the `RADAR_SHEET_ID` line to paste into `.env`.

**4. Write your watchlist**

Edit `config/watchlist.md`. It ships with a worked example: who you are, who you track, what ranks high, what to ignore. Nothing in it is parsed as a format. It is read as prose by the model that writes the searches and by the one that writes the briefing, so plain English is exactly right. Changing what the radar watches means editing a sentence.

**5. Check everything before you run it**

```bash
npm run check
```

Read-only. It calls Exa, opens your specific spreadsheet, and asks Slack whether the bot can see your specific channel. A connection scoped to the wrong Drive or a bot that was never invited passes a naive "is it connected" check and fails here, which is the point.

## Usage

```bash
npm start                      # everything published since the last run
npm start -- --since 14d       # a fixed window instead
npm start -- --since 2026-07-01
npm start -- --dry-run         # search and brief, print, write nothing, leave the ledger alone
npm start -- --demo            # bundled real briefing, no keys, no network
npm start -- --competitor Netlify
npm start -- --only slack      # skip the sheet
npm start -- --include-seen    # re-brief links already reported
npm start -- --reset-ledger    # forget every link, then exit
```

Behavior worth knowing:

- **No page is ever briefed twice.** Every URL Exa surfaced in a completed run is recorded in `.state/ledger.json`, including the ones Claude judged as noise, and filtered out of every later run.
- **A repeat of the same window is not silent, though.** The search plan is written fresh each run, so different queries surface pages the first pass missed. Re-running a 14 day window in testing returned 82 results: 35 already briefed and skipped, 47 new, 3 findings. Useful, but this is a radar built to move forward. Leave `--since` off and it covers exactly what happened since the last run.
- `--dry-run` deliberately does not touch the ledger, so the next real run still sees everything you previewed.
- The ledger keeps the most recent 5,000 URLs. A story that falls out of that window and resurfaces is treated as new, which is the correct answer at that distance.
- An empty briefing is a valid answer. A quiet week prints nothing and posts nothing to the sheet.
- **The Slack digest is capped to fit one message.** Past 4,000 characters Slack splits a post in two, mid sentence, and returns only the second half's timestamp. The digest drops its lowest ranked findings to stay under that and says how many it dropped. The sheet always gets all of them.
- No state lives in the cloud. Delete `.state/` and the next run starts from a default 7 day window.

## Run it on a schedule

The whole thing is one command, so any scheduler works. Daily at 8am:

```
0 8 * * *  cd /path/to/competitor-radar && npm start >> radar.log 2>&1
```

Because the window is "since the last run", a missed day is not a gap. The next run covers it.

## How it's built

| Step | Platform | How |
|---|---|---|
| Search plan | Claude (`claude-opus-5`) | `@anthropic-ai/sdk` structured outputs (Zod schema) |
| Web sweep | Exa | `@withone/sdk` typed action `exa.search`, date filtered, with per-result summaries |
| Briefing | Claude | `@anthropic-ai/sdk` structured outputs, sources returned as indexes and resolved back to URLs |
| Findings log | Google Sheets | `@withone/sdk` `googleSheets.appendValuesSpreadsheetRange` |
| Digest | Slack | `@withone/sdk` `slack.sendMessageChannelChatPostmessage` |

About 700 lines of TypeScript in `src/`. Exa, Sheets, and Slack all go through the [One SDK](https://www.npmjs.com/package/@withone/sdk), so there is one auth setup and one client instead of three API integrations. Claude never returns free text that the code has to parse: both calls are schema-checked, and source URLs are resolved from indexes rather than copied by the model, so a finding can never cite a link that was not in the search results.

## Extending it

- **Different destination**: `@withone/sdk` ships typed actions for Notion, Airtable, Linear, and more. Replace `src/sheet.ts` or `src/slack.ts`.
- **Alert only on the big ones**: filter on `significance >= 4` before the Slack step.
- **Track a market instead of named competitors**: the watchlist is prose. Describe a category and the search plan follows.

## License

MIT
