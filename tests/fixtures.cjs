const esbuild = require('esbuild')
const mod = { exports: {} }
const src = esbuild.buildSync({
  stdin: {
    contents:
      "export * from './src/engine'; export * from './src/catalog';export * from './src/analysis';export * from './src/data/standards'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'cjs',
  loader: { '.csv': 'text' },
})
new Function('module', 'require', src.outputFiles[0].text)(mod, require)
const api = mod.exports
function example(clinic = false) {
  const a = api.blank()
  a.mode = 1
  a.scope = [1, 2, 5, 6]
  a.finished = true
  Object.assign(a.profile, {
    name: clinic ? 'CarePoint Clinic' : 'NileFlow Logistics',
    employees: clinic ? '15' : '80',
    industry: api.industries[clinic ? 1 : 6],
    country: 'Egypt',
    model: 'B2B',
    structure: clinic ? 'Flat|مسطح' : 'Functional|وظيفي',
    years: '5',
    revenue: 'Undisclosed|غير معلن',
    objective: clinic ? 'Improve patient continuity' : 'Reduce onboarding errors',
    challenge: clinic
      ? 'Paper patient records, no privacy controls, missed follow-ups, no infection-control training'
      : 'High driver turnover, no formal onboarding or security policy, manual IT and HR spreadsheets',
  })
  for (const d of a.scope)
    for (let q = 0; q < 9; q++) a.answers[d + '.' + q] = clinic ? 1 : 1 + ((d + q) % 5)
  return a
}
const sampleReport = {
  executiveSummary:
    'Driver turnover threatens continuity. Security policy gaps increase exposure. Improve onboarding and consolidate manual spreadsheets. Verify self-reported results against records.',
  challengeTraceability: [
    'High driver turnover',
    'no formal onboarding',
    'security policy',
    'manual IT and HR spreadsheets',
    'Reduce onboarding errors',
  ].map((challenge) => ({
    challenge,
    affectedDepartments: ['HR'],
    diagnosticLink: 'Review the operating records.',
    immediateAction: 'Check the employee register.',
  })),
  priorityFindings: [
    {
      department: 'HR',
      practice: 'Track driver turnover by route and shift',
      riskNote: 'Drivers may leave.',
      businessImpact: 'Schedule disruption.',
    },
  ],
  roadmap: [
    {
      department: 'HR',
      ownerRole: 'Operations lead',
      effort: 'Low',
      days1to30: 'Check driver turnover and security policy.',
      days31to60: 'Pilot onboarding and replace manual spreadsheets.',
      days61to90: 'Review onboarding errors.',
    },
  ],
  swot: {
    strengths: ['Finance'],
    weaknesses: ['Turnover'],
    opportunities: ['Training'],
    threats: ['Staffing gaps'],
  },
}
module.exports = { ...api, example, sampleReport }
