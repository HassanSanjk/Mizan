import { Ltr } from './bidi'
import { useState } from 'react'
import {
  analyze,
  demo,
  val,
  taskKey,
  phases,
  milestone,
  finding,
  type Row,
  type Assessment,
} from './engine'
import { Icon, useLang, saveFile } from './ui'
import { type Data, Heatmap, Risk } from './insights'
import { anchors, type Translate } from './catalog'

function numeric(input: string, limit: number, change: (s: string) => void) {
  if (input === '' || (Number.isInteger(+input) && +input >= 0 && +input <= limit)) change(input)
}
export function Cost({
  count,
  cost,
  setCost,
  currency,
  fixed = false,
}: {
  count: number
  cost: string
  setCost: (s: string) => void
  currency: string
  fixed?: boolean
}) {
  const { t } = useLang()
  const [volume, setVolume] = useState(String(count))
  const [unit, setUnit] = useState(currency)
  const unitLabel =
    unit === 'SAR' ? t('SAR|ريال سعودي') : unit === 'AED' ? t('AED|درهم إماراتي') : unit
  return (
    <div className="analysisBox">
      <h2>{t('Cost of completing reviews|تكلفة استكمال التقييمات')}</h2>
      <p className="small muted">
        {t(
          'Illustrative staff cost for one review cycle. Include preparation, the meeting and documentation.|تشمل تكلفة التقييم الواحد وقت التحضير، والاجتماع مع الموظف، وتوثيق النتيجة.',
        )}
      </p>
      <div className="inputPair">
        <label className="field">
          {t('Reviews remaining|التقييمات المتبقية')}
          <input
            type="number"
            readOnly={fixed}
            min="0"
            max="1000000"
            value={volume}
            onChange={(e) => numeric(e.target.value, 1000000, setVolume)}
          />
        </label>
        <label className="field">
          {t('Cost per review|تكلفة التقييم الواحد')} ({unitLabel})
          <input
            type="number"
            min="0"
            max="1000000"
            step="1"
            value={cost}
            onChange={(e) => numeric(e.target.value, 1000000, setCost)}
          />
        </label>
      </div>
      {!fixed && (
        <label className="field">
          {t('Currency|العملة')}
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            {['SAR', 'AED', 'USD', 'EUR', 'GBP', 'EGP', 'KWD', 'QAR'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      )}
      <div className="budget" role="status">
        <small>{t('Estimated budget|الميزانية التقديرية')}</small>
        <strong>
          {volume && cost ? (
            <>
              <bdi dir="ltr">
                {(+volume * +cost).toLocaleString('en-US', { numberingSystem: 'latn' })}
              </bdi>{' '}
              {unitLabel}
            </>
          ) : (
            '—'
          )}
        </strong>
        <bdi>
          {volume || '—'} × {cost || '—'}
        </bdi>
      </div>
    </div>
  )
}

function score(x: number | null) {
  return x === null ? '—' : x.toFixed(1)
}
function Bars({ values }: { values: [string, number | null][] }) {
  return (
    <div className="metricBars" aria-live="polite">
      {values.map(([name, x]) => (
        <div key={name}>
          <div className="between">
            <span>{name}</span>
            <bdi>{score(x)}</bdi>
          </div>
          <div>
            <i style={{ width: (x ?? 0) + '%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}
function Choose({ rows, r, onChange }: { rows: Row[]; r: Row; onChange: (n: number) => void }) {
  const { t } = useLang()
  return (
    <label className="field">
      {t('Department|الإدارة')}
      <select value={r.d} onChange={(e) => onChange(+e.target.value)}>
        {rows.map((v) => (
          <option key={v.d} value={v.d}>
            {t(v.name)}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Simulator({ a, s, select }: Data) {
  const { t } = useLang()
  const [d, pick] = useState((s.gaps[0] || s.rows[0]).d),
    [floor, setFloor] = useState(4),
    [cost, setCost] = useState('150'),
    [peer, setPeer] = useState(a.demo ? '70' : '')
  const r = s.rows.find((x) => x.d === d)!
  const answers = { ...a.answers }
  for (const i of r.rated) answers[i.id] = Math.max(floor, i.rating)
  const projected = analyze({ ...a, answers })
  const next = projected.rows.find((v) => v.d === d)!
  const recorded = s.rows
    .flatMap((x) => x.items)
    .flatMap((i) => i.evidence)
    .find((e) => e.metric === 0)
  const backlog = recorded
    ? Math.max(0, Math.round((Number(a.profile.employees) * (100 - recorded.value)) / 100))
    : 0
  return (
    <>
      <section className="card analysisBox">
        <div className="between">
          <h2>{t('Department outlook|أثر التحسين في أداء الإدارة')}</h2>
          <Risk r={r} />
        </div>
        <div className="inputPair">
          <Choose r={r} rows={s.rows} onChange={pick} />
          <label className="field">
            {t('Target minimum rating|الحد الأدنى المستهدف')}
            <select value={floor} onChange={(e) => setFloor(+e.target.value)}>
              {[1, 2, 3, 4, 5].map((i) => (
                <option key={i} value={i}>
                  {i}/5 · {t(anchors[i])}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p>
          {t(
            'Raise each rated practice below the minimum to that level. Unrated practices and your saved scores stay unchanged.|تفترض المحاكاة أن الممارسات الأقل من المستوى المستهدف قد بلغته. لا تتغيّر درجاتك المحفوظة، وتُستبعد الممارسات التي لم تُقيّم بعد.',
          )}
        </p>
        <div className="facts" aria-live="polite">
          <div>
            <small>{t('Practices affected|عدد الممارسات التي ستتحسن')}</small>
            <strong>{r.rated.filter((i) => i.rating < floor).length}</strong>
          </div>
          <div>
            <small>{t('Company now|درجة المنشأة الحالية')}</small>
            <strong>{score(s.score)}</strong>
          </div>
          <div>
            <small>{t('Projected company|درجة المنشأة المتوقعة')}</small>
            <strong>{score(projected.score)}</strong>
          </div>
        </div>
        <button className="link" onClick={() => select(d)}>
          {t('Inspect ratings and risk|راجع التقييمات والمخاطر')}{' '}
          <Icon name="ArrowRight" className="dir" />
        </button>
      </section>
      <div className="pair">
        <section className="card analysisBox">
          <h2>{t('Industry comparison|المقارنة المعيارية مع القطاع')}</h2>
          <p className="small muted">
            {t(a.profile.industry)} ·{' '}
            {t(
              'Enter a comparable department score from your own research. Any preset value is fictional.|أدخل نتيجة إدارة مماثلة في قطاعك. الرقم المعروض مثال افتراضي، ولا يمثّل متوسط القطاع.',
            )}
          </p>
          <label className="field">
            {t('Reference score out of 100|الدرجة المرجعية من 100')}
            <input
              type="number"
              min="0"
              max="100"
              value={peer}
              onChange={(e) => numeric(e.target.value, 100, setPeer)}
            />
          </label>
          <Bars
            values={[
              [t(r.name), r.score],
              [t('After improvements|بعد التحسين'), next.score],
              [t('Reference|المرجع'), peer ? +peer : null],
            ]}
          />
        </section>
        <section className="card">
          <Cost
            count={backlog}
            cost={cost}
            setCost={setCost}
            currency={a.demo && !a.saudi ? 'AED' : 'SAR'}
          />
          <p className="small muted">
            {t(
              'Adjust the count to match eligible staff. The initial estimate assumes everyone is eligible when a completion percentage is available.|عدّل العدد حسب المستحقين. يفترض التقدير الأولي أن جميع الموظفين مستحقون عند توفر نسبة الإنجاز.',
            )}
          </p>
        </section>
      </div>
    </>
  )
}
function scope(a: Assessment) {
  return JSON.stringify([a.profile.name, a.mode, a.scope])
}
function snapshot(a: Assessment) {
  const s = analyze(a)
  return {
    date: new Date().toISOString(),
    scores: Object.fromEntries(s.rows.map((r) => [r.d, r.score])),
    overall: s.score,
    scope: scope(a),
  }
}
export function Brief({ a, s, update, select, go }: Data & { go: (p: number) => void }) {
  const { t, ar } = useLang()
  const base = a.baseline?.scope === scope(a) ? a.baseline : undefined
  const before = base ?? (a.demo ? snapshot(demo(a.saudi)) : undefined)
  const first = s.gaps[0]
  const [confirm, setConfirm] = useState(false)
  const count = s.gaps
    .flatMap((r) => phases.map((_, k) => a.done[taskKey(r, k)]))
    .filter(Boolean).length
  return (
    <>
      <section className="card analysisBox">
        <div className="between">
          <h2>{t('Decision for the next 30 days|أولويات الشهر المقبل')}</h2>
          <span className="badge green">
            {t('Maturity|النضج')} <Ltr>{val(s.score)}/100</Ltr>
          </span>
        </div>
        {first ? (
          <>
            <strong>
              {t(first.name)} · {finding(first, t)}
            </strong>
            <p>
              {a.owners?.[first.d] || t(first.owner)} — {milestone(first, 0, t)}
            </p>
          </>
        ) : (
          <p>
            {t(
              'Review evidence coverage and unresolved questions.|راجع تغطية الأدلة والأسئلة المتبقية.',
            )}
          </p>
        )}
        <div className="facts">
          <div>
            <small>
              {t('Departments at high or critical risk|إدارات ذات مخاطر مرتفعة أو حرجة')}
            </small>
            <strong>{s.rows.filter((r) => r.risk >= 12).length}</strong>
          </div>
          <div>
            <small>{t('Ratings backed by records|تقييمات تؤيدها السجلات')}</small>
            <strong>
              {s.backed}/{s.rated}
            </strong>
          </div>
          <div>
            <small>{t('Actions completed|إجراءات مكتملة')}</small>
            <strong>
              {count}/{s.gaps.length * 3}
            </strong>
          </div>
        </div>
        <div className="inline wrap">
          {[3, 8, 7].map((i, k) => (
            <button key={i} className="btn compact" onClick={() => go(i)}>
              {t(['Review plan|راجع الخطة', 'Model impact|حاكِ الأثر', 'Ask Mizan|اسأل ميزان'][k])}
            </button>
          ))}
        </div>
      </section>
      <div className="pair">
        <section className="card analysisBox">
          <h2>{t('Before and after|مقارنة نتائج التقييم')}</h2>
          <p className="small muted">
            {base
              ? t('Saved baseline|خط الأساس المحفوظ') +
                ' · ' +
                new Date(base.date).toLocaleString(ar ? 'ar-SA' : 'en-US', {
                  numberingSystem: 'latn',
                  calendar: 'gregory',
                })
              : a.demo
                ? t(
                    'Compared with the original demo. Edit a department rating to see the difference.|نقارن النتائج الحالية بنتائج الشركة في بداية العرض. غيّر تقييم إحدى الممارسات لترى الفرق.',
                  )
                : t(
                    'Save a baseline before revising your ratings.|احفظ النتائج الحالية قبل تعديل التقييمات لتتمكن من المقارنة لاحقًا.',
                  )}
          </p>
          {before && (
            <>
              <Bars
                values={[
                  [t('Previous score|النتيجة السابقة'), before.overall],
                  [t('Current score|النتيجة الحالية'), s.score],
                ]}
              />
              {s.rows.map((r) => (
                <button key={r.d} className="between deltaRow" onClick={() => select(r.d)}>
                  <span>{t(r.short)}</span>
                  <bdi dir="ltr">
                    {val(before.scores[r.d])} → {val(r.score)}
                  </bdi>
                </button>
              ))}
            </>
          )}
          <button
            className="btn compact"
            onClick={() => {
              if (base && !confirm) {
                setConfirm(true)
                return
              }
              update({ ...a, baseline: snapshot(a) })
              setConfirm(false)
            }}
          >
            {t(
              confirm
                ? 'Confirm replacement|تأكيد الاستبدال'
                : base
                  ? 'Replace baseline|استبدل خط الأساس'
                  : 'Save baseline|حفظ النتائج للمقارنة',
            )}
          </button>
          {confirm && (
            <button className="link" onClick={() => setConfirm(false)}>
              {t('Cancel|إلغاء')}
            </button>
          )}
        </section>
        <Heatmap s={s} select={select} />
      </div>
    </>
  )
}

function packet(a: Assessment, r: Row, t: Translate, ar: boolean) {
  const esc = (s: string) =>
    s
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
  const fields = r.items
    .map(
      (i) =>
        '<label>' +
        esc(t(i.question)) +
        '<select required name="' +
        i.id +
        '"><option value="">' +
        t('Select a rating|اختر تقييمًا') +
        '</option>' +
        anchors
          .map((label, n) => '<option value="' + n + '">' + n + ' · ' + esc(t(label)) + '</option>')
          .join('') +
        '</select></label>',
    )
    .join('')
  const meta = JSON.stringify({
    company: a.profile.name,
    d: r.d,
    mode: a.mode,
    industry: a.profile.industry,
    questions: r.items.map((i) => i.question),
  }).replaceAll('<', '\\u003c')
  const html =
    '<!doctype html><html lang="' +
    (ar ? 'ar' : 'en') +
    '" dir="' +
    (ar ? 'rtl' : 'ltr') +
    '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mizan AI</title><style>body{max-width:650px;margin:3em auto;padding:0 20px;font:17px/1.6 system-ui;color:#0c2036}label,select,button{display:block;font:inherit;margin:12px 0 24px;width:100%}select,button{padding:10px;border-radius:10px}button{background:#006457;color:white;border:none}</style><h1>Mizan AI · ' +
    esc(t(r.name)) +
    '</h1><p>' +
    esc(a.profile.name) +
    ' · ' +
    esc(a.owners?.[r.d] || t(r.owner)) +
    '</p><p>' +
    t(
      'Complete all fields and return the downloaded JSON file to your coordinator.|أكمل الحقول وأعد ملف JSON الذي ستنزله إلى منسق التقييم.',
    ) +
    '</p><form>' +
    fields +
    '<button>' +
    t('Download answers|تحميل الإجابات') +
    '</button></form><script>document.querySelector("form").onsubmit=function(e){e.preventDefault();const response=' +
    meta +
    ';response.answers=Object.fromEntries(new FormData(e.target));const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([JSON.stringify(response)],{type:"application/json"}));link.download="Mizan-"+response.d+".json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)}</script></html>'
  saveFile('Mizan-' + r.d + '.html', html, 'text/html')
}
export function Team({ a, s, update }: Data) {
  const { t, ar } = useLang()
  const [d, choose] = useState((s.gaps[0] || s.rows[0]).d)
  const r = s.rows.find((x) => x.d === d)!
  const [reading, busy] = useState(false)
  const [pending, set] = useState<Record<string, number> | null>(null),
    [msg, say] = useState('')
  async function receive(file: File) {
    set(null)
    say('')
    busy(true)
    try {
      if (file.size > 100000) throw Error()
      const j = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
      if (
        j.d !== d ||
        j.company !== a.profile.name ||
        j.mode !== a.mode ||
        j.industry !== a.profile.industry ||
        JSON.stringify(j.questions) !== JSON.stringify(r.items.map((i) => i.question))
      )
        throw Error()
      const proposed: Record<string, number> = {}
      for (const i of r.items) {
        if (typeof j.answers[i.id] !== 'string' || !/^[0-5]$/.test(j.answers[i.id])) throw Error()
        proposed[i.id] = +j.answers[i.id]
      }
      set(proposed)
    } catch {
      say(
        'Choose a valid response for this company and department.|اختر ملف إجابات صالحًا لهذه المنشأة وهذا الإدارة.',
      )
    } finally {
      busy(false)
    }
  }
  return (
    <section className="card analysisBox">
      <h2>{t('Collect department ratings|طلب التقييم من مديري الإدارات')}</h2>
      <p>
        {t(
          'Assign a lead, send them the downloaded HTML form and ask them to open it in a browser. Import their returned JSON file here. Reviewers work offline. No accounts or automatic sharing.|حدّد مدير الإدارة، ثم نزّل نموذج التقييم وأرسله إليه. يفتح المدير النموذج في المتصفح ويرسل لك ملف الإجابات بصيغة JSON. ارفع الملف هنا لمراجعته قبل الاعتماد.',
        )}
      </p>
      <div className="inputPair">
        {reading ? (
          <p role="status">{t('Reading…|جارٍ التحميل…')}</p>
        ) : (
          <Choose
            rows={s.rows}
            r={r}
            onChange={(x) => {
              choose(x)
              set(null)
              say('')
            }}
          />
        )}
        <label className="field">
          {t('Lead for the plan and report|اسم المسؤول عن التنفيذ')}
          <input
            dir="auto"
            maxLength={60}
            placeholder={t(r.owner)}
            value={a.owners?.[d] || ''}
            onChange={(e) => update({ ...a, owners: { ...a.owners, [d]: e.target.value } })}
          />
        </label>
      </div>
      <p className="small muted">
        {t(
          'The form includes company and lead names, sector and questions. Use sample names only. Verify the sender before applying a response.|يشمل النموذج اسم المنشأة والمسؤول والقطاع والأسئلة. استخدم أسماء افتراضية فقط وتحقّق من المرسل قبل اعتماد إجاباته.',
        )}
      </p>
      <button className="btn primary" onClick={() => packet(a, r, t, ar)}>
        <Icon name="Download" />
        {t('Download review form|تنزيل نموذج التقييم')}
      </button>
      <label className="field">
        {t('Return file (.json)|ملف الإجابات (.json)')}
        <input
          type="file"
          disabled={reading}
          accept=".json"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) receive(file)
            e.target.value = ''
          }}
        />
      </label>
      <div role="status">{t(msg)}</div>
      {pending && (
        <>
          <h3>
            {t(
              'Current → proposed · 0 means unrated|الدرجة الحالية والمقترحة. يشير الصفر إلى أن الممارسة لم تُقيّم.',
            )}
          </h3>
          {r.items.map((i) => (
            <div className="between deltaRow" key={i.id}>
              <span>{t(i.question)}</span>
              <bdi dir="ltr">
                {i.rating} → {pending[i.id]}
              </bdi>
            </div>
          ))}
          <div className="inline wrap">
            <button
              className="btn primary"
              onClick={() => {
                update({ ...a, answers: { ...a.answers, ...pending } })
                set(null)
                say('Ratings applied. Scores updated.|تم اعتماد الإجابات وتحديث النتائج.')
              }}
            >
              {t('Replace these ratings|استبدل هذه التقييمات')}
            </button>
            <button className="btn" onClick={() => set(null)}>
              {t('Cancel|إلغاء')}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
