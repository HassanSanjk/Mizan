import { build } from 'esbuild'
import { readFileSync as read, mkdirSync, writeFileSync as write } from 'node:fs'
const pdfAsset = (name) =>
  read(
    import.meta.resolve
      ? new URL(import.meta.resolve('pdfjs-dist/build/' + name + '.min.mjs'))
      : 'node_modules/pdfjs-dist/build/' + name + '.min.mjs',
  ).toString('base64')
const staticOnly = process.argv.includes('--static')
const options = {
  loader: { '.csv': 'text', '.woff2': 'dataurl' },
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
}
const js = (
  await build({
    ...options,
    entryPoints: ['src/main.tsx'],
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
).outputFiles[0].text
const css = (await build({ ...options, entryPoints: ['src/style.css'] })).outputFiles[0].text
mkdirSync('dist', { recursive: true })
const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">${staticOnly ? '<meta name="mizan-static" content="1"><meta name="robots" content="noindex,nofollow">' : ''}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#fafbf9"><title>ميزان AI | تقييم النضج المؤسسي</title><meta property="og:title" content="ميزان AI | جولة تفاعلية في تقييم أداء المنشآت"><meta name="description" content="تعرّف على طريقة تقييم أداء الإدارات، ومراجعة المستندات، وإعداد خطة تحسين لمدة 90 يومًا من خلال مثال لشركة سعودية افتراضية."><meta property="og:description" content="من مراجعة سجلات الأداء إلى تحديد الأولويات وإعداد خطة تحسين لمدة 90 يومًا. جرّب الجولة باستخدام بيانات شركة سعودية افتراضية."><meta property="og:locale" content="ar_SA"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23008776' d='M1 29V3l15 14L31 3v26h-7V18l-8 8-8-8v11Z'/%3E%3C/svg%3E"><style>${css}</style></head><body><div id="root"></div><noscript>Enable JavaScript to use Mizan AI.</noscript><script type="application/octet-stream" id="pdf">${pdfAsset('pdf')}</script><script type="application/octet-stream" id="pdfWorker">${pdfAsset('pdf.worker')}</script><script>${js.replace(/<\/script/gi, '<\\/script')}</script><!-- ${read('NOTICE.txt', 'utf8').replaceAll('--', '—')} --></body></html>`
write('dist/index.html', html)
console.log('Standalone build', Math.ceil(Buffer.byteLength(html) / 1024), 'KiB')
