# Mizan verification

Run from the project root after `npm ci`. Browser scripts use Playwright with installed Chrome. Set `CHROME_PATH` to the browser executable on other systems. Set `QA_DIR` to a scratch directory for screenshots and PDFs.

## Local checks

```sh
npm run typecheck
npm run build
npm test
npm start
```

In another terminal run the following commands. The standard scenario suite intercepts the provider routes. Use synthetic input only.

```sh
npm run test:qa
node tests/default.cjs
node tests/saudi.cjs
node tests/journey.cjs
```

The original browser regression test uses `node tests/browser.cjs`. Set `XLSX_SAMPLE` to the optional spreadsheet fixture for the spreadsheet import check. Regenerate offline release files with `npm run release:examples`.

## What is checked

| Scenario | Checks |
| --- | --- |
| A · NileFlow Logistics | Mixed ratings, exact overall mean, traceability for driver turnover and security policy, report cache on reload, language switch and request count. |
| B · CarePoint Clinic | Complete 36 practices at rating 1. Check the 200-year bound, scope error recovery, follow-ups, 0/100, absence of a leader, appropriate owners, empty strengths and keyboard and mouse access to each axis. |
| C · Unavailable service and localization | Missing key, primary 429, both 429, timeout, invalid JSON and invented scores. Exercise tours and source files in English and Arabic, Western digits, CMMI-only mode and chat cooldown. |
| D · Framework and print | Check each active practice independently, all seven full-scope rollups, missing clauses in partial scope, print button, print media, overflow and real Chromium A4 PDF export. |

Diagnostic PDFs are written beneath QA_DIR. Inspect headings, tables, pills, initiative boundaries and the final disclaimer. Automated print testing uses Chromium's print engine. OS printer dialogs and printer-specific margins need separate manual checks.

## Live provider tests

The following commands consume Groq quota. They send synthetic data to the named Mizan server. Use an origin you control with its server key configured. The first test prints actual provider usage, checks the total below 4,000 and requires both named challenges. The second opens real browser sessions, verifies cache reuse and checks Arabic chat. Run examples separately if the provider's tokens-per-minute window is exhausted.

```sh
node tests/live.mjs http://127.0.0.1:4173/
node tests/probe.mjs http://127.0.0.1:4173/ logistics clinic ar
```

Mock responses and local tokenizer estimates never qualify as live usage. Provider timeouts and validation failures must leave a usable report with an explicit fallback label.

## Saudi sample regression

Run `node tests/polish.cjs http://127.0.0.1:4173/` with the current build served. The script intercepts analysis requests, expects zero for the original sample in both languages and one for a new analysis after an edit. It also checks print rendering, the revised bands, business percentages and traceability headings.

The sample fixtures are versioned by the input fingerprint and stored in **src/data/demo-synthesis.json**. Regeneration is a deliberate release step that consumes Groq quota. When the underlying assessment changes, use `node --env-file=.env.local tests/bake-demo.mjs ar en` from the project root. Only validated primary-model reports are accepted. Review both narratives and their action rows, rebuild and run `npm run release:examples`. Never run the generator as a production build step.
