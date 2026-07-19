# Private Company Evidence Recency Check

A free, browser-only worksheet for recording when private-company claims and
source checks need review across 12 due diligence dimensions.

Live tool:
<https://mheilimo.github.io/private-company-evidence-recency-check/>

## What it does

The user records a claim or question, dimension, source reference, source date,
last-checked date, owner and refresh window. The worksheet labels each row as
current, approaching review, due or missing source detail. It can copy a due
list and export the current register as JSON.

The dimensions follow DDScore's current public framework: Business Idea,
Offering, Team, Market, Competitors, Technology & IP, Scalability, Legal &
Regulatory, Exit, Presentation, Financials and Fundability.

## Boundary and privacy

The page records review recency. A current date does not prove that a claim or
source is correct. The worksheet does not score a company, provide investment
advice or replace investor judgement or full due diligence.

There is no account, upload, analytics, network request or browser storage.
Entries remain in the open tab unless the user exports them.

## DDScore

[DDScore](https://www.ddscore.ai/for-investor/?utm_source=github-pages&utm_medium=referral&utm_campaign=ddscore-30d-jul-2026&utm_content=evidence-recency-check-a)
turns private-company materials into a structured 0–100 Due Diligence Score and
full report across 12 dimensions. It cross-checks submitted materials against
each other and current public information. DDScore supports judgement and
first-pass due diligence; it does not provide investment advice or replace
investor judgement or full due diligence.

Built by the team behind DDScore at Playful Pixels Oy.

## Local verification

```bash
CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" \
NODE_PATH="C:/Users/mikko/.codex/cache/ddscore-puppeteer/node_modules" \
node test-evidence-recency-check.cjs
```

Set `TEST_URL` to verify the deployed page and `SCREENSHOT_PATH` to save a
full-page visual check.

## Licence

MIT
