# How Mizan evaluates an organization

Mizan is an original management diagnostic. Its questions draw on familiar management themes including strategic alignment, stakeholder outcomes, process improvement, risk ownership, control testing and technology governance. EFQM, Baldrige, the Balanced Scorecard, 7S, ISO 9001, ISO 31000, COSO and COBIT informed the themes. No formal questionnaire, validated benchmark, certification or compliance assessment is implied.

## 1. Set the denominator

Only practices in the current scope count. The question bank has 12 departments with eight core practices and one conditional follow-up each. IDs use the zero-based department and practice positions in src/catalog.ts. An answer of zero means explicitly unknown. An absent answer is unanswered. Both display as **Not Assessed** in analysis.

- Quick mode takes a first practice from each included department, then samples further practices in a fixed order up to 18. Two departments give 16 practices and one gives eight.
- Comprehensive mode asks an additional question if a department’s first rating is 1 or 2. If that rating changes, a hidden follow-up no longer affects any calculation.
- Document mode includes a first practice per department plus all applicable practices with a metric mapping. Matched practices appear first. The reviewer can finish with partial coverage. Documents alone never create maturity points.
- Construction, healthcare, government, service and inventory contexts change selected questions. Teams under 30 employees receive a founder backup question. A metric link is retained only where the adapted practice still measures the same activity. In particular, logistics-specific delivery and inventory checks do not carry over to clinics.

## 2. Assign points

| Rating | Level | Evidence of a practice in day-to-day work | Points |
| --- | --- | --- | --- |
| 1 | Initial | Reactive or ad hoc | 0 |
| 2 | Developing | Some teams follow the practice | 25 |
| 3 | Defined | Teams follow a documented process | 50 |
| 4 | Managed | Owners measure results and close gaps | 75 |
| 5 | Optimized | Experiments are evaluated and improvements verified | 100 |

Points equal (rating − 1) × 25. Average rated practices within each department. Average department scores using equal weights, excluding departments with no ratings. Round only the displayed score. Classify that score as Initial (0–24), Developing (25–49), Defined (50–74), Managed (75–89) or Optimized (90–100). A rated 1 earns zero points. An unrated practice earns no value and has no weight.

**Legacy Al Noor example.** The fictional HR answers are 4, 2, 3, 3, 2, 2, 3 and 2. Their mean is 2.625. Subtract 1 and multiply by 25 to get 40.625, displayed as 41. The mean of all 12 department scores is 63.1366, displayed as 63 and classified as Defined. Editing the HR review answer from 4 to 1 activates a ninth question. With that follow-up unanswered, HR becomes 31.25 and the organization displays 62.

## 3. Distinguish coverage from evidence

| Measure | Numerator | Denominator |
| --- | --- | --- |
| Completion | Explicit answers including Not Assessed | Active questions |
| Coverage | Ratings from 1 through 5 | Active questions |
| Evidence confidence | Rated practices with at least one supporting observation and no discrepancy | Rated practices |

Evidence confidence is a corroboration ratio. It does not estimate truth probability, source quality or completeness of a file. With zero rated practices it is undefined. Al Noor has 101 ratings, nine supported practices and one discrepancy. Coverage is 100% and confidence is 9%. Evidence does not change the numerical maturity score.

## 4. Match records and investigate conflicts

A recognized label followed by a comma, tab, semicolon, colon or equals sign and a number from 0 to 100 is interpreted as percentage points. English and Arabic labels are listed in **Evidence → Format guide and sample reports**. Western, Arabic-Indic and Eastern Arabic-Indic digits are recognized. Arabic commas, decimal separators and percent signs are accepted. The parser keeps the first 50 recognized rows of a file, including source name, extracted line number and a short excerpt. A document can be excluded, removed or reimported. These are illustrative review thresholds, never external standards.

| Example measure | Rule for meeting the review threshold |
| --- | --- |
| Performance review completion | At least 90% |
| Annual employee turnover | At most 15% |
| Operating margin | At least 12% |
| Forecast error | At most 10% |
| Complaints resolved on time | At least 90% |
| Documented workflows | At least 80% |
| Manual stock entries | At most 20% |

The complete mapping and directions are in src/engine.ts. For ratings of 4 or 5, meeting a threshold supports a claim and missing it flags a discrepancy. For ratings of 1 or 2, a missed threshold supports the reported gap. A strong outcome alone cannot demonstrate a mature process. A rating of 3 remains unconfirmed. A practice counts at most once toward confidence. Multiple periods are not reconciled automatically. Review the denominator, time window, origin and applicability before acting.

**Al Noor discovery.** Management rates annual reviews 4/5. Row 5 of HR-monthly-report.csv shows 43% completion. 80 signed reviews out of 185 eligible employees yield 43.24% before rounding and leave 105 outstanding. Verify roster eligibility and timing with HR, then schedule the missing conversations. The discrepancy clears if the reporting source is excluded or the claim is revised below 4. Neither action establishes that the underlying issue has been resolved.

**Saudi example.** In the Arabic material, row 5 of الموارد-البشرية.csv gives 144 of 240 signed reviews, or 60%. That leaves 96 outstanding against a management rating of 4/5. Operating profit of SAR 10.8 million on SAR 72 million of sales gives 15%. The base ratings produce 63/100 overall, 101 rated practices, 100% coverage and 16 supported ratings. These records are fictional.

## 5. Prioritize work

For each assessed department, select a conflicting practice first, otherwise its lowest rating. Resolve ties by catalog order. Exposure is 5 for a conflict, otherwise 6 minus that rating. Multiply exposure by assumed department impact (1–5). Low risk spans 1–5, moderate 6–11, high 12–19 and critical 20–25. The matrix displays department counts at each coordinate.

Priority equals 3 × risk + 4 − effort, with effort coded 1 low, 2 medium or 3 high. A discrepancy takes priority at 100. Scores are ranking points. They have no monetary interpretation. The roadmap includes one leading practice per department with a discrepancy or a rating of 3 or lower. Equal priorities sort by lower department score first. Suggested owners and effort are assumptions for management to confirm.

| Department | Impact | Effort |
| --- | ---: | ---: |
| Leadership & Strategy | 5 | 2 |
| Human Resources | 5 | 1 |
| Finance & Accounting | 5 | 2 |
| Sales & Business Development | 4 | 2 |
| Marketing & Branding | 3 | 1 |
| Operations & Productivity | 5 | 2 |
| IT & Digital Transformation | 4 | 3 |
| Governance, Risk & Compliance | 5 | 2 |
| Customer Experience | 4 | 1 |
| Procurement & Supply Chain | 4 | 2 |
| Quality Management | 4 | 2 |
| Innovation & AI Readiness | 3 | 2 |

The five leading strengths are non-conflicting practices rated 4 or 5, ordered by rating and then corroboration. Findings, SWOT prompts, causes and suggested actions are prompts for discussion. The offline consultant uses rules and department-specific text. Optional generated summaries and advice are separate from all calculations.

## Import limits

Use up to 15 files of at most 2 MB each. CSV and TXT work best in UTF-8. For XLSX use the first standard worksheet, column A for the label and B for a plain number such as 43. A stored Excel fraction of 0.43 is read as 0.43 points, so avoid percentage-formatted cells. PDF matching is limited to text-based files up to 30 pages with the label, separator and value on one extracted line. Extracted line numbers can differ from displayed source rows. Scans, encrypted documents, OCR, free-form financial statements and arbitrary tables require manual preparation. The reader does not verify authenticity or calculate missing metrics from raw transaction rows.

## 6. Industry coverage and readiness mapping

The comprehensive bank contains 96 base practices and 12 conditional follow-ups. Sector wording uses stable practice IDs. There are 202 authored sector-specific variants, including 187 base wordings and 15 dedicated follow-ups. The other core follow-ups inherit the relevant sector practice. The eight packs cover healthcare, retail, manufacturing, education, technology, logistics, professional services and hospitality.

| Department | Review of sector assumptions |
| --- | --- |
| Strategy | Annual priorities are shared. Small teams get founder succession wording. |
| HR | Appraisals, turnover, onboarding and professional competence vary by sector. |
| Finance | Closing, forecasts and collections refer to actual sector revenue flows. |
| Sales | Operational handoffs are neutral outside distribution. Clinics use referrals, capacity and fees. |
| Marketing | Clinics use outreach and appointment enquiries. |
| Operations | Stock, dispatch and service delays are replaced by sector workflows and exception handling. |
| Technology | Transfers, permissions and recovery refer to the sector's core records. |
| Governance and risk | Risks, continuity drills and incident escalation vary by sector. |
| Customer experience | Resolution, follow-through and feedback use sector-specific service encounters. |
| Procurement | Logistics supplier timing and reorder checks become contract, invoice and service continuity checks elsewhere. |
| Quality | Audit samples, corrective actions and recurring failures are sector-specific. |
| Innovation | Experiments, data quality and human oversight are common practices. |

The combined lens is aligned with ISO 9001:2026 (Readiness Guide) and uses a CMMI-aligned 1–5 scale. Mizan uses its own practice descriptions, names and thresholds. [CMMI maturity levels](https://cmmiinstitute.com/learning/appraisals/levels) have their own terminology. The lens selector never changes the questionnaire or point calculation.

| Primary clause | Practice IDs |
| --- | ---: |
| 4 · Context | 6 |
| 5 · Leadership | 6 |
| 6 · Planning | 13 |
| 7 · Support | 25 |
| 8 · Operation | 22 |
| 9 · Performance evaluation | 27 |
| 10 · Improvement | 9 |

Each ID maps to exactly one clause in **src/data/standards.ts**. A clause mean uses the points of its active, rated practices and is rounded once. Without a rated practice the score is absent. A rating of 1 counts as an assessed zero. Readiness bands are Mizan's own internal interpretation. See the [transition bulletin](https://www.ukas.com/resources/technical-bulletins/qms-iso-9001-2026-transition/) for transition dates.

Diagnostic readiness guide aligned with ISO 9001:2026 (Clauses 4–10) and CMMI maturity levels (1–5). Not an official certification audit, accreditation, or legal compliance opinion.
