import http from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import analyze from './api/analyze.mjs'
import ask from './api/ask.mjs'
if (existsSync('.env.local')) process.loadEnvFile('.env.local')
if (existsSync('.env')) process.loadEnvFile('.env')
const port = Number(process.env.PORT || 4173)
const html = readFileSync('dist/index.html')
http
  .createServer((req, res) => {
    const path = req.url?.split('?')[0]
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    if (path === '/api/analyze') return analyze(req, res)
    if (path === '/api/ask') return ask(req, res)
    if (path !== '/' && path !== '/index.html') {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(html)
  })
  .listen(port, '127.0.0.1', () => console.log('Mizan AI at http://127.0.0.1:' + port))
