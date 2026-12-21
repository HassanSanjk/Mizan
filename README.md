# Mizan AI | ميزان

[Open Mizan](https://mizan-ai-eight.vercel.app/) · [الجولة العربية](https://mizan-ai-eight.vercel.app/?lang=ar#tour) · [English tour](https://mizan-ai-eight.vercel.app/?lang=en#tour-en)

Mizan is a bilingual organizational assessment for management teams. Start on Home, choose an assessment or follow the seven-step tour of Rawafid Al-Duroob Logistics (شركة روافد الدروب للخدمات اللوجستية). All sample records are fictional.

## During a client meeting

1. Choose Quick, Comprehensive or Document mode. Enter priorities in your own words. Pick departments and a standards lens.
2. Rate practices from 1 to 5 or skip unknown items. Open the evidence panel to compare a rating with the underlying record. A low initial rating in Comprehensive mode adds a follow-up.
3. Inspect the dashboard, expand an ISO clause or select an outer radar label to see the underlying practices. Read the executive briefing, check review costs in the simulator and track actions across 90 days.
4. Ask Mizan a question or print the executive report. The team review workflow exchanges questionnaires and JSON files manually.

For an offline walkthrough, open **Mizan-Saudi.html**. Open **dist/index.html** from disk to start on Home. Both work without a key. The [Arabic demo notes](DEMO-AR.md), [English demo notes](DEMO.md) and tracked sample PDFs are included.

## Development

Use Node.js 22.14 or newer and npm. Install dependencies with `npm ci`. Run `npm run dev` to build and serve [localhost](http://127.0.0.1:4173/). Rebuild and restart after changing the source.

```sh
npm run typecheck
npm run build
npm test
```

See [QA.md](QA.md) for browser and live provider checks. For Vercel use the project root, the included vercel.json and the Node runtime. The build produces dist/index.html. The two functions in api/ import server/groq.mjs.

## Optional server setting

Only one secret is needed for connected analysis. Put this setting in an ignored **.env.local** in the project root and set the same variable as **Sensitive** in Vercel Production. Restart locally or redeploy after changing it. Never put a key in a client variable or a committed file.

```dotenv
GROQ_API_KEY=your_groq_api_key
```

The default combined lens shows the [readiness guide and Mizan maturity scale](METHODOLOGY.md). CMMI-only mode suppresses ISO references. The TypeScript engine calculates all scores. A successful Groq report is labeled **AI Analysis**. Missing credentials, timeouts, service limits and rejected responses leave the assessment usable with **Rule-based Fallback**. The static build (`npm run build:static`) disables network synthesis.

## Data handling

Use fictional or appropriately redacted information. There is no account system, shared database or authenticated review workflow. Drafts, sample work, actions and versioned AI reports can persist in browser storage. Clear site data before handing a shared device to another person. Report cache keys vary by input, language and lens.

When enabled, report generation sends the company profile, objectives, challenges, calculated metrics, selected practice labels and evidence discrepancies to Groq. Ask Mizan also sends the question and up to four recent messages. Raw uploaded files stay in the browser. Review the suitability of this transfer before entering confidential information. Public endpoints can consume provider quota. Server rate limits are per running instance and provider quotas also apply.

## Implementation

- **src/engine.ts**, **src/catalog.ts** and **src/data/** own scoring, question selection, sector adaptations and clause mappings.
- **src/analysis.ts**, **src/synthesis.tsx**, **src/consultant.tsx**, **api/** and **server/** handle compact inputs, attribution, report caching, validation and chat.
- **src/wizard.tsx**, **src/dashboard.tsx**, **src/charts.tsx**, **src/standards.tsx** and **src/assessment.css** implement assessment, accessible charts, reporting and print.
- **src/tour.tsx**, **src/decision.tsx** and **samples/sa/** support the guided client workflow. See **NOTICE.txt** for bundled assets.
