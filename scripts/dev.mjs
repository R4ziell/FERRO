import { Miniflare } from 'miniflare'
import { readdir, readFile } from 'node:fs/promises'
import { bundle } from './build.mjs'

// Este módulo só existe no simulador. Nunca o inclua no artefato de publicação.
const gateway = `
import worker from './ferro.mjs'
let ready
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (url.hostname !== '127.0.0.1') return new Response(null, { status: 403 })
    await (ready ??= migrate(env.DB))
    if (url.pathname === '/__ready') return new Response('ok')
    const req = new Request(request)
    req.headers.delete('oai-authenticated-user-id')
    req.headers.delete('oai-authenticated-user-email')
    if (env.LOCAL_OWNER && !url.pathname.startsWith('/api/mobile/') && !req.headers.has('x-ferro-session')) {
      req.headers.set('oai-authenticated-user-id', 'local-owner')
      req.headers.set('oai-authenticated-user-email', env.FERRO_ADMIN)
    }
    return worker.fetch(req, env, ctx)
  }
}

async function migrate(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)').run()
  for (const [name, statements] of migrations) {
    if (await db.prepare('SELECT name FROM local_migrations WHERE name=?').bind(name).first()) continue
    await db.batch([
      ...statements.map(s => db.prepare(s)),
      db.prepare('INSERT INTO local_migrations VALUES (?)').bind(name),
    ])
  }
}

`

async function loadMigrations() {
  const files = (await readdir('backend/drizzle')).filter(f => f.endsWith('.sql')).sort()
  return Promise.all(files.map(async name => {
    const sql = await readFile('backend/drizzle/' + name, 'utf8')
    return [name, sql.split('--> statement-breakpoint').map(s => s.trim()).filter(Boolean)]
  }))
}

export async function start({ port = 0, persist = false, owner = true } = {}) {
  const mf = new Miniflare({
    cf: false, host: '127.0.0.1', port, compatibilityDate: '2025-09-01',
    modules: [
      { type: 'ESModule', path: 'gateway.mjs', contents: gateway + "const migrations = " + JSON.stringify(await loadMigrations()) },
      { type: 'ESModule', path: 'ferro.mjs', contents: await bundle() },
    ],
    d1Databases: ['DB'], d1Persist: persist,
    bindings: { FERRO_ADMIN: 'admin@example.test', LOCAL_OWNER: owner },
    outboundService: () => new Response(null, { status: 503 }),
  })
  try {
    const response = await fetch(new URL('/__ready', await mf.ready))
    if (!response.ok) throw Error('Falha nas migrações: ' + await response.text())
    return { mf, url: (await mf.ready).origin }
  } catch (error) {
    await mf.dispose()
    throw error
  }
}

if (import.meta.main) {
  const owner = !process.argv.includes('--guest')
  const { mf, url } = await start({
    port: Number(process.env.PORT || (owner ? 8787 : 8788)), persist: '.ferro/d1', owner,
  })
  console.log(`FERRO local • ${url} • ${owner ? 'administrador fictício' : 'login por e-mail'}`)
  process.once('SIGINT', () => mf.dispose())
}
