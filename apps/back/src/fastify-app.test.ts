import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import type { FastifyInstance } from 'fastify'
import { buildApp } from './fastify-app'
import { requireAdmin } from './plugins/auth'
import { AppError } from './lib/errors'

const jwtSecret = 'test_secret'
let app: FastifyInstance

describe('Fastify base', () => {
  before(async () => {
    process.env.JWT_SECRET = jwtSecret
    app = buildApp()
    app.post('/probe/body', async (request) => ({ body: request.body ?? null }))
    app.get('/probe/param/:id', async (request) => request.params)
    app.get('/probe/admin', { preHandler: requireAdmin }, async (request) => ({ admin: request.admin?.email }))
    app.get('/probe/app-error', async () => {
      throw AppError.stockConflict('No stock', { available: 0 })
    })
    app.get('/probe/crash', async () => {
      throw new Error('prisma connection secret')
    })
    await app.ready()
  })

  after(async () => {
    await app.close()
  })

  const postJson = (payload: string, contentType = 'application/json') =>
    app.inject({ method: 'POST', url: '/probe/body', headers: { 'content-type': contentType }, payload })

  it('answers the health check, with or without a trailing slash', async () => {
    for (const url of ['/health', '/health/', '/HEALTH']) {
      const res = await app.inject({ url })
      assert.equal(res.statusCode, 200, url)
      assert.deepEqual(res.json(), { status: 'ok' })
    }
  })

  it('keeps the case of path parameters', async () => {
    const res = await app.inject({ url: '/probe/param/CAM-001' })
    assert.deepEqual(res.json(), { id: 'CAM-001' })
  })

  it('allows any origin and every method the API uses', async () => {
    const simple = await app.inject({ url: '/health', headers: { origin: 'http://example.com' } })
    assert.equal(simple.headers['access-control-allow-origin'], '*')

    const preflight = await app.inject({
      method: 'OPTIONS',
      url: '/probe/body',
      headers: { origin: 'http://example.com', 'access-control-request-method': 'PATCH' },
    })
    assert.equal(preflight.statusCode, 204)
    for (const method of ['GET', 'PUT', 'PATCH', 'POST', 'DELETE']) {
      assert.match(String(preflight.headers['access-control-allow-methods']), new RegExp(method))
    }
    assert.equal((await app.inject({ method: 'OPTIONS', url: '/probe/body' })).statusCode, 204)
  })

  it('treats an empty JSON body as an empty object', async () => {
    const res = await postJson('')
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { body: {} })
  })

  it('ignores a body that is not JSON', async () => {
    const res = await postJson('plain', 'text/plain')
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { body: null })
  })

  it('rejects malformed or non-object JSON with 400 INVALID_INPUT', async () => {
    for (const payload of ['{ broken', '"text"']) {
      const res = await postJson(payload)
      assert.equal(res.statusCode, 400, payload)
      assert.equal(res.json().code, 'INVALID_INPUT')
    }
  })

  it('rejects a body over 100 KB', async () => {
    const res = await postJson(JSON.stringify({ a: 'a'.repeat(110 * 1024) }))
    assert.equal(res.statusCode, 413)
    assert.equal(res.json().code, 'INTERNAL_ERROR')
  })

  it('serializes application errors with the public shape', async () => {
    const res = await app.inject({ url: '/probe/app-error' })
    assert.equal(res.statusCode, 409)
    assert.deepEqual(res.json(), { code: 'STOCK_CONFLICT', message: 'No stock', details: { available: 0 } })
  })

  it('hides internal error details', async () => {
    const res = await app.inject({ url: '/probe/crash' })
    assert.equal(res.statusCode, 500)
    assert.deepEqual(res.json(), { code: 'INTERNAL_ERROR', message: 'Ha ocurrido un error interno en el servidor' })
  })

  it('keeps the three authentication failure reasons', async () => {
    const expired = jwt.sign({ id: '1', email: 'a@test.com' }, jwtSecret, { expiresIn: '-1s' })
    const cases: Array<[string | undefined, string]> = [
      [undefined, 'MISSING_TOKEN'],
      ['Bearer ', 'MISSING_TOKEN'],
      ['Bearer not.a.token', 'INVALID_TOKEN'],
      [`Bearer ${expired}`, 'TOKEN_EXPIRED'],
    ]
    for (const [authorization, reason] of cases) {
      const res = await app.inject({ url: '/probe/admin', headers: authorization ? { authorization } : {} })
      assert.equal(res.statusCode, 401, reason)
      assert.equal(res.json().code, 'UNAUTHORIZED')
      assert.equal(res.json().details.reason, reason)
    }
  })

  it('exposes the admin of a valid token', async () => {
    const token = jwt.sign({ id: '1', email: 'a@test.com' }, jwtSecret, { expiresIn: '1h' })
    const res = await app.inject({ url: '/probe/admin', headers: { authorization: `Bearer ${token}` } })
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { admin: 'a@test.com' })
  })
})
