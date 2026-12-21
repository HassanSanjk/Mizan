import { Inline, Ltr, FileLine } from './bidi'
import { percent } from './format'
import { useState, useEffect } from 'react'
import {
  type Assessment,
  analyze,
  val,
  summary,
  band,
  modes,
  finding,
  milestone,
  phases,
  taskKey,
} from './engine'
import { Bar } from './charts'
import { levels, effort } from './catalog'
import { Brand, Dialog, Icon, LangButton, Method, saveFile, useLang } from './ui'
import { Nav, navigation, featureNotes } from './home'
import { Charts } from './charts'
import { Consultant } from './consultant'
import { DepartmentList, Detail, Lists, Swot, Heatmap, Roadmap, type Data } from './insights'
import { GuidedTour } from './tour'
import { Brief, Simulator, Team } from './decision'
import { EvidenceView } from './evidence'

import { MethodTable, Readiness, Clause, Disclaimer, Scale } from './standards'
import { iso } from './data/standards'
import { Narrative, FirstActions, useReport } from './synthesis'
import { localized } from './analysis'
function Report({ data, analysis }: { data: Data; analysis: ReturnType<typeof useReport> }) {
  const { text, source, controls } = analysis
  const { t } = useLang(),
    { a, s } = data,
    p = a.profile
  function download() {
    const copy = document.querySelector('.paper')!.cloneNode(true) as HTMLElement
    copy.querySelectorAll('button,input,.noPrint').forEach((b) => b.remove())
    const html =
      '<!doctype html><html dir="' +
      document.dir +
      '" lang="' +
      document.documentElement.lang +
      '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mizan AI</title><style>' +
      document.querySelector('style')!.textContent +
      ' body{padding:3vw} .paper{max-width:920px;margin:auto}</style>' +
      copy.outerHTML +
      '</html>'
    saveFile('Mizan-Executive-Report.html', html, 'text/html')
  }
  return (
    <>
      {controls}
      <div className="between noPrint reportButtons">
        <button className="btn" onClick={download}>
          <Icon name="Download" />
          {t('Download HTML|تحميل HTML')}
        </button>
        <button
          className="btn primary"
          onClick={() => {
            void document.fonts.ready.then(() => window.print())
          }}
        >
          <Icon name="Printer" />
          {t('Print or save PDF|طباعة أو حفظ PDF')}
        </button>
      </div>
      <div className="paper card" data-sample={analysis.baked || undefined}>
        <div className="reportHead">
          <Brand />
          <span>{t('01   /   Overview|01   /   نظرة عامة')}</span>
        </div>
        <h2>{t('Executive assessment report|تقرير التقييم التنفيذي')}</h2>
        <h3>
          <bdi>{p.name}</bdi> · {p.country}
        </h3>
        <p>
          {t(p.industry)} · {p.employees} {t('employees|موظفًا')} ·{' '}
          {p.revenue.startsWith('AED') ? p.revenue : t(p.revenue)} · {t(modes[a.mode])}
        </p>
        {(a.demo || a.files.some((f) => f.sample && f.use)) && (
          <p className="accent">
            {t('Contains fictional demonstration data.|يشمل بيانات عرض تجريبية.')}
          </p>
        )}
        <div className="reportStats">
          <div>
            {t('Maturity|النضج')}
            <b>
              <Ltr>{val(s.score)}/100</Ltr>
            </b>
            {s.score !== null && t('Level |المستوى ') + band(s.score) + ' · '}
            {t(levels[band(s.score)])}
          </div>
          <div>
            {t('Coverage|التغطية')}
            <b>
              <Ltr>{s.coverage}%</Ltr>
            </b>
            <Ltr>
              {s.rated}/{s.ids.length}
            </Ltr>{' '}
            {t('rated|مقيّم')}
          </div>
          <div>
            {t('Evidence confidence|نسبة التقييمات المدعومة')}
            <b>
              <Ltr>{s.confidence === null ? '—' : s.confidence + '%'}</Ltr>
            </b>
            <Ltr>
              {s.backed}/{s.rated}
            </Ltr>{' '}
            {t('supported|مدعوم')}
          </div>
        </div>
        <h3>
          {t('Executive summary|الملخص التنفيذي')} · <span className="badge green">{source}</span>
        </h3>
        <p>
          <Inline>{text}</Inline>
        </p>
        <Scale score={s.score} />
        <div className="reportRow">
          <b>{t('Department|الإدارة')}</b>
          <b>{t('Score|الدرجة')}</b>
          <b>{t('Risk|المخاطر')}</b>
          <b>{t('Rated|المقيّم')}</b>
        </div>
        {s.rows.map((r) => (
          <div key={r.d} className="reportRow">
            <span>{t(r.name)}</span>
            <div className="inline">
              <b>{val(r.score)}</b>
              <Bar r={r} />
            </div>
            <span>
              <Ltr>{r.risk ? r.risk + '/25' : '—'}</Ltr>
            </span>
            <span>
              <Ltr>
                {r.rated.length}/{r.items.length}
              </Ltr>
            </span>
          </div>
        ))}
        <p className="reportFoot">
          {t(
            'Each assessed department has equal weight. Missing ratings are excluded. Risk combines the impact of disruption with the weakest rated practice. A discrepancy takes priority for investigation.|تتساوى أوزان الإدارات التي شملها التقييم وتُستبعد الإجابات الناقصة. تجمع المخاطر بين الأثر وأدنى تقييم. للتعارض أولوية في المراجعة.',
          )}
        </p>
        <div className="reportHead nextPage">
          <Brand />
          <span>{t('02   /   Findings|02   /   النتائج')}</span>
        </div>
        <h2>{t('Key findings and sources|أهم النتائج والمصادر')}</h2>
        {!s.gaps.length && (
          <p>
            {t(
              'No rated gaps to prioritize under the current rules.|لا توجد فجوات مقيمة تستوجب الأولوية وفق القواعد الحالية.',
            )}
          </p>
        )}
        {s.gaps.slice(0, 5).map((r) => (
          <article className="reportFinding" key={r.d}>
            <div className="between">
              <b>{t(r.name)}</b>
              <span>
                {t('Risk|المخاطر')} <Ltr>{r.risk}/25</Ltr>
              </span>
            </div>
            <p>
              <Inline>{finding(r, t)}</Inline>
            </p>
            <Clause a={a} id={r.weakest.id} />
            {r.weakest.evidence.length > 0 && (
              <small>
                {r.weakest.evidence.map((e, i) => (
                  <span key={i}>
                    {i > 0 ? t(', |، ') : null}
                    <FileLine file={e.file} line={e.line} /> · {t(e.label)}{' '}
                    <Ltr>{percent(e.value)}</Ltr>
                  </span>
                ))}
              </small>
            )}
            <p>
              {t('Expected impact|الأثر المتوقع')} · {t(r.outcome)}
            </p>
          </article>
        ))}
        <h3>{t('Strong practices|الممارسات القوية')}</h3>
        {!s.strengths.length && (
          <p>
            {t(
              'No practices rated 4–5 without conflicting evidence.|لا توجد ممارسات بتقييم 4 أو 5 دون تعارض مع السجلات.',
            )}
          </p>
        )}
        {s.strengths.slice(0, 5).map((x) => (
          <p key={x.item.id}>
            {t(x.item.question)} · <Ltr>{x.item.rating}/5</Ltr>
          </p>
        ))}
        <Narrative analysis={analysis} a={a} s={s} />
        <Readiness a={a} s={s} />
        <h3>{t('Method|المنهجية')}</h3>
        <MethodTable />
        <p>
          {t(
            'The overall score averages assessed department means. Each practice contributes (rating − 1) × 25. A dash means Not Assessed. Evidence confidence counts ratings supported by a matched metric. Diagnostic use only. No certification or industry comparison.|النتيجة العامة هي متوسط درجات الإدارات التي شملها التقييم. تُحوّل الدرجات من 1 إلى 5 إلى نقاط من 0 إلى 100، بفارق 25 نقطة بين كل مستويين. تشير العلامة (—) إلى غياب التقييم. وتوضّح نسبة التقييمات المدعومة عدد التقييمات التي تؤيدها السجلات من إجمالي التقييمات.',
          )}
        </p>
        {s.gaps.length > 0 && (
          <>
            <div className="reportHead nextPage">
              <Brand />
              <span>{t('03   /   Roadmap|03   /   خطة التحسين')}</span>
            </div>
            <h2>{t('90-day improvement roadmap|خطة التحسين خلال 90 يومًا')}</h2>
            <p>
              {t(
                'Review these proposed assignments with the department leads. Track progress at each checkpoint.|راجع المسؤوليات المقترحة مع مديري الإدارات وتابع التقدم في كل مرحلة.',
              )}
            </p>
            {s.gaps.slice(0, 5).map((r, i) => (
              <article key={r.d} className="printTask">
                <div className="between">
                  <b>
                    {i + 1}. {t(r.short)} · {a.owners?.[r.d] || t(r.owner)}
                  </b>
                  <small>
                    {t('Effort|الجهد')} · {t(effort[r.effort])}
                  </small>
                </div>
                <Clause a={a} id={r.weakest.id} />
                {phases.map((l, k) => (
                  <div key={k}>
                    <strong>
                      <Inline>{t(l)}</Inline>
                    </strong>
                    <span>
                      {a.done[taskKey(r, k)] ? t('Completed · |مكتمل · ') : ''}
                      <Inline>{milestone(r, k, t)}</Inline>
                    </span>
                  </div>
                ))}
              </article>
            ))}
          </>
        )}
        {!analysis.live && <FirstActions analysis={analysis} />}
        <footer>
          <Disclaimer enabled={iso(a)} />
        </footer>
      </div>
    </>
  )
}

export function Dashboard({
  a,
  update,
  home,
  initial,
  reset,
  edit,
}: {
  a: Assessment
  update: Data['update']
  home: () => void
  initial: [number, number?]
  reset: () => void
  edit: () => void
}) {
  const { t, ar } = useLang()
  const [tour, setTour] = useState(initial[0] === -1 || /^#tour(-en)?$/.test(location.hash))
  const [chapter, setChapter] = useState(0)
  const [trial, setTrial] = useState({
    file: 0,
    rate: 4,
    tasks: [false, false, false],
    cost: '150',
  })
  function toggleTour(active: boolean) {
    const hash = active ? (a.saudi ? '#tour' : '#tour-en') : a.saudi ? '#saudi' : '#demo'
    history.replaceState(null, '', location.href.split('#')[0] + hash)
    setTour(active)
    window.scrollTo(0, 0)
  }
  const [page, setPage] = useState(Math.max(0, initial[0])),
    [department, setDepartment] = useState(initial[1])
  const [modal, setModal] = useState('')
  const profile = localized(a, ar).profile
  const view = { ...a, profile }
  const s = analyze(a),
    p = profile
  const select = (d: number) => setDepartment(d)
  const r = s.rows.find((x) => x.d === department)
  const data = { a, s, update, select }
  const analysis = useReport(a, s, tour)
  const { text, source, controls } = analysis
  const title =
    page === 0 ? t('Executive dashboard|لوحة المؤشرات التنفيذية') : t(navigation[page][0])
  const first = s.gaps[0]
  function go(i: number) {
    setPage(i)
    setModal('')
    setDepartment(undefined)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (tour) return
    document.title = title + ' · Mizan AI'
    document.querySelector<HTMLElement>('.dash h1')?.focus({ preventScroll: true })
  }, [title, tour])
  const actions = (
    <>
      <button onClick={() => setModal('method')}>
        <Icon name="BookOpen" />
        {t('Methodology|المنهجية')}
      </button>
      <button onClick={() => setModal('reset')}>
        <Icon name={a.demo ? 'RotateCcw' : 'Trash2'} />
        {t(a.demo ? 'Reset demo|إعادة ضبط العرض' : 'Delete assessment|حذف التقييم')}
      </button>
      <button onClick={home}>
        <Icon name="LogOut" />
        {t('Back to home|العودة للرئيسية')}
      </button>
    </>
  )
  const insight = (
    <section className="card summary">
      <div className="between">
        <h2 className="inline">
          <Icon name="Sparkles" size={21} />
          {t('Executive summary|الملخص التنفيذي')}
        </h2>
        <span className="badge green">{source}</span>
      </div>
      <p>
        <Inline>{text}</Inline>
      </p>
      <div className="inline wrap">
        {first && (
          <button className="link" onClick={() => select(first.d)}>
            {t(
              first.conflict
                ? 'Review discrepancy|مراجعة الفجوة'
                : 'Review top finding|مراجعة أهم نتيجة',
            )}
            <Icon name="ArrowRight" size={16} className="dir" />
          </button>
        )}
        <button className="link" onClick={() => go(7)}>
          {t('Ask Mizan|اسأل ميزان')}
          <Icon name="MessageCircle" size={16} />
        </button>
      </div>
      {controls}
    </section>
  )
  if (tour && a.demo)
    return (
      <GuidedTour
        trialState={trial}
        change={setTrial}
        saudi={!!a.saudi}
        home={home}
        step={chapter}
        jump={setChapter}
        open={(i, d, finished) => {
          go(i)
          if (d !== undefined) select(d)
          if (finished) {
            setChapter(0)
            setTrial({ file: 0, rate: 4, tasks: [false, false, false], cost: '150' })
          }
          toggleTour(false)
        }}
      />
    )
  return (
    <div className="dash">
      <a className="skip" href="#content">
        {t('Skip to content|تخطي إلى المحتوى')}
      </a>
      <aside className="sidebar">
        <Brand home={home} />
        <Nav page={page} go={go} />
        <div className="sideActions">{actions}</div>
      </aside>
      <main className="workspace" id="content">
        <div className="appHeader between">
          <div className="inline">
            <button
              className="menuBtn iconBtn"
              aria-label={t('Open navigation|فتح القائمة')}
              onClick={() => setModal('menu')}
            >
              <Icon name="Menu" />
            </button>
            <span className="tile">
              <Icon name="Building2" />
            </span>
            <bdi>{p.name}</bdi>
            {a.demo && <span className="badge green">{t('Fictional demo|عرض تجريبي')}</span>}
          </div>
          <div className="inline">
            <LangButton />
            <button
              className="avatar"
              onClick={() => setModal('profile')}
              aria-label={t('Company profile|ملف المؤسسة')}
              title={t('Company profile|ملف المؤسسة')}
            >
              {p.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((x) => x[0])
                .join('')
                .toUpperCase()}
            </button>
          </div>
        </div>
        <div className="dashBody">
          <div className="between pageTitle">
            <div>
              <h1 tabIndex={-1}>{title}</h1>
              <p>
                {page === 0 ? (
                  <>
                    {t(modes[a.mode])} · {t(p.industry)} · {p.country}
                  </>
                ) : (
                  t(featureNotes[page])
                )}
              </p>
            </div>
            <div className="inline wrap pageTools">
              {a.demo && (
                <button className="btn primary compact" onClick={() => toggleTour(true)}>
                  <Icon name="CirclePlay" size={17} />
                  {chapter ? t('Resume tour|متابعة الجولة') : t('Guided tour|جولة إرشادية')}
                </button>
              )}
              <button className="btn compact" onClick={() => setModal('tools')}>
                <Icon name="Compass" size={16} />
                {t('Feature guide|دليل المزايا')}
              </button>
              {page !== 6 && (
                <button className="btn compact" onClick={() => go(6)}>
                  <Icon name="Download" size={16} />
                  {t('Export report|تصدير التقرير')}
                </button>
              )}
            </div>
          </div>
          {!a.demo && a.files.some((f) => f.sample && f.use) && (
            <div className="notice warning">
              {t(
                'This assessment uses fictional sample evidence.|يستخدم هذا التقييم أدلة تجريبية خيالية.',
              )}
            </div>
          )}
          {page === 0 && (
            <>
              <Charts s={s} select={select} all={() => go(1)} method={() => setModal('method')} />
              <section className="card stats">
                {[
                  [
                    t('Completion|الإكمال'),
                    s.completed + '/' + s.ids.length,
                    t('questions answered|إجابات مسجلة'),
                    Math.round((s.completed / s.ids.length) * 100),
                  ],
                  [
                    t('Coverage|التغطية'),
                    s.coverage + '%',
                    s.rated + ' ' + t('rated practices|ممارسة مقيّمة'),
                    s.coverage,
                  ],
                  [
                    t('Evidence confidence|نسبة التقييمات المدعومة'),
                    s.confidence === null ? '—' : s.confidence + '%',
                    s.backed + '/' + s.rated + ' ' + t('supported|مدعومة'),
                    s.confidence ?? 0,
                  ],
                ].map(([label, n, note, progress]) => (
                  <button key={label} onClick={() => setModal('method')}>
                    <span>{label}</span>
                    <Ltr>{n}</Ltr>
                    <span className="progress">
                      <i style={{ transform: 'scaleX(' + Number(progress) / 100 + ')' }} />
                    </span>
                    <small>
                      <Inline>{String(note)}</Inline>
                    </small>
                  </button>
                ))}
              </section>
              {insight}
              <div className="card">
                <Narrative analysis={analysis} a={a} s={s} />
              </div>
              <Readiness a={a} s={s} select={select} />
              <div className="toolsRow">
                {[9, 8, 10].map((i) => (
                  <button key={i} className="card" onClick={() => go(i)}>
                    <Icon name={navigation[i][1]} />
                    <strong>{t(navigation[i][0])}</strong>
                    <span>
                      {t(
                        i === 9
                          ? 'Compare scores over time and review priorities|قارن النتائج بمرور الوقت وراجع الأولويات'
                          : i === 8
                            ? 'Model a change in cost or maturity|اختبر تغيّر التكلفة أو النضج'
                            : 'Assign a lead and collect ratings|عيّن مسؤولًا واجمع التقييمات',
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <Lists {...data} />
              <div className="pair">
                <Heatmap {...data} />
                <Swot s={s} />
              </div>
              <section className="card">
                <div className="between">
                  <h2>{t('Improvement opportunities|فرص التحسين')}</h2>
                  <button className="link" onClick={() => go(3)}>
                    {t('View 90-day plan|عرض خطة 90 يومًا')}
                    <Icon name="ArrowRight" className="dir" size={16} />
                  </button>
                </div>
                {s.gaps.slice(0, 3).map((r) => (
                  <button className="rowButton" key={r.d} onClick={() => select(r.d)}>
                    <Icon name={r.icon} />
                    <span>
                      {a.owners?.[r.d] || t(r.owner)} · {t(r.outcome)}
                    </span>
                    <Icon name="ChevronRight" className="dir" />
                  </button>
                ))}
              </section>
            </>
          )}
          {page === 1 && <DepartmentList {...data} />}
          {page === 2 && (
            <>
              {insight}
              <div className="card">
                <Narrative analysis={analysis} a={a} s={s} />
              </div>
              <Lists {...data} />
              <div className="pair">
                <Heatmap {...data} />
                <Swot s={s} />
              </div>
            </>
          )}
          {page === 3 && (
            <>
              <section className="card">
                {analysis.live ? (
                  <Narrative analysis={analysis} a={a} s={s} />
                ) : (
                  <FirstActions analysis={analysis} />
                )}
              </section>
              <Roadmap {...data} />
            </>
          )}
          {page === 4 && (
            <section className="card">
              <EvidenceView a={a} update={update} open={select} />
            </section>
          )}
          {page === 5 && (
            <>
              <section className="card between">
                <div>
                  <h2>
                    {s.rated} / {s.ids.length} {t('practices rated|ممارسة مقيّمة')}
                  </h2>
                  <p>
                    {t(
                      'Select any department to edit individual ratings.|اختر إدارة لتعديل التقييمات الفردية.',
                    )}
                  </p>
                </div>
                <button className="btn" onClick={a.demo ? () => setModal('profile') : edit}>
                  <Icon name="Pencil" size={16} />
                  {t(a.demo ? 'View company|عرض المؤسسة' : 'Edit assessment|تعديل التقييم')}
                </button>
              </section>
              <DepartmentList {...data} />
            </>
          )}
          {page === 6 && <Report data={{ ...data, a: view }} analysis={analysis} />}
          {page === 8 && <Simulator {...data} />}
          {page === 9 && <Brief {...data} go={go} />}
          {page === 10 && <Team {...data} />}
          {page === 7 && <Consultant key={String(ar)} a={view} s={s} />}
        </div>
      </main>
      {r && (
        <Dialog wide title={t(r.name)} close={() => setDepartment(undefined)}>
          <Detail r={r} a={a} update={update} plan={() => go(3)} />
        </Dialog>
      )}
      {modal && (
        <Dialog
          title={t(
            (
              {
                menu: 'Navigation|القائمة',
                tools: 'Feature guide|دليل المزايا',
                method: 'Scoring methodology|منهجية التقييم',
                reset: a.demo ? 'Reset demo?|إعادة ضبط العرض؟' : 'Delete assessment?|حذف التقييم؟',
                profile: 'Company profile|ملف المؤسسة',
              } as Record<string, string>
            )[modal],
          )}
          close={() => setModal('')}
        >
          {modal === 'tools' && (
            <div className="featureGuide">
              {[5, 4, 0, 1, 2, 8, 3, 10, 9, 7, 6].map((i) => (
                <button key={i} onClick={() => go(i)}>
                  <Icon name={navigation[i][1]} />
                  <span>
                    <strong>{t(navigation[i][0])}</strong>
                    {t(featureNotes[i])}
                  </span>
                  <Icon name="ChevronRight" className="dir" />
                </button>
              ))}
            </div>
          )}
          {modal === 'menu' && (
            <div className="drawer">
              <Nav page={page} go={go} />
              <div className="sideActions">{actions}</div>
            </div>
          )}
          {modal === 'method' && <Method enabled={iso(a)} />}
          {modal === 'profile' && (
            <div className="prose">
              <h3>{p.name}</h3>
              {a.saudi && (
                <p>
                  {t(
                    'Fictional company · Riyadh, Jeddah and Dammam|شركة افتراضية · الرياض وجدة والدمام',
                  )}
                </p>
              )}
              <p>
                {t(p.industry)} · {p.country} {a.demo ? t('· 3 branches|· 3 فروع') : ''}
              </p>
              <p>
                {p.employees} {t('employees|موظفين')} · {p.years} {t('years|سنوات')} ·{' '}
                {t(p.revenue)}
              </p>
              <p>
                {t(p.structure)} · {t(p.model)}
              </p>
              <h3>{t('Objectives|الأهداف')}</h3>
              <p>{p.objective}</p>
              <h3>{t('Challenges|التحديات')}</h3>
              <p>{p.challenge}</p>
              {!a.demo && (
                <button className="btn" onClick={edit}>
                  {t('Edit assessment|تعديل التقييم')}
                </button>
              )}
            </div>
          )}
          {modal === 'reset' && (
            <>
              <p>
                {t(
                  a.demo
                    ? 'Restore this company’s original ratings, five reports and roadmap. Other assessments stay saved.|استعادة التقييمات الأصلية لهذه الشركة وتقاريرها الخمسة وخطة التحسين. تبقى التقييمات الأخرى محفوظة.'
                    : 'This removes your local profile, ratings, evidence and action progress. This cannot be undone.|سيُحذف الملف المحلي والتقييمات والأدلة وتقدم المهام نهائيًا.',
                )}
              </p>
              <div className="between">
                <button className="btn" onClick={() => setModal('')}>
                  {t('Cancel|إلغاء')}
                </button>
                <button
                  className="btn danger"
                  onClick={() => {
                    go(0)
                    reset()
                  }}
                >
                  {t(a.demo ? 'Reset demo|إعادة ضبط العرض' : 'Delete assessment|حذف التقييم')}
                </button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </div>
  )
}
