import { loadWatchlist } from "./config.js";
import { ask } from "./claude.js";
import { SearchPlanSchema, type SearchPlan } from "./types.js";

/**
 * Turns the prose watchlist into the searches Exa will run. Doing this with Claude
 * rather than a config format is the point: you change what the radar watches by
 * editing an English sentence, and the queries follow.
 */
export async function buildSearchPlan(only?: string): Promise<SearchPlan> {
  const prompt = `You are a competitive intelligence analyst. Read the watchlist below and write the web searches that would surface what these competitors did recently.

## The watchlist

${loadWatchlist()}

## Instructions

- One entry in "targets" per competitor named in the watchlist${only ? `, but ONLY the one matching "${only}"` : ""}.
- Give each competitor 3 to 5 queries. Cover the ground the watchlist says matters, and skip the ground it says to ignore.
- At least one query per competitor must set include_domains to that competitor's own domain, so their blog, changelog, and pricing page are searched directly. Use bare hostnames, no protocol and no path.
- At least one query per competitor must leave include_domains empty, so press and third-party coverage is searched too.
- Queries are read by a neural search engine, not a keyword index. Write them as a short description of the page you want to find ("Vercel changes pricing tiers and free plan limits"), not as boolean keyword soup.
- looking_for: one short sentence saying what a good result contains. It is used to steer the per-result summary, so be concrete.
- priorities: restate the watchlist's ranking rules and its ignore list in under 150 words. This is passed to the analyst who writes the briefing, so keep every rule that changes a score.
- Style, for every field: no em dashes or en dashes anywhere. Use a comma, period, colon, or parentheses instead.`;

  const plan = await ask(prompt, SearchPlanSchema, 4096);
  if (!plan.targets.length) {
    throw new Error(
      only
        ? `No competitor in config/watchlist.md matches "${only}".`
        : "No competitors found in config/watchlist.md.",
    );
  }
  return plan;
}
