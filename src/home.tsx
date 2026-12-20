import { useState } from 'react'
import { Brand, Dialog, Icon, LangButton, Method, useLang } from './ui'
import { analyze, demo } from './engine'
import { Charts } from './charts'
import { departments } from './catalog'

export const navigation = [
  ['Overview|نظرة عامة', 'LayoutDashboard'],
  ['Departments|الأقسام', 'Network'],
  ['Findings|النتائج', 'ScanLine'],
  ['Roadmap|خطة التحسين', 'Route'],
  ['Evidence|الأدلة', 'FolderOpen'],
  ['Assessment|التقييم', 'ClipboardCheck'],
  ['Executive report|التقرير التنفيذي', 'FileText'],
  ['Ask Mizan|اسأل ميزان', 'Sparkles'],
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
  explore,
  resume,
  hasDraft,
}: {
  start: () => void
  explore: OpenDemo
  resume: () => void
  hasDraft: boolean
}) {
  const { t } = useLang()
  const { ar } = useLang()
  const example = demo(ar),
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
            {t('Understand your business.|افهم مؤسستك.')}
            <br />
            <em>{t('Improve your future.|طوّر مستقبلك.')}</em>
          </h1>
          <p>
            {t(
              'Assess maturity across 12 departments, uncover hidden risks, and turn your findings into a clear 90-day action plan.|قيّم النضج عبر ١٢ قسمًا، واكتشف المخاطر الخفية، وحوّل النتائج إلى خطة عمل واضحة لمدة ٩٠ يومًا.',
            )}
          </p>
          <div className="ctas">
            <button className="btn primary" onClick={() => explore()}>
              <Icon name="CirclePlay" size={20} />
              {t('Explore Live Demo|استكشف العرض التفاعلي')}
            </button>
            <button className="btn" onClick={start}>
              {begin}
              <Icon className="dir" name="ArrowRight" />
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
                  <h2>{t('Executive dashboard|لوحة القيادة التنفيذية')}</h2>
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
                  'Only 43% of employees have a signed annual review.|أُنجزت تقييمات ١٤٤ من أصل ٢٤٠ موظفًا. ما زال ٩٦ موظفًا بانتظار التقييم.',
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
              'Choose your departments and rate everyday practices on a five-point scale.|اختر الأقسام وقيّم الممارسات اليومية على مقياس من خمس درجات.',
            ],
            [
              'FileSearch',
              'Check the evidence|راجع الأدلة',
              'Compare management answers with operating records and investigate discrepancies.|قارن إجابات الإدارة بسجلات التشغيل وراجع أوجه التعارض.',
            ],
            [
              'Route',
              'Agree on a plan|اتفق على خطة',
              'See the owner, effort and expected impact of each priority for the next 90 days.|حدّد المسؤول والجهد والأثر المتوقع لكل أولوية خلال ٩٠ يومًا.',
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
            {t('See all 12 departments|عرض الأقسام الاثني عشر')}
          </button>
        </div>
      </section>
      <footer className="between">
        <Brand />
        <span>
          {t(
            'Demo data is fictional. Offline guidance is simulated.|بيانات العرض خيالية والإرشادات دون اتصال محاكاة.',
          )}
        </span>
      </footer>
      {modal && (
        <Dialog
          title={modal === 'scope' ? t('Departments|الأقسام') : t('Scoring methodology|منهجية التقييم')}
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
