import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import { buildApp } from './app'

// Los cuerpos son inválidos a propósito: cuentan para el límite sin consultar la base.
const post = (app: ReturnType<typeof buildApp>, url: string, remoteAddress = '10.0.0.1') =>
  app.inject({ method: 'POST', url, payload: {}, remoteAddress, headers: { origin: 'http://localhost:3000' } })

describe('Límite de solicitudes', () => {
  // El resultado no debe depender de la configuración de despliegue del entorno.
  before(() => {
    delete process.env.CORS_ORIGIN
    delete process.env.TRUST_PROXY
  })

  for (const [name, url, max] of [['el login', '/api/auth/login', 10], ['los pedidos', '/api/orders', 20]] as const) {
    it(`limita ${name} a ${max} solicitudes por IP`, async () => {
      const app = buildApp()
      for (let i = 0; i < max; i++) assert.equal((await post(app, url)).statusCode, 400)

      const blocked = await post(app, url)
      assert.equal(blocked.statusCode, 429)
      assert.deepEqual(blocked.json(), {
        code: 'TOO_MANY_REQUESTS',
        message: 'Demasiadas solicitudes. Inténtalo de nuevo más tarde',
      })
      assert.ok(Number(blocked.headers['retry-after']) > 0)
      assert.ok(blocked.headers['access-control-allow-origin'])
      // Variar mayúsculas o la barra final no reinicia el contador.
      assert.equal((await post(app, `${url.toUpperCase()}/`)).statusCode, 429)
      assert.equal((await post(app, url, '10.0.0.2')).statusCode, 400)
      await app.close()
    })
  }

  it('cuenta por la IP real solo detrás de un proxy declarado en TRUST_PROXY', async () => {
    process.env.TRUST_PROXY = '10.0.0.1'
    const app = buildApp({ rateLimits: { login: { max: 1, timeWindow: 60_000 }, orders: { max: 1, timeWindow: 60_000 } } })
    delete process.env.TRUST_PROXY
    const login = async (remoteAddress: string, client: string) =>
      (await app.inject({
        method: 'POST', url: '/api/auth/login', payload: {}, remoteAddress, headers: { 'x-forwarded-for': client },
      })).statusCode

    assert.equal(await login('10.0.0.1', '203.0.113.1'), 400)
    assert.equal(await login('10.0.0.1', '203.0.113.2'), 400)
    assert.equal(await login('10.0.0.1', '203.0.113.1'), 429)
    // Un cliente directo no puede cambiar de IP inventando el encabezado.
    assert.equal(await login('198.51.100.9', '203.0.113.3'), 400)
    assert.equal(await login('198.51.100.9', '203.0.113.4'), 429)
    await app.close()
  })

  it('no reinicia el contador con codificación ni con otra IPv6 del mismo /64', async () => {
    const one = { max: 1, timeWindow: 60_000 }
    const app = buildApp({ rateLimits: { login: one, orders: one } })
    assert.equal((await post(app, '/api/auth/login', '2001:db8:1:1::1')).statusCode, 400)
    assert.equal((await post(app, '/api/auth/%6Cogin', '2001:db8:1:1::2')).statusCode, 429)
    await app.close()
  })

  it('no limita las rutas de lectura', async () => {
    const app = buildApp()
    for (let i = 0; i < 40; i++) assert.equal((await app.inject({ url: '/health' })).statusCode, 200)
    await app.close()
  })
})
