# Mizan AI | ميزان

**Understand your business. Improve your future.**

Open **dist/index.html** in a current version of Chrome or Edge and choose **Explore Live Demo**. This file contains the app, synthetic records, chart rendering, icons and a local PDF reader. It can be copied by itself and runs offline without a server, account, database or key. Use the same path and browser profile to retain local progress. A host preview may disable scripts, so open the actual HTML file in a browser.

## Saudi Arabic demonstration

Choose **العربية** on the home page and then **استكشف العرض التفاعلي**. The Arabic home page opens **شركة روافد الدروب للخدمات اللوجستية**, a fictional Saudi logistics business with 240 employees and SAR 72 million of annual revenue. The English home page opens Al Noor. Changing interface language inside a workspace leaves that workspace selected.

On a web host, append **?lang=ar** to the site URL for the Arabic landing page, **?lang=ar#saudi** for the Saudi dashboard or **?lang=en#demo** for Al Noor. For a local file use the same hash links. The Saudi and UAE demonstrations and the working draft use separate storage keys. Reset affects only the active example.

See [the Arabic presentation notes](DEMO-AR.md), [Saudi source records](samples/sa/) and [the sample Saudi executive report](Saudi-Executive-Report.pdf).

## Preparing a meeting

1. Open the fictional workspace. If you have used it before, choose **Reset demo** in the sidebar and confirm.
2. Start with the **Executive dashboard**. Open **Review discrepancy** and inspect the HR source.
3. Follow [the presentation script](DEMO.md). The full [sample report](Al-Noor-Executive-Report.pdf) is also available for meetings without a browser.
4. To start your own assessment, return home and choose **Start assessment**. One working assessment can be saved alongside both samples. Confirming **Replace assessment** deletes the previous working copy.
5. Switch languages at any time with the globe. The interface, question bank, generated guidance and report support Arabic. Names, free text and source excerpts retain their original language.

## Source setup

Use Node.js 24 LTS and a package manager with access to the npm registry. From this directory run the following commands.

```sh
npm install
npm run typecheck
npm run build
npm test
npm start
```

Open [the local app](http://127.0.0.1:4173). After edits, rebuild and restart. The server reads the generated page on startup. Running **npm run dev** builds and starts it in one step. A fresh install needs access to the registry. The prebuilt page has no install step.

For the browser suite, use **npm run test:browser** with Chrome installed. The default executable is the standard 64-bit Windows Chrome path. Set **CHROME_PATH** to another Chromium executable if needed. Optionally set **XLSX_SAMPLE** to a workbook with *Performance review completion* in A1 and 43 in B1. Test artifacts go in **qa/** or **QA_DIR**.

## Optional OpenAI connection

Copy **.env.example** to **.env** next to server.mjs and set **OPENAI_API_KEY** only on the server. Select an available Responses API model using **OPENAI_MODEL**. Restart and open the HTTP address. The status check only returns an availability flag. A valid connection lets the presenter request a generated summary and send questions to the model. Each live request can incur usage charges.

The prebuilt standalone page always uses labeled, rule-based guidance. It is compiled with **npm run build:static** for the client demonstration. Running **npm run build** enables optional server detection over HTTP. With a server key, a summary still starts locally until **Generate with OpenAI** is selected. A failed live chat request is labeled and falls back to local guidance. The model cannot change a rating. See the [OpenAI quickstart](https://developers.openai.com/api/docs/quickstart) and [Responses reference](https://developers.openai.com/api/reference/resources/responses/methods/create/).

## What is stored and shared

- Use synthetic, non-sensitive records. This demonstration has no authentication, encryption at rest, tenant isolation or backup service. Browser storage may be cleared or restricted, especially with private windows or local file URLs.
- The profile, selected departments, answers, matched excerpts, evidence flags and completed actions are in local storage. Demo and working records use different keys. A language preference is stored separately. The full files and consultant conversation are not saved. Leaving the consultant page clears the conversation.
- **Assessment → Edit assessment** reopens a custom profile. Changing wording through industry or size clears answers to the changed practice. Excluded practices remain dormant if reselected. Delete a working copy through **Delete assessment**, or restore the sample through **Reset demo**.
- Local document matching runs in the browser. Live requests include the company name, industry, size, objectives, challenges, aggregate scores, practice ratings, prioritized findings, metric values, proposed owners, actions, the question and recent chat. Raw uploads are excluded. Avoid sensitive data in any field. Review generated guidance before sharing a report.
- **Export report** supports HTML and a print dialog. For the cleanest PDF use A4, default scaling, background graphics enabled and browser headers and footers disabled.

## Implementation map

| Area | Location |
| --- | --- |
| Product scope and terms | [PRD](PRD.md) · [Glossary](GLOSSARY.md) |
| Questions, scoring and evidence rules | src/catalog.ts · src/engine.ts · [Methodology](METHODOLOGY.md) |
| Profile, assessment and import | src/wizard.tsx · src/evidence.tsx |
| Dashboard and charts | src/dashboard.tsx · src/insights.tsx · src/charts.tsx |
| Milestones and consultant | src/actions.ts · src/consultant.tsx · api/consult.mjs |
| Navigation and local persistence | src/main.tsx |
| Presentation and design tokens | src/home.tsx · src/ui.tsx · src/style.css · src/workspace.css · src/responsive.css |
| Fictional data | samples/company.json and five CSVs |
| Verification | test.mjs · tests/browser.cjs · [QA notes](QA.md) |
| Commercial plan | [Roadmap and release status](ROADMAP.md) |

The client uses React, TypeScript, CSS, custom SVG charts and a local Lucide subset. esbuild creates a single HTML page. PDF.js loads from the page on first PDF import. A Node handler validates optional advisory requests with Zod. Offline package availability informed the choice of stack. License notices are in NOTICE.txt.

## Deployment

For a static, simulated deployment, serve only **dist/** on a trusted HTTPS host. A missing advisory endpoint is treated as offline. If the host has a restrictive content security policy, account for the bundled inline JavaScript and CSS and the PDF reader’s blob modules and worker.

For a private Vercel pilot, use this directory as the project root, select the generic framework preset, and keep the build and output settings from **vercel.json**. The **api/consult.mjs** function handles the optional integration. Use a supported Node 24 runtime. Restrict project access before setting any model credentials, put secrets only in server environment variables, and redeploy. Check that **/api/consult** returns only an availability flag, then test a synthetic question and the offline fallback. The lightweight local rate limit is process-local. Public access with a paid key requires authentication, budget enforcement and distributed rate limiting first.

For a client-facing no-key release, run **npm run build:static** and publish the resulting index.html alone, without the repository, reports, or server. Its embedded examples remain downloadable in Evidence. The included server and browser builds share the same client. For a future Supabase deployment, move persistence out of src/main.tsx into an authenticated repository. Store organization, assessment, answer, evidence observation and action records with tenant-scoped policies. Keep scoring pure, version the catalog and run the same fixtures before migration.
