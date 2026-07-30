import * as exa from "@withone/sdk/exa";
import { oneClient, connections, RESULTS_PER_QUERY } from "./config.js";
import type { Hit, SearchPlan } from "./types.js";

interface ExaResult {
  title?: string;
  url?: string;
  publishedDate?: string;
  summary?: string;
  text?: string;
}

/**
 * Runs every query in the plan against Exa, published-date filtered to the window.
 *
 * Exa is the engine here, not an enrichment step. The date filter is what makes this a
 * radar rather than a search box: ask only for pages published since the last run and
 * the result set is, by construction, what changed.
 */
export async function sweep(
  plan: SearchPlan,
  since: Date,
  onQuery?: (competitor: string, query: string, found: number) => void,
): Promise<Hit[]> {
  const hits: Hit[] = [];
  const seenInThisRun = new Set<string>();

  for (const target of plan.targets) {
    for (const q of target.queries) {
      const body: Record<string, unknown> = {
        query: q.query,
        type: "auto",
        numResults: RESULTS_PER_QUERY,
        startPublishedDate: since.toISOString(),
        contents: {
          text: { maxCharacters: 1200 },
          summary: { query: `${q.looking_for} State what changed and on what date.` },
        },
      };
      if (q.include_domains.length) body.includeDomains = q.include_domains;

      // mergeBody is the SDK's escape hatch for fields the typed body does not cover.
      const res = await oneClient()
        .connection(connections.exa())
        .run(exa.search({ body: {} as never }).mergeBody(body));

      const results = ((res.data as { results?: ExaResult[] })?.results ?? []).filter(
        (r): r is ExaResult & { url: string } => Boolean(r.url),
      );

      let added = 0;
      for (const r of results) {
        if (seenInThisRun.has(r.url)) continue;
        seenInThisRun.add(r.url);
        hits.push({
          competitor: target.competitor,
          title: r.title ?? r.url,
          url: r.url,
          publishedDate: (r.publishedDate ?? "").slice(0, 10),
          summary: (r.summary ?? "").trim(),
          text: (r.text ?? "").slice(0, 1200),
        });
        added++;
      }
      onQuery?.(target.competitor, q.query, added);
    }
  }

  return hits;
}
