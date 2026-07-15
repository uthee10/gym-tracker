# Onera Social Automation — Design Spec

**Date:** 2026-07-15
**Status:** Approved by user (approach A, "free-first pipeline")
**Scope:** Phase 1 build. Phase 2 is outlined for upgrade-path compatibility only.

## Goal

Automate Onera Hospitality's social content across Instagram, TikTok and WhatsApp:
content creation + cross-platform posting, with a human review queue before anything
publishes. Start at £0/month; upgrade to fully automatic publishing (~£5/month VPS)
only once the content demonstrably drives enquiries.

## Decisions made (with user)

| Decision | Choice |
|---|---|
| Automation goal | Content creation + posting, and cross-posting |
| Accounts | Instagram, TikTok, WhatsApp Business all exist (@onerahospitality) |
| Content types | Match-day graphics, captions + hashtags, template-based reels; content mix informed by niche research |
| WhatsApp role | Status (stories) posting + filterable customer views |
| Approval flow | Review queue — nothing auto-publishes in Phase 1 |
| Budget | Free first; paid (~£5/mo VPS) only after traction |
| Approach | A — free-first two-phase pipeline |

## Niche research findings (drives the content calendar)

- Short-form video 3–5×/week is the highest-engagement format; POV matchday /
  "what £X hospitality actually gets you" / seat-view reveals are the proven formats
  for ticket & hospitality sellers.
- Engagement-first, sell-later: at most ~1 in 4 posts is a direct sell.
- Branded fixture graphics, countdowns and fixture-release-day drops work on the
  Instagram feed and are 100% generatable from existing fixture data.
- WhatsApp Status is the "inner circle" channel: early-access drops and scarcity
  posts to warm leads.
- Constraint acknowledged: real POV video cannot be fully auto-generated. The system
  automates everything around it (shot-list prompts, editing templates, captions,
  scheduling); filming stays human.

Sources: contentstadium.com football content guide, Sportico ticket-sales social
strategies, Deloitte Digital sports social report.

## Architecture (Phase 1)

New folder: `onera-social/` in the repo root.

A Node content engine, run once a week by one command, that:

1. Reads fixture data from `onera-tickets/js/data.js` (+ `intl-data.js`) — the same
   source of truth as the website.
2. Generates a week of platform-ready content into `onera-social/output/<week>/`.
3. Appends one row per post to a `ContentQueue` tab in the existing OneraCRM Google
   Sheet (status: Draft → Approved → Posted).
4. User reviews on phone, flips rows to Approved, then follows a 10-minute posting
   runbook using free native schedulers.

No servers, no paid APIs, no developer-app approvals in Phase 1.

## Components

### 1. Graphics generator
- Branded HTML/CSS templates rendered to PNG via the existing Puppeteer setup
  (`screenshot.mjs` workflow / installed Chrome).
- Uses Onera brand colours and the club crests already used by the site.
- Template types:
  - Match announcement (1:1 feed)
  - Countdown — T-7 and T-1 (1:1 feed)
  - Fixture-release-day drop (1:1 feed)
  - "Hospitality from £X" price card (1:1 feed)
  - 9:16 Status/story variant of each of the above
- Data guards (same rules as the site): fixtures with TBC opponents are skipped;
  £0/null prices render as "Enquire", never a number.

### 2. Reel / carousel builder
- Converts a graphic set into:
  - a TikTok photo-carousel pack (ordered PNGs + caption), and
  - an ffmpeg slideshow MP4 (user adds trending audio in-app — required for
    commercial accounts anyway).
- Generates a weekly "film this" shot-list prompt (e.g. "POV walking into the
  Stamford Bridge hospitality lounge") so the top-performing human-shot format is
  scheduled, not forgotten.

### 3. Caption engine
- Per-platform, per-post-type caption library with slot-filling: {teams, date,
  price, ground, competition}.
- Rotating hooks and per-platform hashtag sets to avoid repetition.
- Free and deterministic; AI-polished variants are an optional extra during a
  Claude session, not a dependency.

### 4. Review queue
- `ContentQueue` tab added to the existing OneraCRM Google Sheet.
- Columns: PostID, ScheduledDate, Platform, PostType, Caption, AssetFile, Status
  (Draft/Approved/Posted), Notes.
- Assets referenced by filename in `onera-social/output/<week>/`.
- Queue rows are written by the engine via the sheet's Apps Script web app
  endpoint (same doPost pattern OneraCRM already uses) or CSV import fallback.

### 5. Posting runbook (Phase 1 distribution)
One-page checklist, ~10 min/week after approval:
- Instagram: bulk-schedule approved posts in Meta Business Suite (free).
- TikTok: schedule in TikTok Studio (free).
- WhatsApp Status: post 9:16 assets from phone.
- Mark rows Posted.

### 6. Customer filtering (WhatsApp CRM ask)
Already exists in OneraCRM.gs: Customers sheet with Teams, TrustTier and
EngagementLevel (Enquired/Quoted/Bought) columns and sheet filters. No new build.
Phase 2 adds automatic contact capture via WAHA instead of Twilio.

## Content calendar logic

Rule-driven, generated from data — not guesswork:
- Countdown posts trigger off fixture dates (T-7, T-1).
- Fixture-release-day content triggers off the known release-date calendar
  (PL/UCL/etc. dates already tracked in project memory).
- Weekly mix target: 3–5 short-form pieces (carousel/slideshow/filmed), 2–3 feed
  graphics, 2 Status posts.
- Tone budget: max ~1 in 4 posts is a direct sell; the rest are
  engagement/anticipation content.

## Error handling

- TBC opponents → fixture excluded from generation.
- Missing/zero price → "Enquire" rendering, never £0.
- Dates formatted from the same data files as the site, so social can never
  contradict the website.
- Engine is idempotent per week: re-running regenerates assets without
  duplicating queue rows (PostID = hash of fixture+type+date).

## Testing

- First run produces a full sample week for user review before anything is
  scheduled anywhere.
- Graphics are screenshot-verified against the brand look per the project's
  CLAUDE.md screenshot-comparison workflow (≥2 rounds).
- Data guards unit-tested against known TBC/£0 fixtures in data.js.

## Phase 2 (outline only — not in scope now)

Trigger: content demonstrably driving enquiries.
- ~£5/mo VPS (Hetzner/DigitalOcean) running Docker: Postiz (open-source scheduler;
  auto-publish to IG + TikTok via its API) + WAHA (WhatsApp Status auto-posting +
  contact sync into the CRM; dedicated number to contain ban risk).
- The content engine already emits queue rows + assets; Phase 2 swaps the manual
  runbook for API calls to Postiz/WAHA. No changes to generation or review flow.

## Out of scope

- Auto-publishing of any kind in Phase 1.
- WhatsApp 1:1 auto-replies (official Business API) — separate future project.
- Paid ads, analytics dashboards, follower-growth tactics.
- Fully AI-generated video.
