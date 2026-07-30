# Competitor watchlist

This file is the whole configuration. Claude reads it as prose and turns it into the
searches Exa runs, so write it the way you would brief a new analyst. Replace every
section below with your own. Nothing here is parsed as a format.

## Who we are

We run a hosted app platform for small engineering teams: git push to deploy, a managed
Postgres beside it, and usage-based pricing with no seat minimum. We win on price and on
how little there is to configure. We lose deals that need SSO, audit logs, and a signed
DPA, and we lose developers who want a build system they can shape themselves.

## Who we track

- **Vercel** (vercel.com). The default our prospects compare us against. Watch their blog
  and changelog closely, especially anything about pricing, free-tier limits, and their
  push into agent hosting.
- **Netlify** (netlify.com). Closest to us on positioning. Watch for enterprise features
  landing on lower tiers, which is where they take deals from us.
- **Railway** (railway.app). Closest to us on price and on the managed-database story.
  Watch their changelog and their pricing page.

## What matters to us

Rank a finding higher when it changes what a prospect will ask us in a sales call:

1. Pricing and packaging changes, including free-tier limits and anything that moves a
   feature between tiers. These reach us within a week.
2. Product launches that overlap our managed Postgres or our deploy flow.
3. Compliance and enterprise controls (SOC 2, SSO, audit logs, data residency), because
   that is the ground we lose on today.
4. Funding, acquisitions, and layoffs, which tell us how aggressive they can afford to be.
5. Public outages and postmortems, especially anything that hit databases.

## What to ignore

- Conference talks, meetups, hackathons, and swag.
- Personnel news below the VP level.
- Framework releases that are not theirs, even when they blog about them.
- Rewrites of last quarter's announcement. If the underlying event is old, it is not news.

## House style

Write for someone who has thirty seconds before a call. No adjectives, no hedging. If a
finding does not change what we say to a customer, say so plainly and score it low.
