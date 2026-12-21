import { localized } from './analysis'
import { useState } from 'react'
import { Brand, Dialog, Icon, LangButton, Method, useLang } from './ui'
import { analyze, demo } from './engine'
import { Charts } from './charts'
import { departments } from './catalog'

export const navigation = [
  ['Overview|نظرة عامة', 'LayoutDashboard'],
  ['Departments|الإدارات', 'Network'],
  ['Findings|النتائج', 'ScanLine'],
  ['Roadmap|خطة التحسين', 'Route'],
  ['Evidence|المستندات', 'FolderOpen'],
  ['Assessment|التقييم', 'ClipboardCheck'],
  ['Executive report|التقرير التنفيذي', 'FileText'],
  ['Ask Mizan|اسأل ميزان', 'Sparkles'],
  ['Impact simulator|محاكاة أثر التحسين', 'SlidersHorizontal'],
  ['CEO briefing|موجز الرئيس التنفيذي', 'ChartSpline'],
  ['Team reviews|مشاركة التقييم', 'Users'],
]
export const featureNotes = [
  'See maturity, check evidence coverage and find the first issue to investigate.|راجع مستوى النضج المؤسسي ونسبة التقييمات التي تؤيدها السجلات، وحدّد الأولويات.',
  'Open a department to inspect its risk, review practices and edit scores.|اختر إدارة لمراجعة ممارساتها ومخاطرها وتعديل التقييم.',
  'Compare strengths and gaps, explore the risk map and review the SWOT analysis.|قارن نقاط القوة والفجوات واستكشف مصفوفة المخاطر وتحليل نقاط القوة والضعف والفرص والتهديدات.',
  'Track assigned actions in three 30-day phases. Mark a task when completed.|تابع المسؤوليات عبر ثلاث مراحل شهرية وحدّد المهام المنجزة.',
  'Upload records, trace numbers to source rows or exclude a file to see the effect.|ارفع السجلات وراجع مصادر الأرقام أو استبعد ملفًا لترى أثره.',
  'Open a department and change a rating to recalculate the result.|اختر إدارة، ثم غيّر تقييم إحدى ممارساتها لترى أثره في النتيجة.',
  'Download a report for management or use the print dialog to save a PDF.|نزّل تقرير الإدارة أو اختر الحفظ بصيغة PDF من نافذة الطباعة.',
  'Choose a question about a risk, finding or proposed action.|اختر سؤالًا لفهم المخاطر والنتائج والإجراءات المقترحة.',
  'Try a minimum rating, compare a sector reference and estimate the cost of outstanding reviews.|حدّد المستوى المستهدف، وقارن النتيجة بجهة مماثلة في القطاع، وقدّر تكلفة استكمال التقييمات.',
  'See the decision for this month. Save a baseline to measure later changes.|راجع أولويات الشهر، واحفظ النتائج الحالية لمقارنتها بالتقييم القادم.',
  'Assign a department lead, download a form and review the returned answers.|عيّن مسؤول الإدارة ونزّل نموذج التقييم وراجع الإجابات الواردة.',
]
export function Nav({ page, go }: { page: number; go: (i: number) => void }) {
  const { t } = useLang()
  return (
    <nav className="sideNav">
      {navigation.map(([label, icon], i) => (
        <button key={i} aria-current={page === i ? 'page' : undefined} onClick={() => go(i)}>
          <Icon name={icon} />
          {t(label)}
        </button>
      ))}
    </nav>
  )
}
function Landscape() {
  return (
    <svg viewBox="0 0 1440 710" preserveAspectRatio="none" aria-hidden="true" className="landscape">
      <defs>
        <linearGradient id="left" x1="0" x2="1">
          <stop stopColor="#32baa5" />
          <stop offset="1" stopColor="#50cebe" stopOpacity=".025" />
        </linearGradient>
        <linearGradient id="right" x1="1" x2="0">
          <stop stopColor="#19ac9a" />
          <stop offset="1" stopColor="#59c5b1" stopOpacity=".03" />
        </linearGradient>
      </defs>
      {Array.from({ length: 56 }, (_, i) => (
        <g key={i} fill="none" strokeWidth=".85">
          <path
            stroke="url(#left)"
            opacity={0.46 - i * 0.004}
            d={`M-60 ${226 + i * 7} C110 ${295 - i * 2.1} 140 ${520 + i * 4.1} 350 ${477 + i * 2.5} S570 ${384 - i * 1.2} 725 ${551 + i * 1.4}`}
          />
          <path
            stroke="url(#right)"
            opacity={0.46 - i * 0.004}
            d={`M1500 ${148 + i * 7} C1310 ${247 + i * 1.8} 1356 ${469 + i * 3.1} 1100 ${431 + i * 2.7} S920 ${560 - i * 1.8} 675 ${552 + i * 1.7}`}
          />
        </g>
      ))}
    </svg>
  )
}
export type OpenDemo = (page?: number, department?: number) => void

export function Home({
  start,
  tour,
  explore,
  resume,
  hasDraft,
}: {
  tour: () => void
  start: () => void
  explore: OpenDemo
  resume: () => void
  hasDraft: boolean
}) {
  const { t } = useLang()
  const { ar } = useLang()
  const example = localized(demo(true), ar),
    results = analyze(example)
  const [modal, setModal] = useState('')
  const [menu, setMenu] = useState(false)
  const links = (
    <>
      <a href="#platform" onClick={() => setMenu(false)}>
        {t('Platform|المنصة')}
      </a>
      <a href="#how" onClick={() => setMenu(false)}>
        {t('How it works|آلية العمل')}
      </a>
      <button
        onClick={() => {
          setMenu(false)
          setModal('method')
        }}
      >
        {t('Methodology|المنهجية')}
      </button>
    </>
  )
  const begin = t('Start assessment|ابدأ التقييم')
  return (
    <main className="landing" tabIndex={-1}>
      <header className="siteHeader">
        <Brand />
        <nav>{links}</nav>
        <div className="inline">
          <LangButton />
          <button className="btn navy" onClick={hasDraft ? resume : start}>
            {hasDraft ? t('Resume assessment|متابعة التقييم') : begin}
            <Icon className="dir" name="ArrowUpRight" size={16} />
          </button>
          <button
            className="menuBtn iconBtn"
            aria-expanded={menu}
            aria-label={t('Menu|القائمة')}
            onClick={() => setMenu(!menu)}
          >
            <Icon name={menu ? 'X' : 'Menu'} />
          </button>
        </div>
        {menu && (
          <div className="mobileMenu">
            {links}
            {hasDraft && <button onClick={resume}>{t('Resume assessment|متابعة التقييم')}</button>}
          </div>
        )}
      </header>
      <div className="hero">
        <Landscape />
        <div className="heroCopy">
          <div className="kicker">
            <Icon name="Sparkles" size={15} />
            {t('AI-powered organizational assessment|تقييم مؤسسي بالذكاء الاصطناعي')}
          </div>
          <h1>
            {t('Understand your business.|قيّم أداء منشأتك.')}
            <br />
            <em>{t('Improve your future.|حدّد أولويات التحسين.')}</em>
          </h1>
          <p>
            {t(
              'Assess maturity across 12 departments, uncover hidden risks, and turn your findings into a clear 90-day action plan.|قارن أداء 12 إدارة، وتحقّق من النتائج بمراجعة سجلات المنشأة، ثم ضع خطة عمل لمدة 90 يومًا.',
            )}
          </p>
          <div className="ctas">
            <button className="btn primary" onClick={start}>
              {t('Start Assessment|ابدأ التقييم')} <Icon name="ArrowRight" className="dir" />
            </button>
            <button className="btn" onClick={tour}>
              <Icon name="CirclePlay" size={20} />
              {t('Take 3-Min Guided Tour|جولة إرشادية في 3 دقائق')}
            </button>
          </div>
          <div className="tourStart">
            <button className="link" onClick={() => explore()}>
              {t('Explore Live Demo|استكشف العرض التفاعلي')}
            </button>
          </div>
        </div>
        <div className="previewFrame" id="platform">
          <div className="preview">
            <aside className="sidebar">
              <Brand />
              <Nav page={0} go={(i) => explore(i)} />
            </aside>
            <div className="previewMain">
              <div className="between previewTitle">
                <div>
                  <h2>{t('Executive dashboard|لوحة المؤشرات التنفيذية')}</h2>
                  <div className="inline muted">
                    <Icon name="Building2" size={15} />
                    <bdi>{example.profile.name}</bdi>
                    <span className="badge green">{t('Fictional demo|مثال افتراضي')}</span>
                  </div>
                </div>
                <button className="btn compact" onClick={() => explore(6)}>
                  <Icon name="Download" size={16} />
                  {t('Export report|تصدير التقرير')}
                </button>
              </div>
              <Charts
                s={results}
                method={() => setModal('method')}
                select={(d) => explore(0, d)}
                all={() => explore(1)}
              />
              <div className="previewNote">
                <Icon name="Sparkles" />
                <b>{t('Mizan insight|تحليل ميزان')}</b>{' '}
                {t(
                  '144 of 240 employees have signed reviews. Another 96 are outstanding.|أُنجزت تقييمات 144 من أصل 240 موظفًا. ما زال 96 موظفًا بانتظار التقييم.',
                )}
                <button className="link" onClick={() => explore(0, 1)}>
                  {t('View evidence|عرض الدليل')}
                  <Icon name="ArrowRight" size={15} className="dir" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section className="how" id="how">
        <div className="overline">{t('How it works|آلية العمل')}</div>
        <h2>{t('From first question to first action|من أول سؤال إلى أول إجراء')}</h2>
        <div>
          {[
            [
              'ClipboardList',
              'Assess your organization|قيّم مؤسستك',
              'Choose your departments and rate everyday practices on a five-point scale.|اختر الإدارات وقيّم الممارسات اليومية على مقياس من خمس درجات.',
            ],
            [
              'FileSearch',
              'Check the evidence|راجع المستندات',
              'Compare management answers with operating records and investigate discrepancies.|قارن إجابات الإدارة بسجلات التشغيل وراجع أوجه التعارض.',
            ],
            [
              'Route',
              'Agree on a plan|اتفق على خطة',
              'See the owner, effort and expected impact of each priority for the next 90 days.|حدّد المسؤول والجهد والأثر المتوقع لكل أولوية خلال 90 يومًا.',
            ],
          ].map(([icon, title, body], i) => (
            <article key={i}>
              <Icon name={icon} size={27} />
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </article>
          ))}
        </div>
        <div className="ctas">
          <button className="btn primary" onClick={start}>
            {begin}
            <Icon name="ArrowRight" className="dir" />
          </button>
          <button className="link" onClick={() => setModal('scope')}>
            {t('See all 12 departments|عرض الإدارات الـ12')}
          </button>
        </div>
      </section>
      <footer className="between">
        <Brand />
        <span>
          {t(
            'Fictional sample records. Each analysis identifies its source.|البيانات تجريبية، ويظهر مصدر التحليل مع النتائج.',
          )}
        </span>
      </footer>
      {modal && (
        <Dialog
          title={
            modal === 'scope' ? t('Departments|الإدارات') : t('Scoring methodology|منهجية التقييم')
          }
          close={() => setModal('')}
        >
          {modal === 'scope' ? (
            departments.map((d, i) => (
              <button className="rowButton" key={i} onClick={() => explore(0, i)}>
                <Icon name={d.icon} />
                {t(d.name)}
                <Icon name="ChevronRight" className="dir" />
              </button>
            ))
          ) : (
            <Method />
          )}
        </Dialog>
      )}
    </main>
  )
}
