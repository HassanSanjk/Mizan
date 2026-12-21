import { Inline, Ltr, FileLine } from './bidi'
import { useEffect, useState } from 'react'
import { anchors, departments, industries, levels } from './catalog'
import { type Assessment, type Profile, modes, questions, practice, trace, analyze } from './engine'
import { EvidenceView } from './evidence'
import { Brand, Icon, LangButton, useLang } from './ui'
import { Clause } from './standards'
import { combined, type Lens } from './data/standards'
const profiles: [keyof Profile, string, string[]?][] = [
  ['name', 'Company name|اسم المؤسسة'],
  ['industry', 'Industry|القطاع', industries],
  ['country', 'Country|الدولة'],
  ['employees', 'Number of employees|عدد الموظفين'],
  [
    'revenue',
    'Annual revenue range|نطاق الإيرادات السنوية',
    [
      'Under $1M|أقل من مليون دولار',
      '$1M – $5M|1–5 ملايين دولار',
      '$5M – $25M|5–25 مليون دولار',
      '$25M – $100M|25–100 مليون دولار',
      '$100M+|أكثر من 100 مليون دولار',
      'Undisclosed|غير معلن',
    ],
  ],
  ['years', 'Years in operation|سنوات العمل'],
  [
    'model',
    'Business model|نموذج الأعمال',
    ['B2B', 'B2C', 'B2B + B2C', 'Public service|خدمة عامة', 'Nonprofit|غير ربحي', 'Other|أخرى'],
  ],
  [
    'structure',
    'Organizational structure|الهيكل التنظيمي',
    ['Functional|وظيفي', 'Divisional|قطاعي', 'Matrix|مصفوفي', 'Flat|مسطح', 'Other|أخرى'],
  ],
]
export function Wizard({
  a,
  update,
  home,
  finish,
}: {
  a: Assessment
  update: (a: Assessment) => void
  home: () => void
  finish: () => void
}) {
  const { t } = useLang(),
    p = a.profile
  const [error, setError] = useState('')
  const qs = a.mode === 2 ? 4 : 3,
    es = 7 - qs
  const steps = [
    'Company profile|ملف المؤسسة',
    'Assessment type|نوع التقييم',
    'Business priorities|أولويات الأعمال',
    'Questions|الأسئلة',
    'Evidence|الأدلة',
  ]
  if (qs === 4) [steps[3], steps[4]] = [steps[4], steps[3]]
  const ids = questions(a),
    index = Math.min(a.index, ids.length - 1),
    id = ids[index] || '0.0'
  const d = Number(id.split('.')[0]),
    area = departments[d],
    s = analyze(a)
  const active = a.step === qs
  const last = active && index === ids.length - 1
  useEffect(() => {
    setError('')
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('.wizard h1')?.focus({ preventScroll: true })
  }, [a.step, a.index])
  useEffect(() => {
    if (a.step === 2 && a.scope.length) setError('')
  }, [a.step, a.scope.length])
  function set<K extends keyof Profile>(k: K, v: string) {
    const next = { ...a, profile: { ...p, [k]: v }, answers: { ...a.answers } }
    for (const id of Object.keys(next.answers)) {
      if (practice(id, next) !== practice(id, a)) delete next.answers[id]
    }
    update(next)
  }
  function next(current = a) {
    if (a.step === 2 && !a.scope.length) {
      setError(t('Select at least one department.|اختر إدارة واحدة على الأقل.'))
      return
    }
    if (
      a.step === es &&
      a.mode === 2 &&
      !a.files.some(
        (f) =>
          f.use &&
          f.observations.some((o) =>
            ids.some((x) => trace(a, x).some((e) => e.file === f.name && e.line === o.line)),
          ),
      )
    ) {
      setError(
        t(
          'Add an included metric for a selected department or switch assessment type.|أضف مؤشرًا لإدارة محددة أو غيّر نوع التقييم.',
        ),
      )
      return
    }
    if (active && !last) {
      update({ ...current, index: index + 1 })
      return
    }
    if (a.step === 4) {
      finish()
      return
    }
    update({ ...current, step: a.step + 1, index: active ? index : 0 })
  }
  function back() {
    if (active && index > 0) update({ ...a, index: index - 1 })
    else if (a.step > 0)
      update({ ...a, step: a.step - 1, index: a.step - 1 === qs ? ids.length - 1 : 0 })
    else home()
  }
  function answer(n: number) {
    const change = { ...a, answers: { ...a.answers, [id]: n } }
    if (a.mode === 0) next(change)
    else update(change)
  }
  const hint =
    a.mode === 0
      ? t('Select a rating to advance.|اختر تقييمًا للمتابعة.')
      : t('Choose the closest description.|اختر الوصف الأقرب.')
  return (
    <main className="wizard">
      <header className="siteHeader">
        <Brand home={home} />
        <div className="inline">
          <LangButton />
          <button className="btn compact" onClick={home}>
            {t('Save and exit|حفظ وخروج')}
            <Icon name="LogOut" size={16} />
          </button>
        </div>
      </header>
      <div className="wizardShell">
        <div className="between small muted">
          <b>
            {t('Step |الخطوة ')}
            {a.step + 1} / 5 · {t(steps[a.step])}
          </b>
          <span>{a.step > 2 ? p.name : t('New assessment|تقييم جديد')}</span>
        </div>
        <div className="steps">
          {steps.map((_, i) => (
            <i className={i <= a.step ? 'on' : ''} key={i} />
          ))}
        </div>
        <form
          className="card wizardForm"
          onSubmit={(e) => {
            e.preventDefault()
            next()
          }}
        >
          {a.step === 0 && (
            <>
              <h1 tabIndex={-1}>{t('Tell us about your company|عرّفنا بمؤسستك')}</h1>
              <p>
                {t(
                  'Your profile shapes the assessment. Use sample information for this demo.|يؤثر ملف المؤسسة على التقييم. استخدم بيانات تجريبية لهذا العرض.',
                )}
              </p>
              <div className="fieldGrid">
                {profiles.map(([key, label, options]) => (
                  <label key={key}>
                    {t(label)}
                    {options ? (
                      <select
                        name={key}
                        required
                        value={p[key]}
                        onChange={(e) => set(key, e.target.value)}
                      >
                        <option value="">{t('Select…|اختر…')}</option>
                        {options.map((o) => (
                          <option key={o} value={o}>
                            {t(o)}
                          </option>
                        ))}
                      </select>
                    ) : key === 'employees' || key === 'years' ? (
                      <input
                        name={key}
                        required
                        type="number"
                        inputMode="numeric"
                        min={key === 'employees' ? 1 : 0}
                        max={key === 'employees' ? 99999999 : 200}
                        value={p[key]}
                        onChange={(e) => set(key, e.target.value)}
                      />
                    ) : (
                      <input
                        name={key}
                        autoComplete={key === 'name' ? 'organization' : 'country-name'}
                        required
                        pattern=".*\S.*"
                        maxLength={90}
                        value={p[key]}
                        onChange={(e) => set(key, e.target.value)}
                      />
                    )}
                  </label>
                ))}
              </div>
            </>
          )}
          {a.step === 1 && (
            <>
              <h1 tabIndex={-1}>{t('Choose an assessment|اختر نوع التقييم')}</h1>
              <p>
                {t(
                  'Each assessment uses the same five maturity levels.|تستخدم جميع التقييمات مستويات النضج الخمسة نفسها.',
                )}
              </p>
              {modes.map((mode, i) => (
                <button
                  type="button"
                  className="option mode"
                  aria-pressed={a.mode === i}
                  key={mode}
                  onClick={() => update({ ...a, mode: i, index: 0 })}
                >
                  <Icon name={['Zap', 'ClipboardList', 'FileSearch'][i]} size={26} />
                  <span>
                    <strong>{t(mode)}</strong>
                    <small>
                      {t(
                        [
                          'Up to 18 questions · About 5 minutes · A first look at priorities|حتى 18 سؤالًا · نحو 5 دقائق · نظرة أولية على الأولويات',
                          '8–9 questions per department · Save and resume anytime|8–9 أسئلة لكل إدارة · احفظ وتابع في أي وقت',
                          'Start with source records, then confirm practice ratings|ابدأ بالمستندات ثم أكّد تقييمات الممارسات',
                        ][i],
                      )}
                    </small>
                  </span>
                  <Icon name={a.mode === i ? 'CircleCheck' : 'CircleDashed'} />
                </button>
              ))}
            </>
          )}
          {a.step === 2 && (
            <>
              <h1 tabIndex={-1}>{t('Set the scope|حدّد النطاق')}</h1>
              <p>
                {t(
                  'Include the functions you want to assess, even if one person covers several roles.|اختر الوظائف التي تريد تقييمها حتى إن تولى شخص واحد عدة أدوار.',
                )}
              </p>
              <div className="fieldGrid">
                {(['objective', 'challenge'] as const).map((k, i) => (
                  <label key={k}>
                    {t(
                      i
                        ? 'Main business challenges|التحديات الرئيسية'
                        : 'Strategic objectives|الأهداف الاستراتيجية',
                    )}
                    <textarea
                      name={k}
                      required
                      maxLength={450}
                      rows={2}
                      value={p[k]}
                      onChange={(e) => set(k, e.target.value)}
                    />
                  </label>
                ))}
              </div>
              <label className="lens">
                {t('Standards lens|إطار التقييم')}
                <select
                  value={a.frameworkLens ?? combined}
                  onChange={(e) => update({ ...a, frameworkLens: e.target.value as Lens })}
                >
                  <option value={combined}>
                    {t(
                      'Both — CMMI + ISO 9001:2026 Readiness|نضج CMMI والجاهزية لمعيار ISO 9001:2026',
                    )}
                  </option>
                  <option value="cmmi_only">
                    {t('General Maturity (CMMI only)|النضج العام (CMMI فقط)')}
                  </option>
                </select>
              </label>
              <div className="between scopeHead">
                <h3>
                  {t('Departments|الإدارات')} · {a.scope.length}
                </h3>
                <button
                  type="button"
                  className="link"
                  onClick={() =>
                    update({
                      ...a,
                      scope: a.scope.length === 12 ? [] : departments.map((_, i) => i),
                    })
                  }
                >
                  {a.scope.length === 12 ? t('Clear all|إلغاء الكل') : t('Select all|تحديد الكل')}
                </button>
              </div>
              <div className="scopeGrid">
                {departments.map((area, i) => (
                  <label key={i}>
                    <input
                      type="checkbox"
                      checked={a.scope.includes(i)}
                      onChange={(e) =>
                        update({
                          ...a,
                          scope: e.target.checked
                            ? [...a.scope, i].sort((x, y) => x - y)
                            : a.scope.filter((x) => x !== i),
                        })
                      }
                    />
                    {t(area.name)}
                  </label>
                ))}
              </div>
            </>
          )}
          {active && (
            <>
              <div className="between small">
                <span className="inline accent wrap">
                  <Icon name={area.icon} />
                  <b>{t(area.name)}</b>
                  <Clause id={id} a={a} />
                </span>
                {index + 1} / {ids.length}
              </div>
              {id.endsWith('.8') && (
                <div className="notice">
                  <b>{t('Adaptive follow-up|سؤال متابعة تكيفي')}</b> ·{' '}
                  {t(
                    'A rating of 1 or 2 on the first practice added one question for this department.|أضيف سؤال لهذه الإدارة لأن تقييم الممارسة الأولى كان 1 أو 2.',
                  )}
                </div>
              )}
              <div className="progress">
                <i style={{ transform: 'scaleX(' + s.completed / ids.length + ')' }} />
              </div>
              <h1 className="question" tabIndex={-1}>
                {t(practice(id, a))}
              </h1>
              <p>
                {t(
                  'How consistently does your organization do this? |ما مدى انتظام مؤسستك في هذه الممارسة؟ ',
                )}
                {hint}
              </p>
              {trace(a, id).map((e, i) => (
                <div className="notice" key={i}>
                  {t(e.label)} · <Ltr>{e.value}%</Ltr> · <FileLine file={e.file} /> ·{' '}
                  {t('Row |الصف ')}
                  {e.line}
                </div>
              ))}
              <span className="stdTag">
                <Inline>
                  {t('CMMI-aligned maturity scale (1–5)|مقياس نضج متوافق مع CMMI (1–5)')}
                </Inline>
              </span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="option"
                  aria-pressed={a.answers[id] === n}
                  onClick={() => answer(n)}
                >
                  <b className="number">{n}</b>
                  <span>
                    <strong>{t(levels[n])}</strong>
                    <small>{t(anchors[n])}</small>
                  </span>
                  {a.answers[id] === n && <Icon name="Check" />}
                </button>
              ))}
              <div className="between small">
                <button
                  type="button"
                  className="link"
                  onClick={() => answer(0)}
                  aria-pressed={a.answers[id] === 0}
                >
                  {t('Not Assessed|لم يُقيّم')}
                  {a.answers[id] === 0 ? ' ✓' : ''}
                </button>
                <span>
                  {s.completed} / {ids.length} {t('answered|إجابة')}
                </span>
              </div>
              {a.mode === 1 && (
                <label className="jump">
                  {t('Jump to department|الانتقال إلى إدارة')}
                  <select
                    value={d}
                    onChange={(e) => update({ ...a, index: ids.indexOf(e.target.value + '.0') })}
                  >
                    {a.scope.map((d) => (
                      <option value={d} key={d}>
                        {t(departments[d].short)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </>
          )}
          {a.step === es && (
            <>
              <h1 tabIndex={-1}>{t('Check supporting evidence|راجع الأدلة الداعمة')}</h1>
              <p>
                {t(
                  a.mode === 2
                    ? 'Add a report and confirm the extracted metrics before rating each practice.|أضف تقريرًا وأكّد المؤشرات قبل تقييم كل ممارسة.'
                    : 'Optional. Check whether your records support the answers.|اختياري. تحقق من توافق السجلات مع الإجابات.',
                )}
              </p>
              <EvidenceView a={a} update={update} />
            </>
          )}
          {active && a.mode === 2 && s.rated > 0 && !last && (
            <div className="notice between">
              <span>
                {t('You can leave other practices unassessed.|يمكنك ترك بقية الممارسات دون تقييم.')}
              </span>
              <button type="button" className="link" onClick={finish}>
                {t('Analyze rated practices|تحليل الممارسات المقيمة')}
              </button>
            </div>
          )}
          {(a.step === 4 || (active && a.mode === 2)) && (
            <p className="small muted">
              {t(
                'Analysis sends the company profile, priorities and selected assessment metrics to Groq when configured. Do not enter sensitive data. Raw files stay on this device.|عند تفعيل Groq تُرسل بيانات المنشأة والأولويات ومؤشرات التقييم للتحليل. تجنب البيانات الحساسة. تبقى الملفات الأصلية على جهازك.',
              )}
            </p>
          )}
          <div role="alert" className="error">
            {error}
          </div>
          <div className="between formFoot">
            <button type="button" className="link" onClick={back}>
              <Icon className="dir" name="ArrowLeft" />
              {t('Back|رجوع')}
            </button>
            <button className="btn primary" type="submit">
              {t(
                a.step === 4 && (!active || last)
                  ? 'Analyze organization|تحليل المؤسسة'
                  : active && !(id in a.answers)
                    ? 'Skip|تخطّي'
                    : 'Continue|متابعة',
              )}
              <Icon className="dir" name="ArrowRight" />
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
