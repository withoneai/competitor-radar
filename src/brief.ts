import { loadWatchlist } from "./config.js";
import { ask } from "./claude.js";
import { BriefingSchema, type Hit, type ResolvedFinding } from "./types.js";

export interface Briefed {
  summary: string;
  findings: ResolvedFinding[];
}

/**
 * Turns raw Exa hits into a briefing. Three jobs at once: collapse the same event
 * reported by four outlets into one finding, drop everything the watchlist says to
 * ignore, and say what each finding changes for us.
 */
export async function writeBriefing(hits: Hit[], priorities: string): Promise<Briefed> {
  const numbered = hits
    .map(
      (h, i) =>
        `[${i}] ${h.competitor} | ${h.publishedDate || "date unknown"} | ${h.title}\n${h.url}\n${h.summary || h.text}`,
    )
    .join("\n\n");

  const prompt = `You are a competitive intelligence analyst writing today's radar briefing. Below are search results about the competitors we track, pulled from the open web and from their own sites.

## Our position and our watchlist

${loadWatchlist()}

## Ranking rules

${priorities}

## The results

${numbered}

## Instructions

- One finding per real-world EVENT, not per article. Four outlets covering one launch is one finding with four source_indexes. This matters more than anything else here.
- Drop anything the watchlist says to ignore, anything older than the window that resurfaced, and anything that is speculation rather than a thing that happened. Returning fewer findings is correct behaviour, and an empty findings list is a valid answer.
- competitor: use the name exactly as it appears in the watchlist.
- headline: under 90 characters, the event itself. No adjectives.
- what_happened: one or two sentences, only facts present in the results. Never invent a number, a date, or a price that is not in the source text.
- why_it_matters: one or two sentences on what it changes for us specifically, grounded in our stated position. If it changes nothing, say that.
- significance: 1 to 5 against the ranking rules. 5 is something a salesperson needs before their next call. 1 is noise we keep for the record. Most things are 2 or 3, and a briefing where everything scores 4 or 5 is a briefing nobody will trust.
- source_indexes: the [n] numbers backing the finding. Every finding needs at least one. Put the primary source first: the competitor's own changelog, blog, docs, or pricing page when one is present, otherwise the outlet that reported it first. Leave out aggregator rewrites that add nothing to a source you already listed.
- summary: two or three sentences on the whole sweep, leading with the thing that matters most. If nothing matters, say that in one sentence rather than padding.
- Style, for every field: no em dashes or en dashes anywhere. Use a comma, period, colon, or parentheses instead. No marketing words.`;

  const briefing = await ask(prompt, BriefingSchema, 8192);

  const findings: ResolvedFinding[] = briefing.findings
    .map(({ source_indexes, ...rest }) => ({
      ...rest,
      sources: source_indexes
        .filter((i) => i >= 0 && i < hits.length)
        .map((i) => hits[i].url),
    }))
    .filter((f) => f.sources.length > 0)
    .sort((a, b) => b.significance - a.significance);

  return { summary: briefing.summary, findings };
}
