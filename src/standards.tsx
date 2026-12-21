import { useLang } from './ui'
import { anchors, levels, departments } from './catalog'
import { clauses, clauseOf, rollup, scale, disclaimer, transition, iso } from './data/standards'
import { type Results, type Assessment, band, val } from './engine'
export function Scale({ score }: { score?: number | null }) {
  const { t } = useLang()
  return (
    <span className="stdTag">
      {score != null && (
        <>
          {t('Level |المستوى ')}
          {band(score)} · {t(levels[band(score)])} ·{' '}
        </>
      )}
      {t(scale)}
    </span>
  )
}
export function Clause({ id, a }: { id: string; a: Assessment }) {
  const { t } = useLang(),
    c = clauseOf(id)
  return iso(a) ? (
    <span className="stdTag">
      <bdi>ISO 9001:2026</bdi> · {t('Clause|البند')} {c} — {t(clauses[c - 4])}
    </span>
  ) : null
}
export function Disclaimer({ enabled }: { enabled: boolean }) {
  const { t } = useLang()
  return (
    <p className="legal">
      {t(
        enabled
          ? disclaimer
          : 'CMMI-aligned 1–5 scale for internal diagnosis only. This is not an appraisal or a compliance opinion.|مقياس نضج متوافق مع CMMI من 1 إلى 5 للتشخيص الداخلي فقط. لا يمثل تقييمًا رسميًا أو رأيًا بشأن الامتثال.',
      )}
    </p>
  )
}
export function MethodTable() {
  const { t } = useLang()
  return (
    <div className="methodScale">
      <h3>{t(scale)}</h3>
      <table>
        <thead>
          <tr>
            {[
              'Rating|التقييم',
              'Mizan level|مستوى ميزان',
              'Points|النقاط',
              'Observed practice|وصف الممارسة',
            ].map((l) => (
              <th key={l}>{t(l)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {levels.slice(1).map((name, i) => (
            <tr key={name}>
              <td>{i + 1}</td>
              <td>{t(name)}</td>
              <td>{i * 25}</td>
              <td>{t(anchors[i + 1])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small">
        {t(
          'These are Mizan’s own diagnostic anchors, not official CMMI level names or an appraisal.|هذه أوصاف استرشادية خاصة بميزان، ولا تمثل المسميات الرسمية لمستويات CMMI أو تقييمًا رسميًا.',
        )}
      </p>
    </div>
  )
}
export function Readiness({
  a,
  s,
  select,
}: {
  a: Assessment
  s: Results
  select?: (d: number) => void
}) {
  const { t } = useLang()
  if (!iso(a)) return null
  return (
    <section className={select ? 'readiness card' : 'readiness'}>
      <h2>{t('ISO 9001:2026 Readiness Overview|نظرة عامة على الجاهزية لمعيار ISO 9001:2026')}</h2>
      <p className="small">
        {t('Aligned with ISO 9001:2026 (Readiness Guide)|متوافق مع ISO 9001:2026 (دليل الجاهزية)')}
      </p>
      <div className="stdRow stdHeader">
        {['Clause|البند', 'Score|الدرجة', 'Rated|المقيّم', 'Readiness|الجاهزية'].map((l) => (
          <span key={l}>{t(l)}</span>
        ))}
      </div>
      {rollup(s).map(({ clause, name, practices, ratedCount, score }) => {
        const row = (
          <>
            <span>
              {clause} · {t(name)}
            </span>
            <b>{val(score)}</b>
            <bdi dir="ltr">
              {ratedCount}/{practices.length}
            </bdi>
            <span>
              {t(
                score === null
                  ? 'Not Assessed|غير مقيّم'
                  : score < 40
                    ? 'Foundational|يحتاج إلى تأسيس'
                    : score < 75
                      ? 'Developing|قيد التطوير'
                      : 'Ready-leaning|يقترب من الجاهزية',
              )}
            </span>
          </>
        )
        return select && practices.length ? (
          <details key={clause}>
            <summary className="stdRow">{row}</summary>
            {practices.map((i) => (
              <button className="rowButton" key={i.id} onClick={() => select(i.d)}>
                <b>{t(departments[i.d].short)}</b>
                <span>{t(i.question)}</span>
                <bdi>{i.rating ? i.rating + '/5' : '—'}</bdi>
              </button>
            ))}
          </details>
        ) : (
          <div className="stdRow" key={clause}>
            {row}
          </div>
        )
      })}
      <p className="small">
        {t(
          'Mean of rated practices. Mizan bands are 0–39, 40–74 and 75–100.|متوسط درجات الممارسات المقيّمة. نطاقات ميزان هي 0–39 و40–74 و75–100.',
        )}
      </p>
      <p className="small">
        {t(transition)}{' '}
        <a
          href="https://www.ukas.com/resources/technical-bulletins/qms-iso-9001-2026-transition/"
          target="_blank"
          rel="noreferrer"
        >
          UKAS ↗
        </a>
      </p>
      <Disclaimer enabled />
    </section>
  )
}
