import { describe, it, before, after, mock } from 'node:test'
import assert from 'node:assert/strict'
import { Agent, request } from 'node:http'
import jwt from 'jsonwebtoken'
import { buildApp } from './app'
import cloudinary from './lib/cloudinary'

describe('Paridad HTTP con la API anterior', () => {
  const app = buildApp()
  let base: string
  let auth: Record<string, string>

  before(async () => {
    process.env.JWT_SECRET ||= 'test_secret'
    auth = { Authorization: `Bearer ${jwt.sign({ id: 'a', email: 'a@test.com' }, process.env.JWT_SECRET)}` }
    // Ninguna prueba debe llegar a Cloudinary.
    mock.method(cloudinary.uploader, 'upload_stream', () => { throw new Error('no debe subir') })
    base = await app.listen({ port: 0, host: '127.0.0.1' })
  })

  after(async () => {
    app.server.closeAllConnections()
    await app.close()
    mock.restoreAll()
  })

  it('libera la conexión al rechazar un campo de archivo inesperado', async () => {
    const form = new FormData()
    form.set('other', new Blob([new Uint8Array(2_000_000)]), 'x.jpg')
    const encoded = new Request(base, { method: 'POST', body: form })
    const contentType = encoded.headers.get('content-type')!
    const body = Buffer.from(await encoded.arrayBuffer())
    // El cliente mantiene la conexión viva y la cierra después de leer la respuesta.
    const agent = new Agent({ keepAlive: true })
    await new Promise<void>((resolve, reject) => {
      const req = request(`${base}/api/admin/uploads`, { method: 'POST', agent, headers: { ...auth, 'Content-Type': contentType, 'Content-Length': body.length } }, (res) => {
        assert.equal(res.statusCode, 500)
        res.resume()
        res.on('end', () => resolve())
      })
      req.on('error', reject)
      req.end(body)
    })
    agent.destroy()
    await new Promise((r) => setTimeout(r, 1000))
    const open = await new Promise<number>((r) => app.server.getConnections((_, n) => r(n)))
    assert.equal(open, 0)
  })

  // Envía archivos con una conexión persistente y devuelve el estado y las conexiones abiertas.
  async function subir(partes: Array<[string, number, string]>) {
    const form = new FormData()
    for (const [campo, bytes, nombre] of partes) {
      form.append(campo, new Blob([new Uint8Array(bytes)]), nombre)
    }
    const encoded = new Request(base, { method: 'POST', body: form })
    const body = Buffer.from(await encoded.arrayBuffer())
    const agent = new Agent({ keepAlive: true })
    const status = await new Promise<number>((resolve, reject) => {
      const headers = { ...auth, 'Content-Type': encoded.headers.get('content-type')!, 'Content-Length': body.length }
      const req = request(`${base}/api/admin/uploads`, { method: 'POST', agent, headers }, (res) => {
        res.resume()
        res.on('end', () => resolve(res.statusCode!))
      })
      req.on('error', reject)
      req.end(body)
    })
    agent.destroy()
    await new Promise((r) => setTimeout(r, 1000))
    const abiertas = await new Promise<number>((r) => app.server.getConnections((_, n) => r(n)))
    return { status, abiertas }
  }

  const GRANDE = 6 * 1024 * 1024

  it('libera la conexión si a un archivo demasiado grande le sigue otro', async () => {
    for (const campo of ['file', 'other']) {
      const res = await subir([['file', GRANDE, 'a.jpg'], [campo, 2_000_000, 'b.jpg']])
      assert.deepEqual(res, { status: 500, abiertas: 0 }, campo)
    }
  })

  it('no deja que un archivo descartado y grande cambie la respuesta', async () => {
    assert.equal((await subir([['other', GRANDE, 'a.jpg']])).status, 500)
    assert.equal((await subir([['file', GRANDE, '']])).status, 400)
  })

  it('trata un archivo con nombre vacío como sin archivo', async () => {
    const res = await fetch(`${base}/api/admin/uploads`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'multipart/form-data; boundary=XX' },
      body: '--XX\r\nContent-Disposition: form-data; name="file"; filename=""\r\nContent-Type: application/octet-stream\r\n\r\n\r\n--XX--\r\n',
    })
    assert.equal(res.status, 400)
    assert.equal((await res.json() as any).message, 'No se recibió ningún archivo')
  })

  it('responde una URL mal codificada con el formato público', async () => {
    const res = await fetch(`${base}/api/products/%zz`)
    assert.equal(res.status, 400)
    assert.deepEqual(await res.json(), { code: 'INVALID_INPUT', message: "Failed to decode param '%zz'" })
  })

  it('conserva el mensaje de un body demasiado grande', async () => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a'.repeat(110 * 1024) }),
    })
    assert.equal(res.status, 413)
    assert.deepEqual(await res.json(), { code: 'INTERNAL_ERROR', message: 'request entity too large' })
  })
})
