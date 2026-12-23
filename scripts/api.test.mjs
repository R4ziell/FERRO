import test from 'node:test'
import assert from 'node:assert/strict'
import { start } from './dev.mjs'

async function client(t) {
  const { mf, url } = await start()
  t.after(() => mf.dispose())
  const device = crypto.randomUUID()
  return async (op, data, status = 200, token) => {
    const res = await fetch(url + '/api/' + op, {
      method: 'POST',
      headers: {
        origin: op.startsWith('mobile/') ? 'https://localhost' : url,
        'content-type': 'application/json',
        ...(token ? { 'x-ferro-session': token } : {}),
      },
      body: typeof data === 'string' ? data : JSON.stringify({ device, ...data }),
    })
    assert.equal(res.status, status, op + ' retornou ' + res.status)
    return res.json()
  }
}

test('convite, cadastro, sessão móvel, recuperação e saída', async t => {
  const api = await client(t)
  const { code } = await api('join', { consent: true })
  const mail = 'teste@example.test'
  const invitation = await api('adminInvite', { code, mail, days: 1 })
  const credentials = { mail, key: 'a'.repeat(64) }
  const { session, rescue } = await api('register', { ...invitation, ...credentials, consent: true })
  const profile = await api('mobile/open', {}, 200, session)
  assert.equal(profile.admin, false)
  assert.notEqual(profile.code, code)
  const next = { mail, key: 'b'.repeat(64) }
  await api('reset', { ...next, rescue })
  await api('open', {}, 401, session)
  await api('login', credentials, 401)
  const login = await api('login', next)
  await api('logout', {}, 200, login.session)
  await api('open', {}, 401, login.session)
})

test('JSON truncado e corpo nulo recebem erro de entrada', async t => {
  const api = await client(t)
  await api('open', '{', 400)
  await api('open', 'null', 400)
})

test('uma ficha malformada não substitui o último salvamento', async t => {
  const api = await client(t)
  const { code, rev } = await api('join', { consent: true })
  const data = { plans: [{ id: 'a', ex: [{ name: 'Remada' }] }], history: [] }
  const saved = await api('save', { code, rev, data })
  await api('save', { code, rev, data }, 409)
  await api('save', { code, rev: saved.rev, data: { ...data, plans: 'inválido' } }, 400)
  const current = await api('open')
  assert.equal(current.rev, saved.rev)
  assert.deepEqual(JSON.parse(current.payload), data)
})

test('D1 mantém o perfil após reinício e o modo visitante exige autenticação', async t => {
  const { mkdtemp, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const persist = await mkdtemp(join(tmpdir(), 'ferro-test-'))
  t.after(() => rm(persist, { recursive: true, force: true, maxRetries: 3 }))
  const device = crypto.randomUUID()
  async function request(owner, op, status) {
    const { mf, url } = await start({ persist, owner })
    try {
      const response = await fetch(url + '/api/' + op, {
        method: 'POST',
        headers: { origin: url, 'content-type': 'application/json' },
        body: JSON.stringify({ device, consent: true }),
      })
      assert.equal(response.status, status)
      return await response.json()
    } finally {
      await mf.dispose()
    }
  }
  const created = await request(true, 'join', 200)
  await request(false, 'open', 401)
  assert.equal((await request(true, 'open', 200)).code, created.code)
})
