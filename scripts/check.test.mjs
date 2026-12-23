import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, readdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { preview } from './preview.mjs'

test('sintaxe dos scripts do navegador e do Worker', () => {
  for (const dir of ['frontend', 'backend/worker']) {
    for (const file of readdirSync(dir).filter(name => name.endsWith('.js'))) {
      const mode = dir === 'frontend' ? 'commonjs' : 'module'
      execFileSync(process.execPath, ['--check', '--input-type=' + mode], {
        input: readFileSync(`${dir}/${file}`),
      })
    }
  }
})

test('migrações em ordem sobre SQLite vazio', t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const files = readdirSync('backend/drizzle').filter(f => f.endsWith('.sql')).sort()
  assert.ok(files.length)
  for (const file of files) db.exec(readFileSync('backend/drizzle/' + file, 'utf8'))
  db.prepare('SELECT code FROM athletes LIMIT 1').get()
})

test('prévia serve recursos da página e mantém a API e o backend isolados', async t => {
  const server = await preview()
  server.listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  const get = path => fetch(new URL(path, base))
  const html = await (await get('/')).text()
  assert.match(html, /<title>Ferro/i)
  const manifest = await (await get('/manifest.webmanifest')).json()
  const paths = ['/sw.js', ...manifest.icons.map(icon => icon.src)]
  for (const match of html.matchAll(/<(?:link|script|img)\b[^>]*?\b(?:href|src)="([^"]+)"/gi)) {
    paths.push(match[1])
  }
  for (const path of new Set(paths)) {
    assert.equal(new URL(path, base).origin, base)
    const response = await get(path)
    assert.equal(response.status, 200, path)
    assert.ok((await response.arrayBuffer()).byteLength, path)
  }
  assert.equal((await get('/backend/worker/index.js')).status, 404)
  assert.equal((await get('/api/open')).status, 503)
})
