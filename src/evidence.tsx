import { englishSamples } from './engine'
import { digits } from './analysis'
import { useState } from 'react'
import { Icon, useLang, saveFile } from './ui'
import {
  extract,
  metrics,
  samples,
  saudiSamples,
  questions,
  trace,
  type Assessment,
  type Evidence,
} from './engine'
import { departments } from './catalog'

type PDFModule = {
  GlobalWorkerOptions: { workerSrc: string }
  getDocument: (opts: object) => {
    promise: Promise<{
      numPages: number
      getPage: (
        p: number,
      ) => Promise<{
        getTextContent: () => Promise<{ items: { str?: string; hasEOL?: boolean }[] }>
      }>
    }>
    destroy: () => Promise<void>
  }
}
let engine: Promise<PDFModule> | undefined
async function pdfText(file: File) {
  function asset(id: string) {
    const data = atob(document.getElementById(id)!.textContent!)
    return URL.createObjectURL(
      new Blob([Uint8Array.from(data, (c) => c.charCodeAt(0))], { type: 'text/javascript' }),
    )
  }
  engine ??= import(asset('pdf')).then((lib) => {
    lib.GlobalWorkerOptions.workerSrc = asset('pdfWorker')
    return lib
  })
  const pdf = await engine
  const task = pdf.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    useSystemFonts: true,
    disableFontFace: true,
  })
  try {
    const doc = await task.promise
    if (doc.numPages > 30) throw Error()
    let result = ''
    for (let n = 1; n <= doc.numPages; n++) {
      const content = await (await doc.getPage(n)).getTextContent()
      result += content.items.map((i) => (i.str ?? '') + (i.hasEOL ? '\n' : ' ')).join('') + '\n'
      if (result.length > 1000000) throw Error()
    }
    return result
  } finally {
    await task.destroy()
  }
}
// Read only string tables and worksheet data. No formulas, macros or external links are executed.
export async function worksheet(file: File) {
  const raw = await file.arrayBuffer(),
    view = new DataView(raw),
    bytes = new Uint8Array(raw)
  const u16 = (p: number) => view.getUint16(p, true),
    u32 = (p: number) => view.getUint32(p, true)
  const decode = (data: Uint8Array) => new TextDecoder().decode(data)
  let end = raw.byteLength - 22
  while (end > 0 && u32(end) !== 0x06054b50) end--
  if (end <= 0) throw Error()
  const files: Record<string, Document> = {}
  let p = u32(end + 16),
    total = 0
  for (let k = 0; k < u16(end + 10); k++) {
    if (u32(p) !== 0x02014b50) throw Error()
    const filename = decode(bytes.slice(p + 46, p + 46 + u16(p + 28)))
    if (/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(filename)) {
      const start = u32(p + 42),
        pos = start + 30 + u16(start + 26) + u16(start + 28)
      const data = bytes.slice(pos, pos + u32(p + 20))
      let content = ''
      if (u16(p + 10) === 0) content = decode(data)
      else if (u16(p + 10) === 8) {
        const stream = new Blob([data])
          .stream()
          .pipeThrough(new DecompressionStream('deflate-raw'))
          .pipeThrough(new TextDecoderStream())
          .getReader()
        while (true) {
          const chunk = await stream.read()
          if (chunk.done) break
          total += chunk.value.length
          if (total > 6000000) {
            await stream.cancel()
            throw Error()
          }
          content += chunk.value
        }
      }
      if (!content || /<!DOCTYPE/i.test(content)) throw Error()
      files[filename] = new DOMParser().parseFromString(content, 'application/xml')
    }
    p += 46 + u16(p + 28) + u16(p + 30) + u16(p + 32)
  }
  const strings = Array.from(
    files['xl/sharedStrings.xml']?.querySelectorAll('si') || [],
    (s) => s.textContent || '',
  )
  return Array.from(files['xl/worksheets/sheet1.xml'].querySelectorAll('row'), (row) =>
    Array.from(row.querySelectorAll('c'), (c) => {
      const v = c.querySelector('v')?.textContent ?? c.querySelector('is')?.textContent ?? ''
      return c.getAttribute('t') === 's' ? strings[Number(v)] : v
    }).join(','),
  ).join('\n')
}
export function EvidenceView({
  a,
  update,
  open,
}: {
  a: Assessment
  update: (a: Assessment) => void
  open?: (d: number) => void
}) {
  const { t, ar } = useLang()
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const ids = questions(a)
  const [removed, undo] = useState<Evidence | null>(null)
  async function read(files: File[]) {
    setError('')
    setBusy(true)
    const next = [...a.files],
      errors: string[] = []
    for (const file of files) {
      try {
        if (
          file.size > 2000000 ||
          !/\.(csv|txt|xlsx|pdf)$/i.test(digits(file.name)) ||
          next.length >= 15
        )
          throw Error()
        if (next.some((x) => x.name === digits(file.name))) {
          errors.push(
            digits(file.name) +
              t(
                ' is already here. Remove it before importing another version.| موجود مسبقًا. أزله قبل إضافة نسخة جديدة.',
              ),
          )
          continue
        }
        const text = /\.xlsx$/i.test(digits(file.name))
          ? await worksheet(file)
          : /\.pdf$/i.test(digits(file.name))
            ? await pdfText(file)
            : await file.text()
        const parsed = extract(digits(file.name), text)
        if (!parsed.observations.length) {
          errors.push(
            digits(file.name) +
              t(
                ' has no recognized metrics. Use a label and a percentage from the format guide.| لا يحتوي على مؤشرات معروفة. استخدم التسمية والنسبة في دليل التنسيق.',
              ),
          )
          continue
        }
        next.push(parsed)
      } catch {
        errors.push(
          digits(file.name) +
            t(
              ' could not be read. Try a CSV or text file under 2 MB. Limit 15 files.| تعذّرت قراءته. استخدم ملف CSV أو نصًا أصغر من 2 م.ب. بحد أقصى 15 ملفًا.',
            ),
        )
      }
    }
    update({ ...a, files: next })
    setError(errors.join(' '))
    setBusy(false)
  }
  function change(i: number, f?: Evidence) {
    const files = [...a.files]
    if (f) files[i] = f
    else undo(files.splice(i, 1)[0])
    update({ ...a, files })
  }
  return (
    <div className="evidence">
      <div
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          if (!busy) read(Array.from(e.dataTransfer.files))
        }}
      >
        <Icon name="FileUp" size={28} />
        <h3>{t('Add supporting documents|أضف مستندات داعمة')}</h3>
        <p>
          {t(
            'CSV, TXT, XLSX or text PDF · Up to 2 MB per file. Mizan saves matched rows in this browser.|CSV أو TXT أو XLSX أو PDF نصي · حتى 2 م.ب لكل ملف. تُحفظ الصفوف المطابقة في هذا المتصفح.',
          )}
        </p>
        <label className="btn compact">
          {busy ? t('Reading…|جارٍ التحليل…') : t('Choose files|اختر الملفات')}
          <input
            type="file"
            disabled={busy}
            accept=".txt,.csv,.xlsx,.pdf"
            multiple
            className="srOnly"
            onChange={(e) => {
              read(Array.from(e.target.files ?? []))
              e.target.value = ''
            }}
          />
        </label>
      </div>
      <div role="alert" className="error">
        {error}
      </div>
      {removed && !a.files.some((f) => f.name === removed.name) && a.files.length < 15 && (
        <div className="between notice">
          <span>
            {t('Removed |تمت إزالة ')}
            <bdi>{removed.name}</bdi>
          </span>
          <button
            type="button"
            className="link"
            onClick={() => {
              update({ ...a, files: [...a.files, removed] })
              undo(null)
            }}
          >
            {t('Undo|تراجع')}
          </button>
        </div>
      )}
      <details>
        <summary>{t('Format guide and sample reports|دليل التنسيق ونماذج التقارير')}</summary>
        <p>
          {t(
            'Use one metric per line with percentage points from 0 to 100, for example “Performance review completion,43%”. In Excel, put the label in column A and the number 43 in B on the first sheet. For a text PDF, use the same comma or colon on one line, up to 30 pages. Scans need manual transcription. These are illustrative thresholds. A file can contribute up to 50 recognized rows.|استخدم مؤشرًا في كل سطر ونسبة من 0 إلى 100 مثل «إنجاز تقييم الأداء,43%». في أول ورقة إكسل اكتب الاسم في A والرقم 43 في B. استخدم الفاصلة نفسها في ملفات PDF النصية حتى 30 صفحة. لا تُقرأ الصور. الحدود توضيحية. يُقرأ حتى 50 صفًا مطابقًا لكل ملف.',
          )}
        </p>
        {metrics.map(([m, , goal, sign]) => (
          <div key={m} className="between small">
            <span>{t(m)}</span>
            <bdi>
              {sign === 1 ? '≥' : '≤'} {goal}%
            </bdi>
          </div>
        ))}
        <h4>{t('Download fictional samples|تحميل نماذج افتراضية')}</h4>
        {Object.entries(
          a.saudi ? (ar ? saudiSamples : englishSamples) : ar ? saudiSamples : samples,
        ).map(([name, text]) => (
          <button
            type="button"
            className="rowButton"
            key={name}
            onClick={() => saveFile(name, text)}
          >
            <Icon name="FileSpreadsheet" />
            <bdi>{name}</bdi>
            <Icon name="Download" />
          </button>
        ))}
      </details>
      <div role="status" className="small muted">
        {a.files.length
          ? t(
              'Review the matched rows below. Clear the checkbox to exclude a source.|راجع الصفوف المطابقة أدناه. أزل العلامة لاستبعاد مصدر.',
            )
          : t(
              'No sources added yet. Unverified answers still count toward maturity.|لم تُضف مصادر. تُحتسب الإجابات غير المؤكدة ضمن النضج.',
            )}
      </div>
      {a.files.map((f, i) => (
        <article className="source" key={f.name}>
          <div className="between">
            <label className="inline">
              <input
                type="checkbox"
                checked={f.use}
                onChange={() => change(i, { ...f, use: !f.use })}
              />
              <bdi>{f.name}</bdi>
            </label>
            <button
              type="button"
              className="iconBtn"
              aria-label={t('Remove |إزالة ') + f.name}
              onClick={() => change(i)}
            >
              <Icon name="Trash2" size={17} />
            </button>
          </div>
          {f.sample && <span className="badge">{t('Fictional data|بيانات افتراضية')}</span>}
          {f.observations.map((o, j) => {
            const [label, id, goal, sign] = metrics[o.metric]
            const d = Number(id.split('.')[0]),
              e = trace(a, id).find((e) => e.file === f.name && e.line === o.line)
            const status = !f.use
              ? t('Excluded|مستبعد')
              : !ids.includes(id) || !e
                ? t('Outside scope|خارج النطاق')
                : e.conflict
                  ? t('Discrepancy|تعارض')
                  : e.support
                    ? t('Supports rating|يدعم التقييم')
                    : !a.answers[id]
                      ? t('Needs a rating|يحتاج تقييمًا')
                      : t('Inconclusive|غير حاسم')
            return (
              <div className="observation" key={j}>
                <div className="between">
                  <b>
                    {t(label)} · <bdi>{o.value}%</bdi>
                  </b>
                  <span
                    className={
                      'badge ' +
                      (status === t('Discrepancy|تعارض') ? 'red' : e?.support ? 'green' : '')
                    }
                  >
                    {status}
                  </span>
                </div>
                <div className="small muted">
                  {t('Review threshold|حد المراجعة')}{' '}
                  <bdi>
                    {sign > 0 ? '≥' : '≤'} {goal}%
                  </bdi>{' '}
                  · {t('Row |صف ') + o.line}
                </div>
                <code dir="auto">{o.excerpt}</code>
                {open && ids.includes(id) && (
                  <button type="button" className="link small" onClick={() => open(d)}>
                    {t(departments[d].name)}
                    <Icon name="ArrowRight" className="dir" size={15} />
                  </button>
                )}
              </div>
            )
          })}
        </article>
      ))}
    </div>
  )
}
