# 60fps.design — Agent Access (MCP / API / machine-readable endpoints)

Researched 2026-12-11. All fetches sequential via webfetch. Source of truth for MCP facts: `/llms.txt` (the `/mcp` page's Setup snippet is subscriber-gated and renders empty for anonymous visitors).

## 1. What /mcp offers

The `/mcp` page (https://60fps.design/mcp) sells the MCP server. Verbatim from the rendered page:

> One URL. No key in your config file. Works with Claude, Cursor, Codex, ChatGPT and any MCP tool.

> $29/mo or $69/qtr
> Subscription per seat
> Not included in PRO plan.

> Payments are handled via, Gumroad.

Tool names as listed on `/mcp`: **search_shots**, **list_filters**, **get_shot**, **get_motion_breakdown**, **get_motion_code**, **get_related_shots**.

Skills install command on `/mcp`:

```
npx skills add 60fps-Design/plugin
```

The actual server URL and config text are NOT shown to anonymous visitors on `/mcp` (the "Editors / Prompt" setup tabs are behind the 60fps license gate). The URL below comes from `/llms.txt`, which is the official machine-readable doc.

### MCP facts from /llms.txt (verbatim)

> - Server URL: https://mcp.60fps.design/mcp

> The server is gated on a 60fps license key: an MCP key, or a PRO key bought on or before 12 Sep 2026. An unauthenticated request returns HTTP 401. That is expected, not an outage.

> OAuth is supported. Protected resource metadata follows RFC 9728 and is published at https://mcp.60fps.design/.well-known/oauth-protected-resource/mcp, declaring the authorization server and a single scope, mcp:read. Authorization server metadata is at https://mcp.60fps.design/.well-known/oauth-authorization-server.

> Because every tool and resource sits behind that gate, an anonymous client cannot list tools or resources. Connect with a key first.

Connection methods (verbatim, condensed):

> ChatGPT: 60fps is listed in the ChatGPT plugin directory. [...] Then mention @60fps in any chat. Nothing to configure.

> Apps with connectors, such as Claude on web and desktop, Cowork and Design: add a custom connector pointing at https://mcp.60fps.design/mcp and sign in with your 60fps license key. This uses OAuth, so no key is stored in a config file.

> Editors and command line tools, such as Cursor, Claude Code and Codex CLI: add the same URL to the MCP config and sign in when the tool asks. This uses OAuth, so no key is stored in the config. Tools without sign-in can pass the license key as an Authorization Bearer header instead.

Tool descriptions from `/llms.txt` (names are prefixed there, unprefixed on `/mcp`):

> - 60fps_search_shots: semantic search over the library in plain language. Optionally narrow by filter slugs, app, or platform. Pass source "community" (or "all") to search community posts too; each of those results carries the creator and a link to their post.
> - 60fps_list_filters: every filter the library uses, with its category and how many shots carry it. Use it to get exact filter slugs for search.
> - 60fps_get_shot: full detail for one shot, including keyframe images and its description. The motion breakdown comes from 60fps_get_motion_breakdown.
> - 60fps_get_motion_breakdown: the motion anatomy. The gesture or trigger that starts it, the motion behaviors involved, the start, transition and end states, and why it works.
> - 60fps_get_motion_code: starter SwiftUI code for the motion, tuned by the shot's real timing, easing, springiness and stagger.
> - 60fps_get_related_shots: nearest neighbours for a shot, for exploring variations.
> All six are read only.

Pricing (verbatim): MCP is its own subscription, "$29 a month or $69 a quarter", per seat, bought at https://60fps.gumroad.com/l/mcp-subscription. "A 60fps PRO key bought on or before 12 Sep 2026 also works with it. PRO bought after that date does not include the MCP." PRO itself is $15/mo or $150/yr (lifetime $599).

Fair-use limits (verbatim):

> - 120 requests a minute. Beyond that the server returns HTTP 429 with a Retry-After header.
> - 2,000 tool calls a UTC day. [...]
> - 250 motion breakdowns or code snippets a UTC day. [...]
> - 400 distinct shots' breakdowns or code in a calendar month. [...]
> - Devices: up to 2 for a key with one seat, and one per seat for a key with more than one seat.

Skills plugin (from `/llms.txt`): `/plugin marketplace add 60fps-Design/plugin` then `/plugin install 60fps@60fps-design` in Claude Code; `gemini extensions install https://github.com/60fps-Design/plugin` in Gemini CLI; `npx skills add 60fps-Design/plugin` elsewhere (skills only, server must be connected separately). Skill names: find-animation-opportunities, motion-system, feedback-states, motion-spec, motion-reference.

No REST/JSON API is advertised anywhere. The only programmatic interface is the paid MCP server.

## 2. Machine-readable endpoints

| URL | Exists | Content |
| --- | --- | --- |
| https://60fps.design/mcp | yes | Human docs/marketing page. MCP URL + setup config are license-gated; tools/pricing/limits partly stated. |
| https://60fps.design/llms.txt | yes | **Best artifact.** Full machine-readable description of the site and the MCP: server URL, 6 tools, auth (OAuth + Bearer), limits, pricing, skills, crawling guidance. |
| https://60fps.design/robots.txt | yes | Allows `*` and search/answer-engine bots; blocks training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, Meta-ExternalAgent, Bytespider). Points to the sitemap. |
| https://60fps.design/sitemap.xml | yes | 3,844 URLs. Public HTML index of every page; no structured per-item data. |

robots.txt verbatim (key lines):

```
# Search and answer engines
User-agent: Googlebot
User-agent: Bingbot
...
Allow: /

# Model training (the terms forbid it)
User-agent: GPTBot
User-agent: ClaudeBot
...
Disallow: /

User-agent: *
Allow: /

Sitemap: https://60fps.design/sitemap.xml
```

Sitemap composition (counted from the fetched XML): `/shots` 2281 (shot pages + filter pages), `/apps` 527, `/community` 443, `/motion` 300 (tag pages), `/snippets` 100, `/appsites` 99, `/glossary` 86, and exactly 1 each for `/storyboards`, `/mcp`, `/pro`, `/jobs`, `/why`, `/privacy`, `/terms`, `/`. Note: storyboard detail lives as `#shot` anchors on shot pages, so the sitemap has no individual storyboard URLs.

Crawling policy from `/llms.txt` (verbatim):

> AI agents and crawlers may use public 60fps pages to understand the structure, purpose, and content of the site.
> Respect any gated or Pro-only areas. Do not bypass authentication, payment, or access controls.
> Use canonical public URLs when referencing 60fps.

## 3. Storyboards / Community structure

Site nav counts observed on every page: Shots 2193, Apps 505, App Sites 99, Motion 175, Snippets 99, Community 330, Storyboards 67.

**Storyboards** (https://60fps.design/storyboards) — hand-curated, numbered breakdowns (067 down). Each entry is: number, linked shot title (e.g. "Binge Buddy Swipe Movie to Watched Waitlist Bucket Interaction" → `/shots/{slug}#shot`), then labelled metadata blocks *Psychology* (named principles), *Impacts* (outcome tags), *Interactions* (filter links), plus the app name. Only 5 are visible anonymously; the rest is gated: "Access all hand crafted storyboards with PRO subscription. Unlock with PRO." Data is HTML only, no JSON feed.

**Community** (https://60fps.design/community) — 330 posts, numbered 0330 down, each linking `/community/{slug}` labelled `NNNN • by @handle`; creator credited with a link to the original X/Threads post. Filter chips at `/community/filter/{slug}` (~100 filters). "Load More" pagination. Filtering is a PRO feature per `/llms.txt`. Posts are videos with descriptions and filter tags. `/llms.txt` requires crediting the creator by name and linking the original post.

## 4. Count confirmation (spot-check only)

- `/motion`: 175 items confirmed (nav counter and numbered list starting at 175, "Load More").
- `/snippets`: 99 confirmed (nav counter; page is a "Load More" grid of SwiftUI snippet cards, e.g. `/snippets/flashcard-swipe-gesture-tip-animation`).
- Shots/App Sites/Community/Storyboards homepage counters match above (2193 / 99 / 330 / 67). Detailed cataloging left to the other agents.

## 5. Verdict and recommendation

**Wire the MCP, but only with a paid seat.** There is no free JSON API and no bulk export. The MCP is the only supported programmatic access path, and it is exactly what this research workflow needs (`search_shots` for discovery, `get_motion_breakdown` + `get_motion_code` for the timing recipe, `get_related_shots` for alternatives). Free-text scraping gets you titles and tag lists, not the motion anatomy.

What it costs: $29/mo or $69/qtr per seat (Gumroad). Limits are generous for research use (120 req/min, 2,000 calls/day, 250 breakdowns/day, 400 distinct shots' breakdowns/month).

### OpenCode config we would add

OpenCode takes MCP servers in `opencode.json` (`mcp` map). Remote server, OAuth sign-in on first use (no key in file), matching the vendor's own guidance:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "60fps": {
      "type": "remote",
      "url": "https://mcp.60fps.design/mcp",
      "enabled": true
    }
  }
}
```

If the client does not complete OAuth, fall back to a Bearer header with the license key:

```json
{
  "mcp": {
    "60fps": {
      "type": "remote",
      "url": "https://mcp.60fps.design/mcp",
      "headers": { "Authorization": "Bearer <60FPS_LICENSE_KEY>" },
      "enabled": true
    }
  }
}
```

Tools exposed after auth: `search_shots` (or `60fps_search_shots`), `list_filters`, `get_shot`, `get_motion_breakdown`, `get_motion_code`, `get_related_shots` — all read-only. Optionally add the skills plugin (`npx skills add 60fps-Design/plugin`) for the higher-level workflows.

### Without a subscription

Manual fetch only: read `/llms.txt` for structure and use public HTML pages (`/`, shot pages, `/storyboards` first 5, `/community` index, `/snippets`) via webfetch. Respect robots.txt and never bypass the PRO/license gates. This yields titles, tags, psychology/impact metadata and creator credits, but no motion breakdowns or code.

### Blockers / open questions

- Need a purchase decision on the MCP seat ($29/mo or $69/qtr) and a license key before the config can be verified end-to-end.
- OAuth flow against `mcp.60fps.design` was not exercised (no key); the `/.well-known` metadata URLs are quoted from `/llms.txt`, not fetched.
- `/mcp` setup snippet is subscriber-gated, so the vendor's exact per-editor config text could not be quoted verbatim; the URL itself is confirmed by `/llms.txt`.
