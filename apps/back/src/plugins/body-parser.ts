import type { FastifyInstance } from 'fastify'
import { AppError } from '../lib/errors'

// El mensaje de JSON.parse es el que la API devolvía ante un JSON mal formado.
function syntaxError(text: string, fallback: Error): Error {
  try {
    JSON.parse(text)
    return fallback
  } catch (err) {
    return Object.assign(err as Error, { statusCode: 400 })
  }
}

// Conserva el contrato anterior de la API: un JSON vacío es {}, solo se aceptan objetos
// y arreglos, y otros tipos de contenido dejan el body sin definir en lugar de fallar con 415.
export function registerBodyParsers(app: FastifyInstance): void {
  const parseJson = app.getDefaultJsonParser('error', 'error')

  app.removeAllContentTypeParsers()

  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, body, done) => {
    // Sin longitud ni envío por partes no hay body: no debe convertirse en {}.
    const { 'content-length': length, 'transfer-encoding': encoding } = request.headers
    if (length === undefined && encoding === undefined) return done(null, undefined)

    const text = body as string
    if (text.length === 0) return done(null, {})
    if (!/^\s*[{[]/.test(text)) {
      return done(AppError.badRequest('Datos de entrada inválidos'))
    }
    parseJson(request, text, (err, value) => done(err ? syntaxError(text, err) : null, value))
  })

  app.addContentTypeParser('*', (_request, payload, done) => {
    payload.resume()
    done(null, undefined)
  })
}
