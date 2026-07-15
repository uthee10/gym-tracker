# Onera Social Automation — Design Spec

**Date:** 2026-07-15 (revised same day: user switched to fully free + fully automated)
**Status:** Approved by user
**Scope:** Single-phase build — £0/month, automated end-to-end where officially possible.

## Goal

Automate Onera Hospitality's social content across Instagram, TikTok and WhatsApp:
content creation + cross-platform auto-publishing at £0/month. Official free APIs
only where they exist (Instagram, TikTok); zero ban-risk to the user's own WhatsApp
number (assisted-manual Status by default, optional dedicated-number bridge).

## Decisions made (with user)

| Decision | Choice |
|---|---|
| Automation goal | Content creation + posting, and cross-posting |
| Accounts | Instagram, TikTok, WhatsApp Business all exist (@onerahospitality) |
| Content types | Match-day graphics, captions + hashtags, template-based reels; content mix informed by niche research |
| WhatsApp role | Status (stories) posting + filterable customer views |
| WhatsApp risk | User accepts NO risk on their number → assisted-manual Status default; dedicated-number bridge optional |
| Approval flow | Veto model — auto-publish by default, "Hold" in sheet skips a row |
| Budget | £0/month, fully free tooling |
| Scheduler | GitHub Actions (private repo), free cron |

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

## Architecture

New folder: `onera-social/` in the repo (mirrored to a **private** GitHub repo so
Actions can run it and tokens stay in repo secrets).

Two scheduled GitHub Actions jobs:

1. **Weekly generator job** — reads fixture data from `onera-tickets/js/data.js`
   (+ `intl-data.js`), generates the coming week's content (graphics, captions,
   reel packs) as workflow artifacts + commits assets to the private repo, and
   appends one row per post to a `ContentQueue` tab in the existing OneraCRM
   Google Sheet (status: Scheduled / Hold / Posted). Every post is scheduled
   ≥24h ahead, giving a veto window.
2. **Publisher job** (cron, several times daily) — for each due row not marked
   Hold: publishes to Instagram via the official Graph API (feed, reels,
   stories), publishes to TikTok via the official Content Posting API (drafts
   pushed to the app inbox pre-audit → one in-app tap; fully direct post once
   TikTok audits the app), and emails the user the day's WhatsApp Status asset +
   caption for a one-tap manual post. Marks rows Posted.

£0/month: GitHub Actions free tier, official free APIs, Google Sheets, Gmail.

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

### 4. Queue with veto window
- `ContentQueue` tab added to the existing OneraCRM Google Sheet.
- Columns: PostID, ScheduledDateTime, Platform, PostType, Caption, AssetFile,
  Status (Scheduled/Hold/Posted/Failed), Notes.
- Every post is queued ≥24h before its slot. Default = auto-publish; user flips
  Status to Hold to veto a row. No action needed for normal operation.
- Rows written/read via a Google service account with edit access to the sheet
  (free; credentials in GitHub repo secrets).

### 5. Publishers
- **Instagram** — official Graph API (free): feed images, carousels, reels,
  stories. One-time setup: Meta developer app + IG Business login, long-lived
  token stored in repo secrets (auto-refreshed by the workflow).
- **TikTok** — official Content Posting API (free): pre-audit, video/carousel is
  pushed to the user's TikTok inbox as a ready draft (push notification → one
  tap to publish). Post-audit (application submitted during setup): direct
  fully-automatic publish.
- **WhatsApp Status** — no official API exists. Default: publisher emails the
  9:16 asset + caption to the user at post time for a one-tap manual Status
  post; zero risk to the business number. Optional drop-in upgrade (documented,
  not built until user gets a spare number): whatsapp-web.js bridge on a
  dedicated throwaway number, run on the user's PC via Task Scheduler.

### 6. Customer filtering (WhatsApp CRM ask)
Already exists in OneraCRM.gs: Customers sheet with Teams, TrustTier and
EngagementLevel (Enquired/Quoted/Bought) columns and sheet filters. No new build.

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
- Generator is idempotent per week: re-running regenerates assets without
  duplicating queue rows (PostID = hash of fixture+type+date).
- Publisher failures (API error, expired token): row marked Failed with the
  error in Notes, user emailed; next cron run retries Failed rows once.
- Token expiry guarded: workflow refreshes the IG long-lived token before it
  lapses and alerts by email if refresh fails.

## Testing

- First generator run produces a full sample week committed for user review;
  publisher runs in dry-run mode (logs what it would post) until the user
  flips a repo variable to live.
- Graphics are screenshot-verified against the brand look per the project's
  CLAUDE.md screenshot-comparison workflow (≥2 rounds).
- Data guards unit-tested against known TBC/£0 fixtures in data.js.
- First live posts: one test post per platform, verified visually in each app.

## One-time setup the user must do (guided, all free)

- Convert/confirm Instagram as a Professional (Business) account linked to a
  Facebook Page; approve the Meta developer app connection.
- Approve the TikTok developer app connection; audit application submitted
  (pre-audit, TikTok posts arrive as one-tap drafts in the app).
- Create the private GitHub repo (or grant access) and add secrets.
- Share the OneraCRM Google Sheet with the service account email.

## Out of scope

- WhatsApp 1:1 auto-replies (official Business API) — separate future project.
- Paid ads, analytics dashboards, follower-growth tactics.
- Fully AI-generated video.
- WhatsApp bridge on a dedicated number — documented as an upgrade, built only
  when the user obtains a spare number.
