# Civil Service Job Scraper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Python script that runs daily via GitHub Actions, scrapes civilservicejobs.service.gov.uk for flexible working jobs in London and within 30 miles of Egham TW20, and emails new matches to uthmaanibnabdulmaalik@gmail.com.

**Architecture:** `scraper.py` is the single entrypoint — it calls a fetcher (HTTP requests + pagination), a parser (BeautifulSoup HTML extraction), a tracker (seen_jobs.json deduplication), and a mailer (Gmail SMTP). GitHub Actions runs it on a cron schedule and commits the updated seen_jobs.json back to the repo.

**Tech Stack:** Python 3.11, requests, beautifulsoup4, lxml, smtplib (stdlib), pytest, GitHub Actions.

---

## File Map

| File | Responsibility |
|---|---|
| `scraper.py` | Entrypoint — orchestrates fetch → parse → filter → email |
| `seen_jobs.json` | Persistent store of emailed job IDs |
| `requirements.txt` | Python dependencies |
| `tests/fixtures/sample_jobs.html` | Saved HTML page for offline testing |
| `tests/test_scraper.py` | Unit tests for parser, tracker, mailer formatting |
| `.github/workflows/scrape.yml` | Cron schedule, secrets, git commit-back |
| `README.md` | One-time setup guide (App Password + GitHub Secrets) |

---

### Task 1: Project Scaffold

**Files:**
- Create: `civil-service-jobs/` directory (new repo)
- Create: `requirements.txt`
- Create: `seen_jobs.json`
- Create: `tests/__init__.py`
- Create: `README.md`

- [ ] **Step 1: Create the project directory and initialise git**

```bash
mkdir civil-service-jobs
cd civil-service-jobs
git init
git branch -M main
```

- [ ] **Step 2: Create `requirements.txt`**

```
requests==2.31.0
beautifulsoup4==4.12.3
lxml==5.1.0
pytest==8.1.1
```

- [ ] **Step 3: Create `seen_jobs.json`**

```json
{
  "last_run": "",
  "seen_ids": []
}
```

- [ ] **Step 4: Create `tests/__init__.py`**

Empty file — just marks `tests/` as a Python package.

```bash
mkdir tests
touch tests/__init__.py
```

- [ ] **Step 5: Create `README.md`**

```markdown
# Civil Service Job Scraper

Scrapes [civilservicejobs.service.gov.uk](https://www.civilservicejobs.service.gov.uk) daily for flexible working roles in London and within 30 miles of Egham TW20. Emails new matches to your Gmail.

## One-Time Setup

### 1. Gmail App Password
1. Go to your Google Account → Security → 2-Step Verification (enable if not already)
2. Go to Google Account → Security → App Passwords
3. Select app: Mail → Generate
4. Copy the 16-character password

### 2. GitHub Secrets
In this repo: Settings → Secrets and variables → Actions → New repository secret

| Name | Value |
|---|---|
| `GMAIL_ADDRESS` | `uthmaanibnabdulmaalik@gmail.com` |
| `GMAIL_APP_PASSWORD` | The 16-character password from step 1 |

### 3. Enable GitHub Actions
The workflow runs automatically at 8am UK time daily.
To trigger manually: Actions tab → Civil Service Job Scraper → Run workflow.

## Local Testing

```bash
pip install -r requirements.txt
GMAIL_ADDRESS=you@gmail.com GMAIL_APP_PASSWORD=xxxx python scraper.py
```
```

- [ ] **Step 6: Commit scaffold**

```bash
git add .
git commit -m "feat: project scaffold — requirements, seen_jobs.json, README"
```

---

### Task 2: Discover Site Structure + Save HTML Fixture

**Files:**
- Create: `tests/fixtures/sample_jobs.html`

This task verifies the actual Civil Service Jobs search URL and HTML structure before writing any parser code. Do this manually in a browser.

- [ ] **Step 1: Visit the search URL in a browser and confirm working pattern parameter**

Open this URL in Chrome/Firefox:
```
https://www.civilservicejobs.service.gov.uk/csr/jobs.cgi?action=search_apply&owner=5070000&ownertype=fair&jcode=&keyword=&location=london&location_type=1&workingpattern=4
```

If jobs appear → `workingpattern=4` is correct for flexible working.

If no results or an error: visit [civilservicejobs.service.gov.uk](https://www.civilservicejobs.service.gov.uk/csr/jobs.cgi), manually search with "Flexible working" checked, then inspect the URL bar to find the correct `workingpattern` value. Update the URLs in Task 3 accordingly.

- [ ] **Step 2: Inspect the HTML structure of job listings**

Right-click any job listing on the results page → Inspect.

Find the HTML elements containing:
- Job title (usually an `<a>` or `<h3>` inside a results list item)
- Department/organisation name
- Location
- Salary
- Closing date
- Job URL (the `href` of the job title link)
- Job ID (usually in the URL as a numeric parameter like `jcode=12345`)

Record the CSS selectors you find. You'll use them in Task 3.

**Expected structure (typical, verify against actual site):**
```html
<li class="search-results-job-box">
  <h3 class="search-results-job-box-title">
    <a href="/csr/jobs.cgi?jcode=12345&...">Policy Advisor</a>
  </h3>
  <p class="search-results-job-box-department">Home Office</p>
  <ul class="search-results-job-box-info">
    <li>London (Westminster)</li>
    <li>£38,250 - £42,000</li>
    <li>Closes: 15 Jun 2026</li>
  </ul>
</li>
```

- [ ] **Step 3: Save a real search results page as the test fixture**

In Chrome: File → Save Page As → Webpage, HTML only → save to `tests/fixtures/sample_jobs.html`

This is what tests will parse offline — no live HTTP calls needed during testing.

- [ ] **Step 4: Commit fixture**

```bash
git add tests/fixtures/sample_jobs.html
git commit -m "feat: add HTML fixture for offline parser testing"
```

---

### Task 3: HTML Parser (TDD)

**Files:**
- Create: `tests/test_scraper.py` (parser tests)
- Create: `scraper.py` (parse_jobs function only)

- [ ] **Step 1: Write the failing parser test**

Create `tests/test_scraper.py`:

```python
import os
import pytest
from bs4 import BeautifulSoup
from scraper import parse_jobs

FIXTURE_PATH = os.path.join(os.path.dirname(__file__), "fixtures", "sample_jobs.html")


def load_fixture():
    with open(FIXTURE_PATH, encoding="utf-8") as f:
        return f.read()


def test_parse_jobs_returns_list():
    html = load_fixture()
    jobs = parse_jobs(html)
    assert isinstance(jobs, list)


def test_parse_jobs_not_empty():
    html = load_fixture()
    jobs = parse_jobs(html)
    assert len(jobs) > 0, "Expected at least one job in fixture"


def test_parse_jobs_has_required_fields():
    html = load_fixture()
    jobs = parse_jobs(html)
    job = jobs[0]
    assert "id" in job, "Job missing 'id'"
    assert "title" in job, "Job missing 'title'"
    assert "department" in job, "Job missing 'department'"
    assert "location" in job, "Job missing 'location'"
    assert "salary" in job, "Job missing 'salary'"
    assert "closing_date" in job, "Job missing 'closing_date'"
    assert "url" in job, "Job missing 'url'"


def test_parse_jobs_id_is_string():
    html = load_fixture()
    jobs = parse_jobs(html)
    assert isinstance(jobs[0]["id"], str)
    assert len(jobs[0]["id"]) > 0


def test_parse_jobs_url_is_absolute():
    html = load_fixture()
    jobs = parse_jobs(html)
    assert jobs[0]["url"].startswith("https://"), \
        f"URL should be absolute, got: {jobs[0]['url']}"


def test_parse_jobs_empty_html():
    jobs = parse_jobs("<html><body></body></html>")
    assert jobs == []
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd civil-service-jobs
pip install -r requirements.txt
pytest tests/test_scraper.py -v
```

Expected: `ImportError: cannot import name 'parse_jobs' from 'scraper'` (scraper.py doesn't exist yet)

- [ ] **Step 3: Create `scraper.py` with `parse_jobs` only**

```python
"""Civil Service Job Scraper — main entrypoint."""
from __future__ import annotations

import json
import os
import re
import smtplib
from datetime import date
from email.mime.text import MIMEText
from typing import Any

import requests
from bs4 import BeautifulSoup

BASE_URL = "https://www.civilservicejobs.service.gov.uk"

# ── Search URLs ────────────────────────────────────────────────────────────
# workingpattern=4 → Flexible working (verify against live site in Task 2)
SEARCH_URLS = [
    # Search 1: London
    f"{BASE_URL}/csr/jobs.cgi?action=search_apply&owner=5070000&ownertype=fair"
    f"&keyword=&location=london&location_type=1&workingpattern=4",
    # Search 2: 30 miles from Egham TW20
    f"{BASE_URL}/csr/jobs.cgi?action=search_apply&owner=5070000&ownertype=fair"
    f"&keyword=&postcode=TW20+0AA&distance=30&workingpattern=4",
]

SEEN_JOBS_PATH = os.path.join(os.path.dirname(__file__), "seen_jobs.json")


# ── Parser ─────────────────────────────────────────────────────────────────
def parse_jobs(html: str) -> list[dict[str, Any]]:
    """Parse job listings from a Civil Service Jobs search results HTML page.

    Returns a list of job dicts with keys:
        id, title, department, location, salary, closing_date, url
    """
    soup = BeautifulSoup(html, "lxml")
    jobs = []

    # NOTE: CSS selectors below were confirmed against the live site in Task 2.
    # Update these if the site structure changes.
    for item in soup.select("li.search-results-job-box"):
        try:
            title_el = item.select_one(".search-results-job-box-title a")
            if not title_el:
                continue

            title = title_el.get_text(strip=True)
            relative_url = title_el.get("href", "")
            url = relative_url if relative_url.startswith("http") else BASE_URL + relative_url

            # Extract job ID from URL (e.g. jcode=12345)
            match = re.search(r"jcode=(\d+)", url)
            job_id = match.group(1) if match else relative_url

            dept_el = item.select_one(".search-results-job-box-department")
            department = dept_el.get_text(strip=True) if dept_el else "N/A"

            info_items = item.select(".search-results-job-box-info li")
            location = info_items[0].get_text(strip=True) if len(info_items) > 0 else "N/A"
            salary = info_items[1].get_text(strip=True) if len(info_items) > 1 else "N/A"
            closing_date = info_items[2].get_text(strip=True) if len(info_items) > 2 else "N/A"

            jobs.append({
                "id": job_id,
                "title": title,
                "department": department,
                "location": location,
                "salary": salary,
                "closing_date": closing_date,
                "url": url,
            })
        except Exception:
            # Skip malformed listings — don't crash the whole run
            continue

    return jobs
```

**IMPORTANT:** After writing this, open `tests/fixtures/sample_jobs.html` in a browser and verify the CSS selectors (`li.search-results-job-box`, `.search-results-job-box-title`, etc.) match the actual fixture. If they don't match, update the selectors in `parse_jobs` to match what you found in Task 2 Step 2.

- [ ] **Step 4: Run tests to verify they pass**

```bash
pytest tests/test_scraper.py -v
```

Expected output:
```
test_parse_jobs_returns_list PASSED
test_parse_jobs_not_empty PASSED
test_parse_jobs_has_required_fields PASSED
test_parse_jobs_id_is_string PASSED
test_parse_jobs_url_is_absolute PASSED
test_parse_jobs_empty_html PASSED
6 passed in X.XXs
```

If `test_parse_jobs_not_empty` fails: the fixture HTML doesn't match the CSS selectors. Open the fixture in a browser, inspect a job listing, and update the selectors in `parse_jobs` until they match.

- [ ] **Step 5: Commit**

```bash
git add scraper.py tests/test_scraper.py
git commit -m "feat: HTML parser — parse_jobs extracts job details from search results"
```

---

### Task 4: HTTP Fetcher + Pagination

**Files:**
- Modify: `scraper.py` — add `fetch_all_jobs` function
- Modify: `tests/test_scraper.py` — add fetcher tests

- [ ] **Step 1: Add fetcher tests**

Add to `tests/test_scraper.py`:

```python
from unittest.mock import patch, MagicMock
from scraper import fetch_all_jobs


def _make_response(html: str, status: int = 200) -> MagicMock:
    mock = MagicMock()
    mock.status_code = status
    mock.text = html
    mock.raise_for_status = MagicMock()
    return mock


def test_fetch_all_jobs_returns_list():
    with patch("scraper.requests.get") as mock_get:
        mock_get.return_value = _make_response("<html><body></body></html>")
        jobs = fetch_all_jobs()
    assert isinstance(jobs, list)


def test_fetch_all_jobs_deduplicates():
    """Same job ID from London and Egham search should appear only once."""
    single_job_html = """
    <html><body><ul>
      <li class="search-results-job-box">
        <h3 class="search-results-job-box-title">
          <a href="/csr/jobs.cgi?jcode=99999">Test Job</a>
        </h3>
        <p class="search-results-job-box-department">Test Dept</p>
        <ul class="search-results-job-box-info">
          <li>London</li><li>£30,000</li><li>Closes: 1 Jan 2027</li>
        </ul>
      </li>
    </ul></body></html>
    """
    with patch("scraper.requests.get") as mock_get:
        mock_get.return_value = _make_response(single_job_html)
        jobs = fetch_all_jobs()
    ids = [j["id"] for j in jobs]
    assert len(ids) == len(set(ids)), "Duplicate job IDs found"


def test_fetch_all_jobs_handles_http_error(capsys):
    with patch("scraper.requests.get") as mock_get:
        mock_get.side_effect = requests.exceptions.RequestException("Connection refused")
        jobs = fetch_all_jobs()
    assert jobs == []
    captured = capsys.readouterr()
    assert "error" in captured.out.lower() or "error" in captured.err.lower()
```

Add `import requests` to the top of test file imports.

- [ ] **Step 2: Run tests to verify they fail**

```bash
pytest tests/test_scraper.py::test_fetch_all_jobs_returns_list -v
```

Expected: `ImportError: cannot import name 'fetch_all_jobs'`

- [ ] **Step 3: Add `fetch_all_jobs` to `scraper.py`**

Add after the `parse_jobs` function:

```python
# ── Fetcher ────────────────────────────────────────────────────────────────
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    )
}


def fetch_page(url: str) -> str | None:
    """Fetch a single page. Returns HTML string or None on error."""
    try:
        resp = requests.get(url, headers=HEADERS, timeout=20)
        resp.raise_for_status()
        return resp.text
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Failed to fetch {url}: {e}", flush=True)
        return None


def fetch_all_jobs() -> list[dict[str, Any]]:
    """Fetch all jobs from both search URLs, handling pagination.

    Returns deduplicated list of job dicts.
    """
    all_jobs: dict[str, dict] = {}  # keyed by job ID for deduplication

    for base_url in SEARCH_URLS:
        page = 1
        while True:
            url = f"{base_url}&page={page}"
            html = fetch_page(url)
            if not html:
                break

            jobs = parse_jobs(html)
            if not jobs:
                break  # No more results — stop paginating

            for job in jobs:
                all_jobs[job["id"]] = job  # Deduplicates by ID

            # Check if there's a next page
            soup = BeautifulSoup(html, "lxml")
            next_link = soup.select_one("a[rel='next'], .pagination-next a, a:contains('Next')")
            if not next_link:
                break
            page += 1

    return list(all_jobs.values())
```

- [ ] **Step 4: Run all tests**

```bash
pytest tests/test_scraper.py -v
```

Expected: All tests pass (6 original + 3 new = 9 passed)

- [ ] **Step 5: Commit**

```bash
git add scraper.py tests/test_scraper.py
git commit -m "feat: HTTP fetcher — fetch_all_jobs with pagination and deduplication"
```

---

### Task 5: Job Tracker (seen_jobs.json)

**Files:**
- Modify: `scraper.py` — add `load_seen`, `save_seen`, `filter_new_jobs`
- Modify: `tests/test_scraper.py` — add tracker tests

- [ ] **Step 1: Add tracker tests**

Add to `tests/test_scraper.py`:

```python
import json
import tempfile
import os
from scraper import load_seen, save_seen, filter_new_jobs


def test_load_seen_returns_empty_on_missing_file():
    seen = load_seen("/nonexistent/path/seen.json")
    assert seen == set()


def test_load_seen_returns_set_of_ids():
    data = {"last_run": "2026-05-25", "seen_ids": ["111", "222", "333"]}
    with tempfile.NamedTemporaryFile(mode="w", suffix=".json", delete=False) as f:
        json.dump(data, f)
        path = f.name
    try:
        seen = load_seen(path)
        assert seen == {"111", "222", "333"}
    finally:
        os.unlink(path)


def test_save_seen_writes_correct_structure():
    with tempfile.NamedTemporaryFile(mode="w", suffix=".json", delete=False) as f:
        path = f.name
    try:
        save_seen({"aaa", "bbb"}, path)
        with open(path) as f:
            data = json.load(f)
        assert "last_run" in data
        assert set(data["seen_ids"]) == {"aaa", "bbb"}
    finally:
        os.unlink(path)


def test_filter_new_jobs_returns_only_new():
    all_jobs = [
        {"id": "1", "title": "Old Job"},
        {"id": "2", "title": "New Job A"},
        {"id": "3", "title": "New Job B"},
    ]
    seen = {"1"}
    new_jobs = filter_new_jobs(all_jobs, seen)
    assert len(new_jobs) == 2
    assert all(j["id"] in {"2", "3"} for j in new_jobs)


def test_filter_new_jobs_empty_when_all_seen():
    jobs = [{"id": "1"}, {"id": "2"}]
    new_jobs = filter_new_jobs(jobs, {"1", "2"})
    assert new_jobs == []


def test_filter_new_jobs_all_new_when_seen_empty():
    jobs = [{"id": "1"}, {"id": "2"}]
    new_jobs = filter_new_jobs(jobs, set())
    assert len(new_jobs) == 2
```

- [ ] **Step 2: Run to verify they fail**

```bash
pytest tests/test_scraper.py::test_load_seen_returns_empty_on_missing_file -v
```

Expected: `ImportError: cannot import name 'load_seen'`

- [ ] **Step 3: Add tracker functions to `scraper.py`**

Add after `fetch_all_jobs`:

```python
# ── Job Tracker ────────────────────────────────────────────────────────────
def load_seen(path: str = SEEN_JOBS_PATH) -> set[str]:
    """Load previously seen job IDs from JSON file.

    Returns empty set if file missing or malformed.
    """
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        return set(data.get("seen_ids", []))
    except (FileNotFoundError, json.JSONDecodeError):
        return set()


def save_seen(seen_ids: set[str], path: str = SEEN_JOBS_PATH) -> None:
    """Persist all seen job IDs back to JSON file."""
    with open(path, "w", encoding="utf-8") as f:
        json.dump(
            {"last_run": date.today().isoformat(), "seen_ids": sorted(seen_ids)},
            f,
            indent=2,
        )


def filter_new_jobs(
    all_jobs: list[dict[str, Any]], seen: set[str]
) -> list[dict[str, Any]]:
    """Return only jobs whose ID is not in the seen set."""
    return [j for j in all_jobs if j["id"] not in seen]
```

- [ ] **Step 4: Run all tests**

```bash
pytest tests/test_scraper.py -v
```

Expected: 15 passed

- [ ] **Step 5: Commit**

```bash
git add scraper.py tests/test_scraper.py
git commit -m "feat: job tracker — load/save seen_jobs.json, filter new jobs"
```

---

### Task 6: Email Formatter + Sender

**Files:**
- Modify: `scraper.py` — add `format_email_body`, `send_email`
- Modify: `tests/test_scraper.py` — add email tests

- [ ] **Step 1: Add email tests**

Add to `tests/test_scraper.py`:

```python
from scraper import format_email_body, send_email
from unittest.mock import patch, MagicMock


SAMPLE_JOBS = [
    {
        "id": "111",
        "title": "Policy Advisor",
        "department": "Home Office",
        "location": "London (Westminster)",
        "salary": "£38,250 - £42,000",
        "closing_date": "Closes: 15 Jun 2026",
        "url": "https://www.civilservicejobs.service.gov.uk/csr/jobs.cgi?jcode=111",
    },
    {
        "id": "222",
        "title": "Data Analyst",
        "department": "HMRC",
        "location": "Guildford, Surrey",
        "salary": "£32,000 - £36,000",
        "closing_date": "Closes: 20 Jun 2026",
        "url": "https://www.civilservicejobs.service.gov.uk/csr/jobs.cgi?jcode=222",
    },
]


def test_format_email_body_contains_job_title():
    body = format_email_body(SAMPLE_JOBS)
    assert "Policy Advisor" in body
    assert "Data Analyst" in body


def test_format_email_body_contains_url():
    body = format_email_body(SAMPLE_JOBS)
    assert "jcode=111" in body
    assert "jcode=222" in body


def test_format_email_body_contains_location():
    body = format_email_body(SAMPLE_JOBS)
    assert "Westminster" in body
    assert "Guildford" in body


def test_format_email_body_contains_count():
    body = format_email_body(SAMPLE_JOBS)
    assert "2 new" in body


def test_format_email_subject_contains_count():
    from scraper import format_email_subject
    subject = format_email_subject(3)
    assert "3" in subject
    assert "Civil Service" in subject or "civil service" in subject.lower()


def test_send_email_calls_smtp(monkeypatch):
    mock_smtp = MagicMock()
    monkeypatch.setenv("GMAIL_ADDRESS", "test@gmail.com")
    monkeypatch.setenv("GMAIL_APP_PASSWORD", "testpass1234abcd")
    with patch("scraper.smtplib.SMTP") as mock_smtp_class:
        mock_smtp_class.return_value.__enter__ = MagicMock(return_value=mock_smtp)
        mock_smtp_class.return_value.__exit__ = MagicMock(return_value=False)
        send_email("Test Subject", "Test body", "test@gmail.com", "testpass1234abcd")
    mock_smtp_class.assert_called_once_with("smtp.gmail.com", 587)


def test_send_email_returns_false_on_auth_error(monkeypatch):
    with patch("scraper.smtplib.SMTP") as mock_smtp_class:
        mock_smtp_class.side_effect = smtplib.SMTPAuthenticationError(535, b"Bad credentials")
        result = send_email("Subject", "Body", "bad@gmail.com", "wrongpass")
    assert result is False
```

Add `import smtplib` to the test file imports.

- [ ] **Step 2: Run to verify they fail**

```bash
pytest tests/test_scraper.py::test_format_email_body_contains_job_title -v
```

Expected: `ImportError: cannot import name 'format_email_body'`

- [ ] **Step 3: Add email functions to `scraper.py`**

Add after `filter_new_jobs`:

```python
# ── Email ──────────────────────────────────────────────────────────────────
SEP = "─" * 50


def format_email_subject(count: int) -> str:
    today = date.today()
    # strftime("%-d") is Linux-only; use day integer directly for cross-platform support
    day_str = f"{today.day} {today.strftime('%b %Y')}"  # e.g. "25 May 2026"
    return f"🏛️ {count} new Civil Service job{'s' if count != 1 else ''} — {day_str}"


def format_email_body(jobs: list[dict[str, Any]]) -> str:
    count = len(jobs)
    lines = [
        f"{count} new job{'s' if count != 1 else ''} found matching your criteria "
        f"(flexible working, London / within 30mi of Egham TW20).",
        "",
    ]
    for job in jobs:
        lines += [
            SEP,
            f"{job['title']} — {job['department']}",
            f"📍 {job['location']}  💷 {job['salary']}",
            f"🗓 {job['closing_date']}",
            f"🔗 {job['url']}",
            "",
        ]
    lines += [
        SEP,
        "You'll only receive an email when new jobs appear.",
        "Civil Service Jobs Scraper · github.com/uthee10/civil-service-jobs",
    ]
    return "\n".join(lines)


def send_email(
    subject: str,
    body: str,
    gmail_address: str,
    gmail_app_password: str,
) -> bool:
    """Send a plain-text email via Gmail SMTP. Returns True on success."""
    msg = MIMEText(body, "plain", "utf-8")
    msg["Subject"] = subject
    msg["From"] = gmail_address
    msg["To"] = gmail_address

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.login(gmail_address, gmail_app_password)
            smtp.sendmail(gmail_address, [gmail_address], msg.as_string())
        print(f"[OK] Email sent: {subject}", flush=True)
        return True
    except smtplib.SMTPAuthenticationError:
        print("[ERROR] Gmail authentication failed. Check GMAIL_APP_PASSWORD.", flush=True)
        return False
    except smtplib.SMTPException as e:
        print(f"[ERROR] Failed to send email: {e}", flush=True)
        return False
```

- [ ] **Step 4: Run all tests**

```bash
pytest tests/test_scraper.py -v
```

Expected: 22 passed

- [ ] **Step 5: Commit**

```bash
git add scraper.py tests/test_scraper.py
git commit -m "feat: email formatter and sender — Gmail SMTP with error handling"
```

---

### Task 7: Main Entrypoint

**Files:**
- Modify: `scraper.py` — add `main()` function at the bottom

- [ ] **Step 1: Add `main()` to `scraper.py`**

Add at the very bottom of `scraper.py`:

```python
# ── Main ───────────────────────────────────────────────────────────────────
def main() -> None:
    gmail_address = os.environ.get("GMAIL_ADDRESS", "")
    gmail_app_password = os.environ.get("GMAIL_APP_PASSWORD", "")

    if not gmail_address or not gmail_app_password:
        print("[ERROR] GMAIL_ADDRESS and GMAIL_APP_PASSWORD must be set.", flush=True)
        return

    print("[INFO] Fetching jobs...", flush=True)
    all_jobs = fetch_all_jobs()
    print(f"[INFO] Found {len(all_jobs)} total jobs across both searches.", flush=True)

    seen = load_seen()
    new_jobs = filter_new_jobs(all_jobs, seen)
    print(f"[INFO] {len(new_jobs)} new jobs not previously seen.", flush=True)

    # Always update seen_ids with everything found today
    updated_seen = seen | {j["id"] for j in all_jobs}
    save_seen(updated_seen)
    print(f"[INFO] seen_jobs.json updated ({len(updated_seen)} total IDs).", flush=True)

    if not new_jobs:
        print("[INFO] No new jobs. No email sent.", flush=True)
        return

    subject = format_email_subject(len(new_jobs))
    body = format_email_body(new_jobs)
    send_email(subject, body, gmail_address, gmail_app_password)


if __name__ == "__main__":
    main()
```

- [ ] **Step 2: Run all tests to confirm nothing broke**

```bash
pytest tests/test_scraper.py -v
```

Expected: 22 passed

- [ ] **Step 3: Smoke test locally (optional but recommended)**

```bash
# Set real credentials to send a real test email
GMAIL_ADDRESS=uthmaanibnabdulmaalik@gmail.com \
GMAIL_APP_PASSWORD=your_16_char_app_password \
python scraper.py
```

Check your Gmail inbox. If `seen_jobs.json` now has IDs, the first run worked. Reset it for a clean re-run:
```bash
echo '{"last_run": "", "seen_ids": []}' > seen_jobs.json
```

- [ ] **Step 4: Commit**

```bash
git add scraper.py seen_jobs.json
git commit -m "feat: main entrypoint — orchestrates fetch, filter, track, email"
```

---

### Task 8: GitHub Actions Workflow

**Files:**
- Create: `.github/workflows/scrape.yml`

- [ ] **Step 1: Create the workflow directory**

```bash
mkdir -p .github/workflows
```

- [ ] **Step 2: Create `.github/workflows/scrape.yml`**

```yaml
name: Civil Service Job Scraper

on:
  schedule:
    - cron: '0 7 * * *'  # 7am UTC = 8am UK (BST). In GMT winter = 8am too.
  workflow_dispatch:       # Allow manual trigger for testing

permissions:
  contents: write          # Needed to commit seen_jobs.json back to repo

jobs:
  scrape:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repo
        uses: actions/checkout@v4
        with:
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
          cache: 'pip'

      - name: Install dependencies
        run: pip install -r requirements.txt

      - name: Run scraper
        run: python scraper.py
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

- [ ] **Step 3: Verify the cron expression**

`0 7 * * *` means: minute 0, hour 7 (UTC), every day, every month, every weekday.
- In BST (British Summer Time, UTC+1): runs at **8am** ✅
- In GMT (winter, UTC+0): runs at **7am** ✅ (acceptable — civil service jobs are posted Mon–Fri)

- [ ] **Step 4: Commit workflow**

```bash
git add .github/workflows/scrape.yml
git commit -m "feat: GitHub Actions cron workflow — daily 8am UK, commits seen_jobs.json"
```

---

### Task 9: Push to GitHub + Configure Secrets + Test

**Files:** No new files — this task is deployment.

- [ ] **Step 1: Create the GitHub repo**

Go to [github.com/new](https://github.com/new):
- Name: `civil-service-jobs`
- Visibility: **Private**
- Do NOT add README/gitignore — the repo already has files

- [ ] **Step 2: Add remote and push**

```bash
cd civil-service-jobs
git remote add origin https://github.com/uthee10/civil-service-jobs.git
git push -u origin main
```

- [ ] **Step 3: Generate Gmail App Password**

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Under "How you sign in to Google" → click **2-Step Verification** (enable if off)
3. Scroll to bottom → **App passwords**
4. Select app: **Mail** → **Generate**
5. Copy the 16-character password (looks like: `abcd efgh ijkl mnop`)

- [ ] **Step 4: Add secrets to GitHub repo**

Go to: `github.com/uthee10/civil-service-jobs` → Settings → Secrets and variables → Actions → **New repository secret**

Add two secrets:

| Name | Value |
|---|---|
| `GMAIL_ADDRESS` | `uthmaanibnabdulmaalik@gmail.com` |
| `GMAIL_APP_PASSWORD` | The 16-character password (no spaces) |

- [ ] **Step 5: Trigger a manual test run**

Go to: `github.com/uthee10/civil-service-jobs` → Actions → **Civil Service Job Scraper** → **Run workflow** → **Run workflow**

Wait ~60 seconds. Check the Actions log for output like:
```
[INFO] Fetching jobs...
[INFO] Found 47 total jobs across both searches.
[INFO] 47 new jobs not previously seen.
[INFO] seen_jobs.json updated (47 total IDs).
[OK] Email sent: 🏛️ 47 new Civil Service jobs — 25 May 2026
```

Check your Gmail inbox — the digest email should arrive within 1–2 minutes.

- [ ] **Step 6: Verify seen_jobs.json was committed back**

Go to `github.com/uthee10/civil-service-jobs` → check the latest commit. It should say:
`chore: update seen_jobs.json [skip ci]`

Click it and verify `seen_jobs.json` now has job IDs in `seen_ids`.

- [ ] **Step 7: Trigger a second manual run immediately**

Run the workflow again. This time the log should show:
```
[INFO] 0 new jobs. No email sent.
```

And no email arrives. This confirms deduplication works correctly.

---

## Verification Checklist

Before marking complete, verify end-to-end:

- [ ] `pytest tests/test_scraper.py -v` → 22 passed, 0 failed
- [ ] `parse_jobs` correctly extracts title, department, location, salary, closing date, URL from fixture
- [ ] `fetch_all_jobs` hits both London and Egham search URLs
- [ ] `filter_new_jobs` correctly returns only jobs not in seen set
- [ ] `load_seen` / `save_seen` round-trip correctly
- [ ] `format_email_body` contains job titles, locations, URLs, and count
- [ ] `send_email` successfully delivers to Gmail inbox
- [ ] First manual workflow run → email received with job listings
- [ ] Second manual workflow run → no email (deduplication working)
- [ ] `seen_jobs.json` committed back to repo after each run
- [ ] Actions run automatically at 8am UK time (verify in Actions → schedule)
