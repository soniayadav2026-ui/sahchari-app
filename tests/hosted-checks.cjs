// Run: npm run build && node tests/hosted-checks.cjs
// Serves dist/ (the hosted build) and runs the hosted-site checks against it, without blocking the server.
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process')
const T = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const s = http.createServer((q, r) => { let f = path.join('dist', decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = 'dist/index.html'; r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)) })
s.listen(4333, async () => {
  for (const t of ['live-signup', 'installable']) await new Promise((res) => exec(`node tests/${t}.mjs http://localhost:4333/`, (e, o) => { console.log(`== ${t} (hosted build)\n` + o.split('\n').filter((l) => /FAIL|ALL/.test(l)).join('\n')); res() }))
  s.close()
})
