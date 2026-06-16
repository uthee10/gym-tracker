# Civil Service Job Scraper — Design Spec
**Date:** 2026-05-25  
**Status:** Approved

---

## Overview

A Python script that runs daily via GitHub Actions, scrapes the Civil Service Jobs website for flexible working roles in London and within ~1 hour's drive of Egham TW20, and emails new matches to `uthmaanibnabdulmaalik@gmail.com`. No cost. No maintenance after setup.

---

## Repository

- **Name:** `civil-service-jobs` (new GitHub repo under `uthee10`)
- **Visibility:** Private (contains email credentials as GitHub Secrets)

---

## File Structure

```
civil-service-jobs/
├── .github/
│   └── workflows/
│       └── scrape.yml          # GitHub Actions cron schedule
├── scraper.py                  # Main script — scrape, filter, email
├── seen_jobs.json              # Persisted list of job IDs already emailed
├── requirements.txt            # Python dependencies
└── README.md                   # Setup instructions
```

---

## Data Source

**URL:** `https://www.civilservicejobs.service.gov.uk/csr/jobs.cgi`

The script performs two searches using HTTP GET requests with query parameters:

### Search 1 — London
```
action=search_jobs
&keyword=
&location=london
&location_type=0
&workingpattern=4          # 4 = Flexible working
&page=1
```

### Search 2 — Egham area (30-mile radius)
```
action=search_jobs
&keyword=
&postcode=TW20+0AA
&distance=30
&workingpattern=4
&page=1
```

Both searches paginate through all result pages. The 30-mile radius from Egham TW20 covers:
- Surrey (Guildford, Woking, Reigate, Staines)
- Berkshire (Windsor, Slough, Reading outskirts)
- West/Southwest London (Richmond, Kingston, Uxbridge, Heathrow area)

---

## Scraping Logic

1. Send GET requests to both search URLs (with pagination)
2. Parse HTML response using `BeautifulSoup`
3. Extract per job: `job_id`, `title`, `department`, `location`, `salary`, `closing_date`, `url`
4. Deduplicate results (a job may appear in both searches)
5. Load `seen_jobs.json` — a list of previously emailed job IDs
6. Filter to jobs whose `job_id` is NOT in `seen_jobs.json` → these are "new"
7. Append all found job IDs (new + existing) to `seen_jobs.json` and commit back to the repo
8. If new jobs exist → send email digest
9. If no new jobs → exit silently (no email)

---

## Email Format

**Sent via:** Gmail SMTP (`smtp.gmail.com:587`) using Python `smtplib`  
**From:** `uthmaanibnabdulmaalik@gmail.com` (authenticated via App Password)  
**To:** `uthmaanibnabdulmaalik@gmail.com`

**Subject:** `🏛️ N new Civil Service jobs — DD Mon YYYY`

**Body (plain text):**
```
N new jobs found matching your criteria (flexible working, London / within 30mi of Egham).

──────────────────────────────────────
{Job Title} — {Department}
📍 {Location}  💷 {Salary}
🗓 Closes: {Closing Date}
🔗 {Direct URL}
──────────────────────────────────────
{... repeated for each job ...}

You'll only receive an email when new jobs appear.
Civil Service Jobs Scraper · github.com/uthee10/civil-service-jobs
```

---

## Persistence — seen_jobs.json

```json
{
  "last_run": "2026-05-25",
  "seen_ids": ["12345", "67890", "11111"]
}
```

- Stored in the repo root
- Updated and committed back to `main` by the GitHub Actions workflow after every run
- Ensures no duplicate emails across days

---

## GitHub Actions Workflow

**File:** `.github/workflows/scrape.yml`

```yaml
name: Civil Service Job Scraper
on:
  schedule:
    - cron: '0 7 * * *'   # 7am UTC = 8am UK time (BST)
  workflow_dispatch:        # Allow manual trigger for testing

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: pip install -r requirements.txt
      - run: python scraper.py
        env:
          GMAIL_ADDRESS: ${{ secrets.GMAIL_ADDRESS }}
          GMAIL_APP_PASSWORD: ${{ secrets.GMAIL_APP_PASSWORD }}
      - name: Commit updated seen_jobs.json
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add seen_jobs.json
          git diff --staged --quiet || git commit -m "chore: update seen_jobs.json [skip ci]"
          git push
```

---

## GitHub Secrets Required

| Secret | Value |
|---|---|
| `GMAIL_ADDRESS` | `uthmaanibnabdulmaalik@gmail.com` |
| `GMAIL_APP_PASSWORD` | 16-character App Password from Google Account |

---

## Dependencies (requirements.txt)

```
requests==2.31.0
beautifulsoup4==4.12.3
lxml==5.1.0
```

---

## One-Time Setup Steps (for user)

1. Create repo `civil-service-jobs` on GitHub (private)
2. Enable Gmail 2FA → generate App Password → copy 16-char code
3. In repo Settings → Secrets → add `GMAIL_ADDRESS` and `GMAIL_APP_PASSWORD`
4. Push code — GitHub Actions runs automatically at 8am daily

---

## Error Handling

- **Network error / site down:** Script catches exceptions, prints error to Actions log, exits without crashing. No email sent. Retries next day automatically.
- **No results returned:** Exits silently. No email.
- **Invalid HTML structure (site redesign):** Scraper logs a parse warning. Maintainer is notified via GitHub Actions failure email (GitHub sends these automatically).
- **Gmail auth failure:** Actions step fails → GitHub sends failure notification email automatically.

---

## Out of Scope

- SMS / WhatsApp alerts
- Salary or grade filtering
- Keyword/department filtering
- A web dashboard
- Job application tracking
- Multiple users
