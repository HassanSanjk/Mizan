import { Inline, Ltr } from './bidi'
import { Scale } from './standards'
import { localized } from './analysis'
import { englishSamples } from './engine'
import { useEffect } from 'react'
import { Brand, Icon, LangButton, useLang } from './ui'
import {
  analyze,
  demo,
  extract,
  metrics,
  phases,
  saudiSamples,
  samples,
  val,
  milestone,
} from './engine'
import { navigation } from './home'
import { anchors } from './catalog'
import { Cost } from './decision'

const chapters = [
  [
    'Building2',
    'Company|المنشأة',
    'Where should we start?|كيف يساعدك ميزان؟',
    'Can management trust its performance review figures? Check the records, test a rating and budget a 90-day plan.|قيّم أداء الإدارات، وحدّد أولويات التحسين، وتابع التنفيذ. في هذه الجولة، ستراجع تقييمات الموظفين وتضع خطة لاستكمال المتأخر منها.',
    'Inspect the records|راجع سجلات الشركة',
  ],
  [
    'Files',
    'Records|المستندات',
    'What do the records say?|ما الذي تكشفه السجلات؟',
    'Choose a report to see the figures Mizan can match to an assessment. In Evidence, import a CSV, spreadsheet, text file or text-based PDF.|اختر تقرير الموارد البشرية، ثم افتح مؤشر إنجاز تقييمات الأداء. يمكنك التحقّق من كل رقم بالرجوع إلى السجل الأصلي.',
    'Try a rating|قيّم أداء الإدارة',
  ],
  [
    'ClipboardCheck',
    'Assessment|التقييم',
    'How is maturity scored?|كيف تُحسب درجة النضج؟',
    'Try another rating on this HR practice. Each practice contributes up to 100 points. The company score averages department scores equally.|اختر درجة من 1 إلى 5 لترى أثرها في نتيجة إدارة الموارد البشرية. درجة النضج المؤسسي هي متوسط درجات الإدارات، ولكل إدارة الوزن نفسه.',
    'Check the evidence|قارن التقييم بالسجلات',
  ],
  [
    'ScanLine',
    'Discrepancy|الفجوة',
    'Does the evidence agree?|هل يتوافق التقييم مع السجلات؟',
    'Return to the original rating. Management reports a controlled process, yet many reviews are unsigned. Verify eligibility and dates before changing any answer.|قيّمت الإدارة آلية تقييم الأداء بـ4 من 5. راجع عدد النماذج الموقّعة، وتحقّق من أسماء الموظفين المشمولين بالتقييم والفترة التي يغطيها التقرير.',
    'Estimate the cost|قدّر التكلفة',
  ],
  [
    'SlidersHorizontal',
    'Impact|الأثر',
    'What would it cost to catch up?|ما تكلفة استكمال التقييمات؟',
    'Estimate the staff time needed to close the gap. Change the assumptions to see the budget change. In the simulator you can also model a higher maturity score.|عدّل تكلفة التقييم الواحد لتقدير الميزانية اللازمة لاستكمال التقييمات المتبقية. الأرقام هنا افتراضية، ويمكنك تغييرها بما يناسب منشأتك.',
    'Build the plan|اطّلع على خطة التحسين',
  ],
  [
    'Route',
    'Plan|الخطة',
    'Who will act, and when?|من يتولى التنفيذ، ومتى؟',
    'HR owns this action. Mark a milestone complete to see progress. In the workspace, assign a lead and collect department ratings through a review form.|يتولى مدير الموارد البشرية تنفيذ الخطة خلال 90 يومًا. ضع علامة بجانب المهمة الأولى لتحديث عدد المهام المنجزة.',
    'Review the decision|اعرض الملخص التنفيذي',
  ],
  [
    'ChartSpline',
    'Briefing|الموجز',
    'What should the CEO decide?|ما الخطوة التالية؟',
    'Confirm the review backlog with HR, agree a budget and check progress in 30 days. Choose any tool below to explore the full workspace.|بعد التأكد من عدد التقييمات المتأخرة، اعتمد الميزانية مع مدير الموارد البشرية، وحدّد موعدًا لمراجعة التقدم بعد 30 يومًا. يمكنك الآن فتح التقرير أو تجربة إحدى الأدوات.',
    'Open dashboard|افتح لوحة المؤشرات',
  ],
]
function Network({ saudi }: { saudi: boolean }) {
  const { t } = useLang()
  return (
    <svg className="network" viewBox="0 0 520 172" aria-hidden="true">
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" fill="#d0fff2" opacity=".19" />
        </pattern>
      </defs>
      <rect width="520" height="172" fill="url(#dots)" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={
            'M -10 ' +
            (139 + i * 5) +
            ' Q 140 ' +
            (18 + i * 7) +
            ' 265 ' +
            (118 + i * 7) +
            ' T 540 ' +
            (80 + i * 6)
          }
          fill="none"
          stroke="#67e2c3"
          opacity=".15"
        />
      ))}
      <path
        d="M68 111 Q165 16 270 87 Q340 10 452 56"
        strokeWidth="2.6"
        stroke="var(--bright)"
        fill="none"
        strokeDasharray="7 5"
      />
      {[
        [68, 111],
        [270, 87],
        [452, 56],
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ',' + y + ')'}>
          <circle r="19" fill="#34ceb0" opacity=".22" />
          <circle r="9" fill="#34ceb0" stroke="white" strokeWidth="3" />
          <text
            y={i === 0 ? -29 : 42}
            fill="white"
            fontSize="17"
            fontWeight="600"
            textAnchor="middle"
          >
            {t(
              (saudi
                ? ['Jeddah|جدة', 'Riyadh|الرياض', 'Dammam|الدمام']
                : ['Branch 1|فرع 1', 'Dubai|دبي', 'Branch 3|فرع 3'])[i],
            )}
          </text>
        </g>
      ))}
    </svg>
  )
}

type Trial = { file: number; rate: number; tasks: boolean[]; cost: string }
export function GuidedTour({
  trialState,
  change,
  saudi,
  step,
  jump,
  open,
  home,
}: {
  trialState: Trial
  change: (x: Trial) => void
  saudi: boolean
  step: number
  jump: (i: number) => void
  open: (p: number, d?: number, finished?: boolean) => void
  home: () => void
}) {
  const { t, ar } = useLang()
  const a = localized(demo(saudi), ar),
    s = analyze(a),
    hr = s.rows.find((r) => r.d === 1)!,
    w = hr.items[0],
    e = w.evidence.find((x) => x.metric === 0)!
  const total = Number(a.profile.employees),
    signed = saudi ? 144 : 80,
    remaining = total - signed
  const { file, rate, tasks, cost } = trialState
  const pick = (file: number) => change({ ...trialState, file }),
    choose = (rate: number) => change({ ...trialState, rate }),
    mark = (tasks: boolean[]) => change({ ...trialState, tasks }),
    setCost = (cost: string) => change({ ...trialState, cost })
  const docs = Object.entries(saudi ? (ar ? saudiSamples : englishSamples) : samples)
  const report = extract(docs[file][0], docs[file][1])
  const trial = analyze({ ...a, answers: { ...a.answers, [w.id]: rate } })
  const [, label, heading, copy, next] = chapters[step]
  const links = [5, 4, 5, 2, 8, 3, 9]
  const visited = tasks.filter(Boolean).length
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('.tour h1')?.focus({ preventScroll: true })
    document
      .querySelector<HTMLElement>('.journey [aria-current]')
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
    document.title = t(label) + ' · ' + t('Guided tour|جولة إرشادية') + ' · Mizan AI'
  }, [step, t(label)])
  return (
    <main className="tour">
      <header className="tourTop">
        <Brand home={home} />
        <div className="inline">
          <LangButton />
          <button className="btn compact" onClick={() => open(0)}>
            {t('Skip tour|تخطي الجولة')} <Icon name="X" size={16} />
          </button>
        </div>
      </header>
      <div className="tourWrap">
        <nav className="journey" aria-label={t('Tour chapters|مراحل الجولة')}>
          {chapters.map(([icon, name], i) => (
            <button
              key={name}
              onClick={() => jump(i)}
              aria-current={i === step ? 'step' : undefined}
            >
              <span>
                <Icon name={icon} size={19} />
              </span>
              {t(name)}
            </button>
          ))}
        </nav>
        <div className="tourGrid">
          <div className="story">
            <div className="stageTag">
              <Icon name="CirclePlay" size={18} />
              {t('Guided tour|جولة إرشادية')}{' '}
              <bdi>
                {step + 1} {t('of|من')} 7
              </bdi>
            </div>
            <h1 tabIndex={-1}>{t(heading)}</h1>
            <p>{t(copy)}</p>
            {step === 0 && (
              <div className="tourInfo">
                <Icon name="Clock3" />
                {t(
                  '3 minutes · Try the examples freely. Changes here are temporary.|3 دقائق تقريبًا. لن تُحفظ تغييرات الجولة.',
                )}
              </div>
            )}
            {step > 0 && (
              <button
                className="link tourDeep"
                onClick={() => open(links[step], step === 3 ? 1 : undefined)}
              >
                <Icon name="ArrowUpRight" className="dir" size={17} />
                {t('Explore|افتح')}{' '}
                {t(
                  step === 3
                    ? 'HR details|تقييم إدارة الموارد البشرية'
                    : navigation[links[step]][0],
                )}
              </button>
            )}
          </div>
          <section className="scene" key={step} aria-label={t(label)}>
            {step === 0 && (
              <>
                <div className="tourHero">
                  <div className="inline">
                    <Icon name="Building2" />
                    {t('Fictional company|شركة افتراضية لأغراض العرض')}
                  </div>
                  <h2>{a.profile.name}</h2>
                  <Network saudi={saudi} />
                </div>
                <div className="scenePad">
                  <div className="facts">
                    {[
                      [t('Employees|عدد الموظفين'), total],
                      [t('Years in business|سنوات العمل'), a.profile.years],
                      [
                        t('Annual revenue|الإيرادات السنوية'),
                        saudi ? t('SAR 72m|72 مليون ريال') : t('AED 45m|45 مليون درهم'),
                      ],
                    ].map(([l, v]) => (
                      <div key={l}>
                        <small>{l}</small>
                        <strong>{v}</strong>
                      </div>
                    ))}
                  </div>
                  <p className="tourGoal">
                    <Icon name="Target" />
                    {saudi ? (
                      <Inline>
                        {t(
                          'Aim to deliver 96% of shipments on time across three branches.|هدف الشركة تسليم 96٪ من الشحنات في الموعد المحدد.',
                        )}
                      </Inline>
                    ) : (
                      a.profile.objective
                    )}
                  </p>
                </div>
              </>
            )}
            {step === 1 && (
              <div className="scenePad">
                <div className="between">
                  <h2>{t('Document analysis|تحليل المستندات')}</h2>
                  <span className="badge green">
                    {t('Local matching|تُحلّل الملفات على جهازك')}
                  </span>
                </div>
                <label className="field">
                  {t('Source file|اختر التقرير')}
                  <select value={file} onChange={(ev) => pick(+ev.target.value)}>
                    {docs.map(([name], i) => (
                      <option value={i} key={name}>
                        {name.replace(/\.csv$/i, '').replaceAll('-', ' ')}
                      </option>
                    ))}
                  </select>
                </label>
                <div aria-live="polite">
                  {report.observations.map((o) => (
                    <details key={o.metric} className="docFact">
                      <summary>
                        <span>
                          {o.metric === 0
                            ? t('Performance review completion|نسبة إنجاز تقييمات الأداء')
                            : t(metrics[o.metric][0])}
                        </span>
                        <strong>
                          <bdi dir="ltr">{o.value}%</bdi>
                        </strong>
                      </summary>
                      <p>
                        {t('Row|الصف')} {o.line} ·{' '}
                        <bdi>{o.excerpt.replaceAll(',', t(', |، '))}</bdi>
                      </p>
                    </details>
                  ))}
                </div>
                <p className="muted small">
                  {t(
                    'Open a metric to check its source row. Only recognized labels and values are matched.|يمكنك رفع ملفات Excel وCSV والملفات النصية وملفات PDF القابلة للبحث من صفحة «المستندات». يتعرّف ميزان على مؤشرات محددة مسبقًا.',
                  )}
                </p>
              </div>
            )}
            {step === 2 && (
              <div className="scenePad">
                <div className="between">
                  <b className="accent">{t(hr.name)}</b>
                  <span className="badge">
                    {s.ids.length} {t('practices|ممارسة')}
                  </span>
                </div>
                <h2 className="tourQuestion">{t(w.question)}</h2>
                <div className="ratingKeys">
                  {anchors.slice(1).map((v, i) => (
                    <button aria-pressed={rate === i + 1} onClick={() => choose(i + 1)} key={v}>
                      {i + 1}
                    </button>
                  ))}
                </div>
                <p className="small muted">{t(anchors[rate])}</p>
                <div className="facts" aria-live="polite">
                  {[
                    [t('Practice|الممارسة'), (rate - 1) * 25],
                    [t('HR|الموارد البشرية'), val(trial.rows.find((r) => r.d === 1)!.score)],
                    [t('Overall|المنشأة'), val(trial.score)],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <small>{l}</small>
                      <strong>{v}</strong>
                    </div>
                  ))}
                </div>
                <Scale score={trial.score} />
                <p className="small">
                  {t(
                    'Scores out of 100. Try a quick, comprehensive or document-based assessment from Home.|تُعرض النتائج من 100. من الصفحة الرئيسية، يمكنك اختيار تقييم سريع أو شامل أو تقييم يستند إلى المستندات.',
                  )}
                </p>
              </div>
            )}
            {step === 3 && (
              <div className="scenePad">
                <span className="badge gold">
                  <Icon name="TriangleAlert" size={16} /> {t('Review required|يحتاج إلى مراجعة')}
                </span>
                <h2>
                  {e.metric === 0
                    ? t('Performance review completion|نسبة إنجاز تقييمات الأداء')
                    : t(e.label)}
                </h2>
                <div className="facts">
                  <div>
                    <small>{t('Management rating|تقييم الإدارة')}</small>
                    <strong>
                      <Ltr>{w.rating}/5</Ltr>
                    </strong>
                  </div>
                  <div>
                    <small>{t('Signed reviews|نسبة الإنجاز')}</small>
                    <strong>
                      <bdi dir="ltr">{e.value}%</bdi>
                    </strong>
                  </div>
                  <div>
                    <small>{t('Target|المستهدف')}</small>
                    <strong>
                      <bdi dir="ltr">{e.target}%</bdi>
                    </strong>
                  </div>
                </div>
                <div className="signed">
                  <i style={{ width: e.value + '%' }} />
                </div>
                <div className="between small">
                  <b className="accent">
                    {signed} {t('signed|تقييمًا موقّعًا')}
                  </b>
                  <b>
                    {remaining} {t('outstanding|تقييمًا متبقيًا')}
                  </b>
                </div>
                <details className="docFact">
                  <summary>
                    {t('Check source row|عرض السجل الأصلي في الصف')} {e.line}
                  </summary>
                  <p>
                    {!ar && saudi ? Object.keys(englishSamples)[0] : e.file}
                    <br />
                    {!ar && saudi
                      ? 'Performance review completion, 60%, 144 of 240 employees'
                      : e.excerpt.replaceAll(',', t(', |، '))}
                  </p>
                </details>
              </div>
            )}
            {step === 4 && (
              <div className="scenePad">
                <Cost
                  count={remaining}
                  cost={cost}
                  setCost={setCost}
                  currency={saudi ? 'SAR' : 'AED'}
                  fixed
                />
              </div>
            )}
            {step === 5 && (
              <div className="scenePad">
                <div className="between">
                  <h2>{t('90-day plan|خطة العمل خلال 90 يومًا')}</h2>
                  <b className="accent" role="status">
                    {visited} {t('of|من')} 3
                  </b>
                </div>
                {phases.map((p, i) => (
                  <label className="tourTask" key={p}>
                    <input
                      type="checkbox"
                      checked={tasks[i]}
                      onChange={() => mark(tasks.map((x, j) => (i === j ? !x : x)))}
                    />
                    <span>
                      <strong>{t(p)}</strong>
                      {milestone(hr, i, t)}
                    </span>
                  </label>
                ))}
              </div>
            )}
            {step === 6 && (
              <div className="scenePad">
                <div className="between">
                  <h2>{t('Decision summary|ملخص خطة العمل')}</h2>
                  <b className="accent">
                    <Ltr>{val(s.score)}/100</Ltr>
                  </b>
                </div>
                <Scale score={s.score} />
                <div className="facts">
                  <div>
                    <small>{t('Open reviews|تقييمات متأخرة')}</small>
                    <strong>{remaining}</strong>
                  </div>
                  <div>
                    <small>{t('Estimated cost|تكلفة تقديرية')}</small>
                    <strong>
                      {cost === ''
                        ? '—'
                        : (+cost * remaining).toLocaleString('en-US', {
                            numberingSystem: 'latn',
                          })}{' '}
                      {saudi ? t('SAR|ريال') : t('AED|درهم')}
                    </strong>
                  </div>
                  <div>
                    <small>{t('Trial tasks|المهام المنجزة')}</small>
                    <strong dir="ltr">{visited}/3</strong>
                  </div>
                </div>
                <div className="finalTools">
                  {[9, 6, 7, 10, 1, 2].map((i) => (
                    <button key={i} onClick={() => open(i)}>
                      <Icon name={navigation[i][1]} />
                      {t(navigation[i][0])}
                    </button>
                  ))}
                </div>
                <p className="small muted">
                  {t(
                    'Ask Mizan labels each answer by source. Trial changes stay in the tour.|يعرض «اسأل ميزان» مصدر كل إجابة. لا تؤثر تغييرات الجولة على بيانات الشركة.',
                  )}
                </p>
              </div>
            )}
          </section>
          <div className="tourControls">
            <button
              className="btn primary"
              onClick={() => (step === 6 ? open(0, undefined, true) : jump(step + 1))}
            >
              {t(next)} <Icon name="ArrowRight" className="dir" />
            </button>
            {step > 0 && (
              <button className="btn" onClick={() => jump(step - 1)}>
                <Icon name="ArrowLeft" className="dir" size={16} />
                {t('Back|السابق')}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
