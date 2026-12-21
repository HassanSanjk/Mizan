import { Inline, Ltr, FileLine } from './bidi'
import { useState } from 'react'
import { Icon, useLang } from './ui'
import {
  type Assessment,
  type Row,
  type Results,
  band,
  val,
  finding,
  recommendation,
  milestone,
  taskKey,
  phases,
} from './engine'
import { anchors, levels, severity, effort } from './catalog'
import { Scale, Clause } from './standards'
import { Bar } from './charts'
export type Data = {
  a: Assessment
  s: Results
  update: (a: Assessment) => void
  select: (d: number) => void
}
export function Risk({ r }: { r: Row }) {
  const { t } = useLang()
  return (
    <span className={'badge ' + (r.risk ? ['green', '', 'gold', 'red'][r.severity] : '')}>
      {r.risk ? t(severity[r.severity]) + ' · ' + r.risk + '/25' : t(levels[0])}
    </span>
  )
}
export function Detail({
  a,
  r,
  update,
  plan,
}: {
  a: Assessment
  r: Row
  update: Data['update']
  plan: () => void
}) {
  const { t } = useLang()
  const w = r.weakest
  const [changed, setChanged] = useState(false)
  return (
    <>
      <div className="inline wrap detailMetrics">
        <bdi dir="ltr" className="bigNum">
          {val(r.score)}/100
        </bdi>
        <Scale score={r.score} />
        <Risk r={r} />
      </div>
      <p className="small muted">
        {t('Rated practices|الممارسات المقيمة')}{' '}
        <Ltr>
          {r.rated.length}/{r.items.length}
        </Ltr>{' '}
        · {t('Supported by evidence|مدعومة بالأدلة')} {r.backed}/{r.rated.length} ·{' '}
        {t('Exposure × impact|التعرض × الأثر')} {r.exposure} × {r.impact}
      </p>
      {w && (
        <div className="prose">
          <div className={'notice ' + (r.conflict ? 'warning' : '')}>
            <strong>
              {r.conflict
                ? t('Evidence discrepancy|تعارض في الأدلة')
                : w.rating <= 3
                  ? t('Priority gap|فجوة ذات أولوية')
                  : t('Practice to maintain|ممارسة للحفاظ عليها')}
            </strong>
            <p>{finding(r, t)}</p>
            {r.conflict && (
              <>
                <div className="comparison">
                  <div>
                    {t('Management rating|تقييم الإدارة')}
                    <bdi>
                      <Ltr>{w.rating}/5</Ltr>
                    </bdi>
                    {t(levels[w.rating])}
                  </div>
                  <div>
                    {t('Reported result|النتيجة المسجلة')}
                    <bdi>{w.evidence.find((e) => e.conflict)?.value}%</bdi>
                    {t(w.evidence.find((e) => e.conflict)!.label)}
                  </div>
                </div>
                <b>{t(w.question)}</b>
                <p>
                  {t(
                    'A strong rating may overstate actual coverage. Check the time period and eligible population with the owner before relying on this claim.|قد يبالغ التقييم المرتفع في التغطية الفعلية. راجع الفترة والفئة المستحقة مع المسؤول قبل اعتماد الإجابة.',
                  )}
                </p>
                {w.evidence
                  .filter((e) => e.conflict)
                  .map((e, i) => (
                    <small key={i}>
                      <FileLine file={e.file} /> · {t('Row |الصف ')}
                      {e.line} · {e.excerpt}
                    </small>
                  ))}
              </>
            )}
          </div>
          {w.rating <= 3 || r.conflict ? (
            <>
              <h3>{t('Possible cause|سبب محتمل')}</h3>
              <p>{t(r.cause)}</p>
              <h3>{t('Recommended action|الإجراء المقترح')}</h3>
              <p>{recommendation(r, t)}</p>
              <div className="small muted">
                {a.owners?.[r.d] || t(r.owner)} · {t('Effort|الجهد')} {t(effort[r.effort])} ·{' '}
                {t('Priority|الأولوية')} <Ltr>{r.priority}/100</Ltr>
              </div>
              <p>
                {t('Expected impact|الأثر المتوقع')} · {t(r.outcome)}
              </p>
              <button className="link" onClick={plan}>
                {t('Open roadmap|فتح خطة التحسين')}
                <Icon name="ArrowRight" size={16} className="dir" />
              </button>
            </>
          ) : (
            <p>
              {t(
                'Repeat the review next quarter and check a fresh sample of records.|كرّر المراجعة الربع القادم وافحص عينة جديدة من السجلات.',
              )}
            </p>
          )}
        </div>
      )}
      <h3 className="sectionTitle">{t('Responses and sources|الإجابات والمصادر')}</h3>
      <p className="muted small">
        {t(
          'Edit a rating to recalculate immediately. Each rating contributes (rating − 1) × 25. Missing answers are excluded.|عدّل التقييم لإعادة الحساب فورًا. نقاط كل تقييم تساوي (التقييم − 1) × 25. تُستبعد الإجابات الناقصة.',
        )}
      </p>
      <div role="status" className="accent small">
        {changed ? t('Recalculated|أعيد الحساب') + ' · ' + val(r.score) + '/100' : ''}
      </div>
      {r.items.map((i) => (
        <div className="answer" key={i.id}>
          <Clause id={i.id} a={a} />
          <label>
            <span>{t(i.question)}</span>
            <select
              value={i.rating}
              onChange={(e) => {
                update({ ...a, answers: { ...a.answers, [i.id]: Number(e.target.value) } })
                setChanged(true)
              }}
            >
              {levels.map((l, n) => (
                <option value={n} key={l}>
                  {n ? n + ' · ' : ''}
                  {t(l)}
                </option>
              ))}
            </select>
          </label>
          <span className="small muted">
            {i.rating ? (i.rating - 1) * 25 + '/100 · ' : ''}
            {t(anchors[i.rating])}
          </span>
          {i.evidence.map((e, k) => (
            <div className="record" key={k}>
              <b>
                {t(e.label)} · <Ltr>{e.value}%</Ltr>
              </b>{' '}
              · {t('Threshold|الحد')}{' '}
              <bdi>
                {e.direction > 0 ? '≥' : '≤'}
                {e.target}%
              </bdi>{' '}
              ·{' '}
              {t(
                e.conflict
                  ? 'Discrepancy|تعارض'
                  : e.support
                    ? 'Supported|مدعوم'
                    : 'Unconfirmed|غير مؤكد',
              )}
              <div>
                <FileLine file={e.file} /> · {t('Row |الصف ')}
                {e.line}
              </div>
              <code dir="auto">{e.excerpt}</code>
            </div>
          ))}
        </div>
      ))}
    </>
  )
}
export function DepartmentList({ s, select }: Pick<Data, 's' | 'select'>) {
  const { t } = useLang()
  const [sorting, setSorting] = useState(0)
  const rows = [...s.rows]
  if (sorting === 1) rows.sort((a, b) => (a.score ?? 101) - (b.score ?? 101))
  if (sorting === 2) rows.sort((a, b) => b.priority - a.priority)
  return (
    <section className="card">
      <div className="between">
        <h2>{t('Department comparison|مقارنة الإدارات')}</h2>
        <select
          className="sort"
          aria-label={t('Sort by|الترتيب')}
          value={sorting}
          onChange={(e) => setSorting(Number(e.target.value))}
        >
          {[
            'Default order|الترتيب الأصلي',
            'Lowest score|أدنى درجة',
            'Highest priority|أعلى أولوية',
          ].map((k, i) => (
            <option value={i} key={i}>
              {t(k)}
            </option>
          ))}
        </select>
      </div>
      {rows.map((r) => (
        <button key={r.d} className="deptRow" onClick={() => select(r.d)}>
          <span className="tile">
            <Icon name={r.icon} />
          </span>
          <span>
            <b>{t(r.name)}</b>
            <small>
              <Ltr>
                {r.rated.length}/{r.items.length}
              </Ltr>{' '}
              {t('rated|مقيّم')} · <Scale score={r.score} />
            </small>
          </span>
          <Bar r={r} />
          <b>{val(r.score)}</b>
          <Risk r={r} />
          <Icon name="ChevronRight" className="dir" size={16} />
        </button>
      ))}
    </section>
  )
}
export function Lists({ s, select }: Pick<Data, 's' | 'select'>) {
  const { t } = useLang()
  return (
    <div className="pair">
      <section className="card">
        <h2>{t('Priority findings|أهم النتائج')}</h2>
        {s.gaps.slice(0, 5).map((r) => (
          <button className="finding" key={r.d} onClick={() => select(r.d)}>
            <span className="between">
              <b>{t(r.short)}</b>
              <Risk r={r} />
            </span>
            <span>{finding(r, t)}</span>
          </button>
        ))}
        {!s.gaps.length && (
          <p>
            {t(
              'No rated practices need intervention under these rules.|لا توجد ممارسات مقيمة تتطلب التدخل وفق هذه القواعد.',
            )}
          </p>
        )}
      </section>
      <section className="card">
        <h2>{t('Business strengths|نقاط القوة')}</h2>
        {s.strengths.slice(0, 5).map(({ r, item }) => (
          <button key={item.id} className="finding" onClick={() => select(r.d)}>
            <span className="between">
              <b>{t(r.short)}</b>
              <span className="badge green">
                <Ltr>{item.rating}/5</Ltr> · {t(levels[item.rating])}
              </span>
            </span>
            <span>{t(item.question)}</span>
          </button>
        ))}
        {!s.strengths.length && (
          <p>
            {t(
              'Practices rated 4 or 5 without a discrepancy appear here.|تظهر هنا الممارسات ذات التقييم 4 أو 5 دون تعارض.',
            )}
          </p>
        )}
      </section>
    </div>
  )
}
export function Heatmap({ s, select }: Pick<Data, 's' | 'select'>) {
  const { t } = useLang()
  const [cell, setCell] = useState<number[]>([])
  const selected = s.ranked.filter(
    (r) => cell.length === 0 || (r.impact === cell[0] && r.exposure === cell[1]),
  )
  return (
    <section className="card">
      <h2>{t('Risk heatmap|مصفوفة المخاطر')}</h2>
      <p className="small muted">
        {t(
          'Department count by impact and exposure. Select a count to inspect its departments.|عدد الإدارات حسب الأثر والتعرض. اختر رقمًا لمراجعة الإدارات.',
        )}
      </p>
      <div className="matrix" dir="ltr">
        <span>{t('Impact|الأثر')} ↑</span>
        {[5, 4, 3, 2, 1].map((i) => (
          <div key={i}>
            <b>{i}</b>
            {[1, 2, 3, 4, 5].map((k) => {
              const count = s.ranked.filter((r) => r.impact === i && r.exposure === k).length
              const risk = i * k
              return (
                <button
                  key={k}
                  className={
                    risk >= 20 ? 'red' : risk >= 12 ? 'gold' : risk >= 6 ? 'light' : 'green'
                  }
                  disabled={!count}
                  aria-label={
                    t('Impact |الأثر ') + i + t(', exposure |، التعرض ') + k + ' · ' + count
                  }
                  aria-pressed={cell[0] === i && cell[1] === k}
                  onClick={() => setCell(cell[0] === i && cell[1] === k ? [] : [i, k])}
                >
                  {count || '·'}
                </button>
              )
            })}
          </div>
        ))}
        <div>
          <b />
          {[1, 2, 3, 4, 5].map((i) => (
            <b key={i}>{i}</b>
          ))}
        </div>
        <span>{t('Exposure|التعرض')} →</span>
      </div>
      <div className="suggestions">
        {selected.map((r) => (
          <button className="link small" key={r.d} onClick={() => select(r.d)}>
            {t(r.short)} · {r.risk}
          </button>
        ))}
      </div>
    </section>
  )
}
export function Swot({ s }: Pick<Data, 's'>) {
  const { t } = useLang()
  const empty = t('Insufficient evidence|أدلة غير كافية')
  const top = s.strengths[0],
    gap = s.gaps[0]
  const items = [
    ['Strengths|القوة', top ? t(top.item.question) + ' · ' + top.item.rating + '/5' : empty],
    ['Weaknesses|الضعف', gap ? finding(gap, t) : empty],
    ['Opportunities|الفرص', gap ? recommendation(gap, t) : empty],
    [
      'Threats to investigate|تهديدات تستحق البحث',
      gap
        ? t(
            'Could a sudden increase in demand expose gaps in this practice? |هل قد تكشف زيادة الطلب المفاجئة ثغرات في هذه الممارسة؟ ',
          ) + t(gap.weakest.question)
        : empty,
    ],
  ]
  return (
    <section className="card swot">
      <h2>{t('SWOT analysis|تحليل نقاط القوة والضعف والفرص والتهديدات')}</h2>
      {items.map(([title, copy], i) => (
        <div key={i}>
          <h3>{t(title)}</h3>
          <p>{copy}</p>
        </div>
      ))}
    </section>
  )
}
export function Roadmap({ a, s, update, select }: Data) {
  const { t } = useLang()
  const [phase, setPhase] = useState(0)
  const rows = s.gaps
  const count = rows
    .flatMap((r) => phases.map((_, i) => a.done[taskKey(r, i)]))
    .filter(Boolean).length
  if (!rows.length)
    return (
      <section className="card">
        {t(
          'No gaps to plan for yet. Review your ratings and any missing evidence.|لا توجد فجوات حاليًا. راجع التقييمات والأدلة الناقصة.',
        )}
      </section>
    )
  return (
    <section className="card roadmap">
      <div className="between">
        <h2>{t('90-day improvement roadmap|خطة التحسين خلال 90 يومًا')}</h2>
        <b className="accent small">
          {count} / {rows.length * 3} {t('completed|مكتمل')}
        </b>
      </div>
      {
        <>
          <p>
            {t(
              'Ranked by risk and effort. Confirm the proposed owner and check off each milestone as you finish it.|مرتبة حسب المخاطر والجهد. أكّد المسؤول المقترح وحدد كل مرحلة عند إكمالها.',
            )}
          </p>
          <div className="segmented">
            {phases.map((l, i) => (
              <button key={i} onClick={() => setPhase(i)} aria-pressed={phase === i}>
                {t(l)}
              </button>
            ))}
          </div>
        </>
      }
      {phases.map(
        (p, k) =>
          phase === k && (
            <div key={k}>
              {rows.map((r) => (
                <article key={r.d} className="task">
                  <label>
                    {
                      <input
                        type="checkbox"
                        checked={!!a.done[taskKey(r, k)]}
                        onChange={(e) =>
                          update({ ...a, done: { ...a.done, [taskKey(r, k)]: e.target.checked } })
                        }
                      />
                    }
                    <span>
                      <b>
                        {t(r.short)} · {a.owners?.[r.d] || t(r.owner)}
                      </b>
                      <span>
                        <Inline>{milestone(r, k, t)}</Inline>
                      </span>
                      <Clause id={r.weakest.id} a={a} />
                    </span>
                  </label>
                  {
                    <div className="between small">
                      <span>
                        {t('Effort|الجهد')} · {t(effort[r.effort])}　{t('Priority|الأولوية')} ·{' '}
                        <Ltr>{r.priority}/100</Ltr>
                      </span>
                      <button className="link" onClick={() => select(r.d)}>
                        {t('Why this action?|لماذا هذا الإجراء؟')}
                      </button>
                    </div>
                  }
                </article>
              ))}
            </div>
          ),
      )}
    </section>
  )
}
