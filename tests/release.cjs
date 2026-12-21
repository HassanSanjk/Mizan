// Refresh the tracked key-free demo and printable examples from the current build.
const { readFileSync, writeFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const html = readFileSync('dist/index.html', 'utf8')
writeFileSync(
  'Mizan-Saudi.html',
  html
    .replace('<head>', '<head><meta name="mizan-static" content="1">')
    .replace('<body>', `<body><script>if(!location.hash)location.hash='tour'</script>`),
)
;(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  try {
    for (const [suffix, name] of [
      ['?lang=en#demo', 'Al-Noor'],
      ['?lang=ar#saudi', 'Saudi'],
    ]) {
      const p = await browser.newPage({ reducedMotion: 'reduce' })
      p.on('request', (r) => {
        if (r.url().startsWith('http')) throw Error('unexpected network request')
      })
      await p.goto(pathToFileURL(resolve('dist/index.html')).href + suffix)
      await p.locator('.sidebar .sideNav button').nth(6).click({ timeout: 5000 })
      await p.locator('.reportButtons').waitFor()
      await p.emulateMedia({ media: 'print' })
      await p.evaluate(() => document.fonts.ready)
      const path = name + '-Executive-Report.pdf'
      await p.pdf({ path, format: 'A4', printBackground: true, preferCSSPageSize: true })
      console.log(path)
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
