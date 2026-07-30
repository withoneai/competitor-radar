import type { Briefed } from "./brief.js";

/**
 * A real briefing, captured verbatim from a live run on 2026-07-30 against the example
 * watchlist in config/watchlist.md. Exa, Claude, Google Sheets, and Slack were all real:
 * 15 queries, 78 results, 10 findings. Nothing here is invented.
 *
 * `npm start -- --demo` prints it without touching the network, so you can see the shape
 * of the output before you connect anything.
 */
export const DEMO_SINCE = new Date("2026-07-16T00:00:00.000Z");

export const DEMO_BRIEF: Briefed = {
  summary:
    "Railway's $100 million Series B and Vercel's back to back acqui-hires of Stakpak and Better Auth are the two moves worth knowing before a call, both signaling aggressive spend on AI agent infrastructure rather than anything in core pricing or Postgres. Netlify's shift to credit based billing produced real production bugs, including a database feature entitlement error and blocked free tier deploys, which is fair game if a prospect brings up Netlify's reliability. Everything else this week is short lived outages or minor feature additions that would not change what we say in a sales call.",
  findings: [
    {
      competitor: "Vercel",
      category: "funding",
      significance: 4,
      headline: "Vercel acquires Stakpak, an open source DevOps agent startup",
      what_happened:
        "Vercel acquired Cairo founded Stakpak, maker of an open source autonomous DevOps agent, for an undisclosed amount. The deal was reported between July 17 and July 28, 2026, with Stakpak's team and open source projects moving to Vercel.",
      why_it_matters:
        "This is Vercel's second acquisition this month aimed at agent hosting and self driving infrastructure, exactly the push into agent hosting we track for them. It shows Vercel building agentic deploy tooling beyond our git push simplicity story, worth mentioning if a prospect raises AI agent deployment.",
      sources: [
        "https://disruptafrica.com/2026/07/23/egyptian-infrastructure-startup-stakpak-acquired-by-us-cloud-company-vercel/",
        "https://weetracker.com/2026/07/17/stakpak-acquired-vercel-egypt-devops-startup/",
        "https://www.techinafrica.com/vercel-snaps-up-egyptian-founded-stakpak-in-second-african-acquisition-this-month/",
      ],
    },
    {
      competitor: "Railway",
      category: "funding",
      significance: 4,
      headline: "Railway raises $100 million Series B led by TQ Ventures",
      what_happened:
        "Railway announced on July 24, 2026 a $100 million Series B led by TQ Ventures, with FPV Ventures, Redpoint, and Unusual Ventures participating, to build an AI native cloud platform including its own data centers.",
      why_it_matters:
        "This is the clearest signal of how aggressive Railway, our closest competitor on price and managed databases, can afford to be. Expect infrastructure investment that could change their cost base and pricing.",
      sources: [
        "https://best-ai.org/ai-news/railway-secures-100m-series-b-to-advance-ai-native-cloud-platform-challenging-hyperscalers-jrnqbg",
      ],
    },
    {
      competitor: "Netlify",
      category: "incident",
      significance: 3,
      headline: "Netlify's credit based billing migration caused production outages",
      what_happened:
        "Support threads describe production impacting bugs tied to Netlify's shift to credit based plans: a Pro plan account got a 403 database feature not available error from a stale entitlement flag, and a Free plan site had production deploys blocked from July 24, 2026 after monthly credits were not granted.",
      why_it_matters:
        "This hit Netlify's own database feature and its free tier deploy flow, the exact ground we compete on for managed Postgres and no-config deploys. Worth citing if a prospect raises Netlify's billing reliability.",
      sources: [
        "https://answers.netlify.com/t/createsitedatabase-returns-403-database-feature-not-available-for-this-account-despite-active-pro-plan-production-down/165288",
        "https://answers.netlify.com/t/free-plan-production-deploys-still-blocked-since-jul-24-monthly-300-credits-never-granted/165874",
        "https://answers.netlify.com/t/netlify-database-access-appears-to-be-down-for-3-hours-now/165286",
      ],
    },
    {
      competitor: "Vercel",
      category: "funding",
      significance: 2,
      headline: "Vercel acquires Better Auth, an open source auth startup",
      what_happened:
        "Vercel acquired Ethiopian founded Better Auth after its $5 million seed round led by Peak XV Partners. Better Auth stays free and MIT licensed under its current name, with its team joining Vercel to work on AI agent identity.",
      why_it_matters:
        "This is Vercel's second African founded acqui-hire in the same month, a week before the Stakpak deal, showing spend on agent identity and infrastructure. It does not touch our managed Postgres or deploy flow, so it does not change what we say on a call.",
      sources: ["https://arabfounders.net/en/vercel-acquires-better-auth-ai-agent-identity/"],
    },
    {
      competitor: "Netlify",
      category: "compliance",
      significance: 2,
      headline: "Netlify makes new projects private by default",
      what_happened:
        "Netlify shipped per project visibility settings so new projects on Free, Personal, and Pro plans are private by default at their live URL, effective July 28, 2026. Existing teams can enable it in settings.",
      why_it_matters:
        "This is an access control default, not SSO or audit logs, so it does not close our compliance gap with them, but it shows security defaults reaching lower tiers where we compete on simplicity.",
      sources: [
        "https://www.netlify.com/changelog/2026-07-28-start-with-private-project-urls/",
        "https://www.netlify.com/blog/new-netlify-projects-are-now-private-by-default/",
      ],
    },
    {
      competitor: "Netlify",
      category: "pricing",
      significance: 2,
      headline: "Netlify adds per member AI agent spend caps for Pro teams",
      what_happened:
        "Netlify now lets Team Owners on Pro plans set individual spend caps, including disabling access, for AI Agent Runners, in addition to the existing team wide limit. The change landed around July 15, 2026.",
      why_it_matters:
        "This is a packaging addition to the Pro tier around AI cost governance, not something in our current feature set. Low relevance since we do not sell AI agent runners today.",
      sources: [
        "https://vuink.com/post/svereha-d-dvb/blog/netlify-per-member-ai-spend-limits-2026",
      ],
    },
    {
      competitor: "Vercel",
      category: "incident",
      significance: 1,
      headline: "Vercel had four short outages in mid to late July 2026",
      what_happened:
        "Vercel reported separate incidents: Hobby team function invocation failures (about 1.1 hours, July 14 to 17), GitHub linked login and deploy errors (about 1.6 hours, July 16 to 17), API degradation tied to the Hobby incident (July 17), and dashboard authentication errors (about 1 hour, July 23). All were resolved same day.",
      why_it_matters:
        "Each incident was under two hours and mostly hit Hobby tier or auth flows, not databases. Nothing here is postmortem worthy for a sales call.",
      sources: [
        "https://isdown.app/status/vercel/incidents/624263-increased-invocation-failures-for-hobby-team-functions",
        "https://isdown.app/status/vercel/incidents/623958-errors-logging-in-with-github",
        "https://isdown.app/status/vercel/incidents/627208-dashboard-authentication-errors",
      ],
    },
    {
      competitor: "Netlify",
      category: "incident",
      significance: 1,
      headline: "Netlify had several short, unresolved-cause incidents in July",
      what_happened:
        "Netlify reported a 30 minute Agent Runners attachment upload failure on July 22, plus unresolved forum reports of transient Netlify Blobs write errors on about 5 percent of attempts and IPv4 only edge function crashes in eu-central, both without a stated root cause.",
      why_it_matters:
        "These are short and mostly unexplained on Netlify's own status channels, not the kind of outage that would come up in a sales call.",
      sources: [
        "https://isdown.app/status/netlify/incidents/626734-errors-uploading-attachments-to-agent-runners",
        "https://answers.netlify.com/t/transient-501-internal-error-on-netlify-blobs-writes-from-edge-functions-size-independent-5-of-attempts/165573",
      ],
    },
    {
      competitor: "Netlify",
      category: "launch",
      significance: 1,
      headline: "Netlify adds Claude Opus 5 to its AI Gateway and Agent Runners",
      what_happened:
        "Netlify made Claude Opus 5 available with zero configuration in its AI Gateway and Agent Runners, usable from Netlify Functions without managing API keys.",
      why_it_matters:
        "This is a feature addition to Netlify's AI tooling, not related to Postgres or our deploy flow. Low relevance to our pitch.",
      sources: ["https://www.netlify.com/changelog/claude-opus-5-ai-gateway-agent-runners/"],
    },
    {
      competitor: "Railway",
      category: "incident",
      significance: 1,
      headline: "Railway had a brief connectivity outage on July 2",
      what_happened:
        "A postmortem shared on LinkedIn describes a roughly 20 minute Railway connectivity outage on July 2, 2026, caused by an engineer's containment action that dropped both primary and secondary network carriers.",
      why_it_matters:
        "Short duration and not database related, so it does not change our talking points.",
      sources: [
        "https://www.linkedin.com/posts/flowverify_railways-outage-on-2-july-did-not-start-activity-7484920023405453313-oR8X",
      ],
    },
  ],
};
