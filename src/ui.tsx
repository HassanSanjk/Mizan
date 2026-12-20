import { createContext, createElement, useContext, useEffect, useRef, type ReactNode } from 'react'
import icons from './icons.json'
import { translate } from './catalog'

export const Language = createContext({ ar: false, t: translate(false), toggle: () => {} })
export const useLang = () => useContext(Language)
export function Icon({
  name,
  size = 18,
  className = '',
}: {
  name: string
  size?: number
  className?: string
}) {
  const shapes = icons[name as keyof typeof icons] as [string, Record<string, string>][]
  return (
    <svg
      aria-hidden="true"
      className={'icon ' + className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes.map(([tag, props], key) => createElement(tag, { ...props, key }))}
    </svg>
  )
}
export function Brand({ home }: { home?: () => void }) {
  const { t } = useLang()
  const logo = (
    <>
      <svg aria-hidden="true" width="39" height="36" viewBox="0 0 42 38" fill="none">
        <path fill="currentColor" d="M1 36V5a2 2 0 0 1 3.4-1.4L21 20l-5.7 5.7L9 19.4V36Z" />
        <path
          fill="var(--logo)"
          d="M11 5.7 16.6.1 26 9.3 21 15Z M16.8 27.4 37.6 3.6A2 2 0 0 1 41 5v31h-8V19.7L22.1 32.6Z"
        />
      </svg>
      <span>
        {t('Mizan|ميزان')} <em>AI</em>
      </span>
    </>
  )
  return home ? (
    <button className="brand" aria-label={t('Mizan AI home|صفحة ميزان الرئيسية')} onClick={home}>
      {logo}
    </button>
  ) : (
    <div className="brand">{logo}</div>
  )
}
export function LangButton() {
  const { ar, toggle } = useLang()
  return (
    <button onClick={toggle} className="lang">
      <Icon name="Globe" size={17} />
      <span lang={ar ? 'en' : 'ar'}>{ar ? 'English' : 'العربية'}</span>
    </button>
  )
}
export function Dialog({
  title,
  close,
  children,
  wide = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useLang()
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      className={wide ? 'wide' : ''}
      aria-labelledby="dialog-title"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialogBody">
        <div className="between dialogTop">
          <h2 id="dialog-title">{title}</h2>
          <button className="iconBtn" aria-label={t('Close|إغلاق')} onClick={close}>
            <Icon name="X" size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function saveFile(name: string, data: string, type = 'text/csv') {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\ufeff', data], { type: type + ';charset=utf-8' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
export function Method() {
  const { t } = useLang()
  return (
    <div className="prose">
      <h3>{t('From an answer to a score|من الإجابة إلى الدرجة')}</h3>
      <p>
        {t(
          'Rate each practice from 1 to 5. Subtract 1 and multiply by 25. A rating of 4 contributes 75 points. We average rated practices within a department, then average assessed departments equally before rounding.|قيّم كل ممارسة من ١ إلى ٥. اطرح ١ واضرب في ٢٥. يساوي التقييم ٤ درجة ٧٥. نحسب متوسط الممارسات المقيمة لكل قسم ثم متوسط الأقسام بأوزان متساوية قبل التقريب.',
        )}
      </p>
      <p>
        {t(
          'The nearest anchor sets the maturity level. Initial 0, Developing 25, Defined 50, Managed 75 and Optimized 100. Ties round up. Missing answers are Not Assessed.|يحدد أقرب مستوى درجة النضج. أولي ٠، قيد التطوير ٢٥، محدد ٥٠، مُدار ٧٥ ومحسّن ١٠٠. يُقرّب التعادل للأعلى. نعرض «لم يُقيّم» عند نقص المعلومات.',
        )}
      </p>
      <h3>{t('Coverage and evidence|التغطية والأدلة')}</h3>
      <p>
        {t(
          'Coverage counts rated questions. Confidence is the share of ratings supported by a matching metric. Ratings of 4–5 need a passing metric, 1–2 a missed target. Level 3 stays unconfirmed. A missed target at 4–5 triggers review. Evidence never overrides a rating.|تقيس التغطية نسبة الأسئلة المقيمة. الثقة هي نسبة الإجابات المدعومة بمؤشر مطابق. تدعم النتيجة المحققة للهدف تقييم ٤–٥ والمتدنية تقييم ١–٢. يبقى المستوى ٣ غير مؤكد. نراجع التعارض دون تعديل التقييم.',
        )}
      </p>
      <h3>{t('Risk and priority|المخاطر والأولوية')}</h3>
      <p>
        {t(
          'Exposure is 6 minus the weakest rating, or 5 for a discrepancy. Multiply by department impact (1–5) for risk. High starts at 12, critical at 20. Priority is three times risk plus 4 minus effort (1–3). Discrepancies take priority at 100.|التعرض يساوي ٦ ناقص أدنى تقييم أو ٥ عند التعارض. نضربه بأثر القسم (١–٥) لحساب المخاطر. يبدأ المرتفع من ١٢ والحرج من ٢٠. الأولوية ثلاثة أضعاف المخاطر زائد ٤ ناقص الجهد (١–٣). أولوية التعارض ١٠٠.',
        )}
      </p>
      <p className="muted">
        {t(
          'These are diagnostic rules for discussion. They do not establish compliance, certification or industry benchmarks.|هذه قواعد تشخيصية للنقاش ولا تمنح اعتمادًا أو إثبات امتثال أو مقارنة معيارية بالقطاع.',
        )}
      </p>
    </div>
  )
}
