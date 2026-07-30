import { z } from "zod";

export const CATEGORIES = [
  "pricing",
  "launch",
  "compliance",
  "funding",
  "incident",
  "partnership",
  "positioning",
  "other",
] as const;

/** One Exa query, written by Claude from the watchlist. */
export const QuerySchema = z.object({
  query: z.string(),
  /** Empty means search the open web. Otherwise Exa is pinned to these domains. */
  include_domains: z.array(z.string()),
  /** What this query is fishing for. Used to steer Exa's per-result summary. */
  looking_for: z.string(),
});

export const TargetSchema = z.object({
  competitor: z.string(),
  queries: z.array(QuerySchema),
});

export const SearchPlanSchema = z.object({
  targets: z.array(TargetSchema),
  /** Claude's restatement of the ranking rules, passed back into the briefing call. */
  priorities: z.string(),
});

export const FindingSchema = z.object({
  competitor: z.string(),
  category: z.enum(CATEGORIES),
  headline: z.string(),
  what_happened: z.string(),
  why_it_matters: z.string(),
  significance: z.number().int().min(1).max(5),
  /** Indexes into the hit list handed to Claude. Resolved back to URLs before writing. */
  source_indexes: z.array(z.number().int()),
});

export const BriefingSchema = z.object({
  summary: z.string(),
  findings: z.array(FindingSchema),
});

export type Query = z.infer<typeof QuerySchema>;
export type Target = z.infer<typeof TargetSchema>;
export type SearchPlan = z.infer<typeof SearchPlanSchema>;
export type Finding = z.infer<typeof FindingSchema>;
export type Briefing = z.infer<typeof BriefingSchema>;

/** One result Exa returned, after the ledger has filtered out anything already briefed. */
export interface Hit {
  competitor: string;
  title: string;
  url: string;
  publishedDate: string;
  summary: string;
  text: string;
}

/** A finding with its source indexes resolved back to real URLs. */
export interface ResolvedFinding extends Omit<Finding, "source_indexes"> {
  sources: string[];
}
