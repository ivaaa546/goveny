import { describe, it, before, after, mock } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import type { FastifyInstance } from 'fastify'
import { buildApp } from './app'
import { requireAdmin } from './plugins/auth'
import { AppError } from './lib/errors'

const jwtSecret = 'test_secret'
let app: FastifyInstance

describe('Base de Fastify', () => {
  before(async () => {
    process.env.JWT_SECRET = jwtSecret
    // El resultado no debe depender de la configuración de despliegue del entorno.
    delete process.env.CORS_ORIGIN
    delete process.env.TRUST_PROXY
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
    app.inject({
      method: 'POST',
      url: '/probe/body',
      headers: { 'content-type': contentType, 'content-length': String(Buffer.byteLength(payload)) },
      payload,
    })

  it('responde el health check, con o sin barra final', async () => {
    for (const url of ['/health', '/health/', '/HEALTH']) {
      const res = await app.inject({ url })
      assert.equal(res.statusCode, 200, url)
      assert.deepEqual(res.json(), { status: 'ok' })
    }
  })

  it('respeta mayúsculas en los parámetros de ruta', async () => {
    const res = await app.inject({ url: '/probe/param/CAM-001' })
    assert.deepEqual(res.json(), { id: 'CAM-001' })
  })

  it('permite solo el origen de la tienda y todos los métodos de la API', async () => {
    const origin = 'http://localhost:3000'
    const allowed = await app.inject({ url: '/health', headers: { origin } })
    assert.equal(allowed.headers['access-control-allow-origin'], origin)
    const foreign = await app.inject({ url: '/health', headers: { origin: 'http://example.com' } })
    assert.equal(foreign.headers['access-control-allow-origin'], undefined)

    const preflight = await app.inject({
      method: 'OPTIONS',
      url: '/probe/body',
      headers: { origin, 'access-control-request-method': 'PATCH' },
    })
    assert.equal(preflight.statusCode, 204)
    for (const method of ['GET', 'PUT', 'PATCH', 'POST', 'DELETE']) {
      assert.match(String(preflight.headers['access-control-allow-methods']), new RegExp(method))
    }
    assert.equal((await app.inject({ method: 'OPTIONS', url: '/probe/body' })).statusCode, 204)
  })

  it('toma los orígenes permitidos de CORS_ORIGIN', async () => {
    process.env.CORS_ORIGIN = 'https://tienda.example/, https://www.tienda.example'
    const configured = buildApp()
    delete process.env.CORS_ORIGIN
    for (const [origin, expected] of [
      ['https://tienda.example', 'https://tienda.example'],
      ['https://www.tienda.example', 'https://www.tienda.example'],
      ['http://localhost:3000', undefined],
    ] as const) {
      const res = await configured.inject({ url: '/health', headers: { origin } })
      assert.equal(res.headers['access-control-allow-origin'], expected, origin)
    }
    await configured.close()
  })

  it('envía las cabeceras de seguridad', async () => {
    const res = await app.inject({ url: '/health' })
    assert.equal(res.headers['x-content-type-options'], 'nosniff')
    assert.equal(res.headers['x-frame-options'], 'SAMEORIGIN')
    assert.match(String(res.headers['strict-transport-security']), /max-age=\d+/)
    assert.match(String(res.headers['content-security-policy']), /default-src 'self'/)
  })

  it('trata un body JSON vacío como un objeto vacío', async () => {
    const res = await postJson('')
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { body: {} })
  })

  it('deja el body sin definir si no se envía longitud', async () => {
    const res = await app.inject({ method: 'POST', url: '/probe/body', headers: { 'content-type': 'application/json' } })
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { body: null })
  })

  it('conserva el mensaje de un JSON mal formado', async () => {
    const res = await postJson('{ broken')
    assert.match(res.json().message, /position 2/)
  })

  it('no escribe fragmentos del body en el log ante un JSON mal formado', async () => {
    const log = mock.method(console, 'error', () => {})
    try {
      const res = await postJson('{"password": secreto123}')
      assert.equal(res.statusCode, 400)
      const registrado = log.mock.calls.map((llamada) => llamada.arguments.join(' ')).join('\n')
      assert.match(registrado, /400 \(INVALID_INPUT\) - JSON mal formado/)
      assert.doesNotMatch(registrado, /secret|password/)
    } finally {
      log.mock.restore()
    }
  })

  it('ignora un body que no es JSON', async () => {
    const res = await postJson('plain', 'text/plain')
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { body: null })
  })

  it('rechaza con 400 INVALID_INPUT un JSON mal formado o que no es objeto', async () => {
    for (const payload of ['{ broken', '"text"']) {
      const res = await postJson(payload)
      assert.equal(res.statusCode, 400, payload)
      assert.equal(res.json().code, 'INVALID_INPUT')
    }
  })

  it('rechaza un body de más de 100 KB', async () => {
    const res = await postJson(JSON.stringify({ a: 'a'.repeat(110 * 1024) }))
    assert.equal(res.statusCode, 413)
    assert.equal(res.json().code, 'INTERNAL_ERROR')
  })

  it('serializa los errores de la aplicación con el formato público', async () => {
    const res = await app.inject({ url: '/probe/app-error' })
    assert.equal(res.statusCode, 409)
    assert.deepEqual(res.json(), { code: 'STOCK_CONFLICT', message: 'No stock', details: { available: 0 } })
  })

  it('oculta los detalles de errores internos', async () => {
    const res = await app.inject({ url: '/probe/crash' })
    assert.equal(res.statusCode, 500)
    assert.deepEqual(res.json(), { code: 'INTERNAL_ERROR', message: 'Ha ocurrido un error interno en el servidor' })
  })

  it('conserva los tres motivos de fallo de autenticación', async () => {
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

  it('exige token antes de informar una URL mal codificada en rutas admin', async () => {
    const res = await app.inject({ url: '/api/admin/orders/%zz' })
    assert.equal(res.statusCode, 401)
    assert.equal(res.json().details.reason, 'MISSING_TOKEN')
  })

  it('exige token en cualquier ruta bajo un prefijo admin', async () => {
    for (const url of ['/api/admin/settings', '/api/admin/products/a/b/c']) {
      assert.equal((await app.inject({ url })).statusCode, 401, url)
    }
    assert.equal((await app.inject({ url: '/api/unknown' })).statusCode, 404)
  })

  it('expone al administrador de un token válido', async () => {
    const token = jwt.sign({ id: '1', email: 'a@test.com' }, jwtSecret, { expiresIn: '1h' })
    const res = await app.inject({ url: '/probe/admin', headers: { authorization: `Bearer ${token}` } })
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { admin: 'a@test.com' })
  })
})
