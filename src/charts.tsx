import { Inline } from './bidi'
import { useState } from 'react'
import { type Results, type Row, val, band } from './engine'
import { levels } from './catalog'
import { Icon, useLang } from './ui'

type Select = (d: number) => void
export function Gauge({ s, method }: { s: Results; method: () => void }) {
  const { t } = useLang()
  const n = s.score ?? 0
  return (
    <section className="card gauge">
      <div className="between">
        <h3>{t('Organizational health|درجة النضج المؤسسي')}</h3>
        <button className="info" aria-label={t('Explain scoring|شرح التقييم')} onClick={method}>
          <Icon name="Info" size={16} />
        </button>
      </div>
      <div className="meter">
        <svg aria-hidden="true" viewBox="0 0 200 162">
          <defs>
            <linearGradient id="meter" x1="0" y1="1" x2="1" y2="0">
              <stop stopColor="var(--deep)" />
              <stop offset="1" stopColor="var(--bright)" />
            </linearGradient>
          </defs>
          <g fill="none" strokeWidth="14" strokeLinecap="round">
            <path d="M30.7 144 A80 80 0 1 1 169.3 144" stroke="var(--track)" />
            <path
              d="M30.7 144 A80 80 0 1 1 169.3 144"
              stroke="url(#meter)"
              pathLength="100"
              strokeDasharray={n + ' 101'}
              opacity={n > 0 ? 1 : 0}
            />
          </g>
          {Array.from({ length: 25 }, (_, i) => (
            <path
              key={i}
              d="M100 43v5"
              stroke="var(--soft)"
              strokeWidth="1.5"
              transform={'rotate(' + (i * 10 - 120) + ' 100 104)'}
            />
          ))}
        </svg>
        <div>
          <strong>{val(s.score)}</strong>
          <small>{t('out of 100|من 100')}</small>
        </div>
      </div>
      <div className="center">
        <div className="stdTag">
          <Inline>{t('CMMI-aligned 1–5|متوافق مع CMMI (1–5)')}</Inline>
        </div>
        {s.confidence === 0 && (
          <div className="unverified">{t('Self-reported · Unverified|تقييم ذاتي · غير موثق')}</div>
        )}
        <span className="badge green">
          {s.score !== null ? t('Level |المستوى ') + band(s.score) + ' · ' : ''}
          {t(levels[band(s.score)])}
        </span>
      </div>
    </section>
  )
}
export function Bars({ s, select, all }: { s: Results; select: Select; all: () => void }) {
  const { t } = useLang()
  const [sort, setSort] = useState(false)
  const rows = [...s.rows].sort((a, b) =>
    sort ? (a.score ?? 101) - (b.score ?? 101) : (b.score ?? -1) - (a.score ?? -1),
  )
  const show = sort
    ? rows.slice(0, 6)
    : rows.length > 6
      ? [...rows.slice(0, 3), ...rows.slice(-3)]
      : rows
  return (
    <section className="card performance">
      <div className="between">
        <h3>{t('Department scores|درجات الإدارات')}</h3>
        <button
          className="info"
          onClick={() => setSort(!sort)}
          title={t('Show lowest scores first|عرض الأدنى أولاً')}
          aria-pressed={sort}
          aria-label={t('Show lowest scores first|عرض الأدنى أولاً')}
        >
          <Icon name="ListFilter" size={17} />
        </button>
      </div>
      <div className="barlist">
        {show.map((r) => (
          <button
            aria-label={t(r.name) + ' · ' + val(r.score)}
            key={r.d}
            onClick={() => select(r.d)}
          >
            <span>{t(r.short) === 'Customer experience' ? 'CX' : t(r.short)}</span>
            <Bar r={r} />
            <strong>{val(r.score)}</strong>
          </button>
        ))}
      </div>
      <button className="link small" onClick={all}>
        {t('View all departments|كل الإدارات')}
        <Icon name="ArrowRight" className="dir" size={14} />
      </button>
    </section>
  )
}
export function Bar({ r }: { r: Row }) {
  return (
    <span className="track">
      <span
        style={{
          width: (r.score ?? 0) + '%',
          background:
            (r.score ?? 0) >= 70
              ? 'var(--positive)'
              : (r.score ?? 0) >= 55
                ? 'var(--cool)'
                : (r.score ?? 0) >= 40
                  ? 'var(--amber)'
                  : 'var(--coral)',
        }}
      />
    </span>
  )
}
export function Radar({ s, select }: { s: Results; select: Select }) {
  const { t } = useLang()
  const [active, setActive] = useState<Row | null>(null)
  const list = s.rows.filter((r) => r.score !== null)
  const zero = list.filter((r) => r.score === 0)
  const n = list.length
  const at = (i: number, r: number) => [
    155 + Math.sin((2 * Math.PI * i) / n) * r,
    113 - Math.cos((2 * Math.PI * i) / n) * r,
  ]
  const vertices = (radius: number) =>
    list.map((r, i) => at(i, radius < 0 ? (85 * r.score!) / 100 : radius).join(',')).join(' ')
  return (
    <section className="card radar">
      <div className="between">
        <h3>{t('Maturity profile|مقارنة نضج الإدارات')}</h3>
        <Icon name="Radar" size={17} />
      </div>
      {n < 3 ? (
        <p className="muted empty">
          {t(
            'Rate at least three departments to compare their profiles.|قيّم ثلاث إدارات على الأقل لعرض المقارنة.',
          )}
        </p>
      ) : (
        <>
          <svg
            viewBox="0 0 310 226"
            className="radarChart"
            direction="ltr"
            aria-label={t('Department maturity|نضج الإدارات')}
          >
            {[85, 68, 51, 34, 17].map((v) => (
              <polygon key={v} points={vertices(v)} stroke="var(--line)" fill="none" />
            ))}
            {list.map((r, i) => (
              <line
                key={i}
                x1="155"
                y1="113"
                x2={at(i, 85)[0]}
                y2={at(i, 85)[1]}
                stroke="var(--line)"
              />
            ))}
            <polygon
              points={vertices(-1)}
              stroke="var(--positive)"
              strokeWidth="2.3"
              fill="var(--bright)"
              fillOpacity=".25"
              strokeLinejoin="round"
            />
            {list.map((r, i) => {
              const [x, y] = at(i, (85 * r.score!) / 100),
                [lx, ly] = at(i, 97)
              const name =
                t(r.short) === 'Customer experience'
                  ? 'CX'
                  : t(r.short) === 'Technology'
                    ? 'IT'
                    : t(r.short)
              return (
                <g key={r.d}>
                  {(r.score !== 0 || zero.length === 1) && (
                    <g
                      className="radarPoint"
                      onClick={() => select(r.d)}
                      onMouseEnter={() => setActive(r)}
                      onMouseLeave={() => setActive(null)}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={active?.d === r.d ? 5 : 3.7}
                        fill="var(--positive)"
                        stroke="white"
                        strokeWidth="1.5"
                      />
                      <circle cx={x} cy={y} r="11" fill="transparent" />
                    </g>
                  )}
                  <text
                    className="radarNode"
                    tabIndex={0}
                    role="button"
                    aria-label={t(r.name) + ' ' + val(r.score)}
                    onClick={() => select(r.d)}
                    onKeyDown={(e) => {
                      if (['Enter', ' '].includes(e.key)) {
                        e.preventDefault()
                        select(r.d)
                      }
                    }}
                    onMouseEnter={() => setActive(r)}
                    onFocus={() => setActive(r)}
                    onMouseLeave={() => setActive(null)}
                    onBlur={() => setActive(null)}
                    x={lx}
                    y={ly + 4}
                    textAnchor={Math.abs(lx - 155) < 10 ? 'middle' : lx > 155 ? 'start' : 'end'}
                    fontSize={name.length > 8 ? 11 : 12.5}
                    fill="currentColor"
                  >
                    {name}
                  </text>
                </g>
              )
            })}
            {zero.length > 1 && (
              <circle cx={155} cy={113} r={4} fill="var(--positive)">
                <title>{zero.map((r) => t(r.short)).join(t(', |، '))} · 0/100</title>
              </circle>
            )}
          </svg>
          <div className="legend" aria-live="polite">
            <i />
            {active
              ? t(active.short) + ' · ' + val(active.score) + '/100'
              : zero.length > 1
                ? zero.length + t(' at zero · select an axis label| بدرجة صفر · اختر اسم الإدارة')
                : t('Department maturity|نضج الإدارات')}
          </div>
        </>
      )}
    </section>
  )
}
export function Charts({
  s,
  select,
  method,
  all,
}: {
  s: Results
  select: Select
  method: () => void
  all: () => void
}) {
  return (
    <div className="charts">
      <Gauge s={s} method={method} />
      <Bars s={s} select={select} all={all} />
      <Radar s={s} select={select} />
    </div>
  )
}
