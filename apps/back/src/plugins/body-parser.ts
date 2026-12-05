import type { FastifyInstance } from 'fastify'
import { AppError } from '../lib/errors'

// Imita a express.json(): un JSON vacío es {}, solo se aceptan objetos y arreglos,
// y otros tipos de contenido dejan el body sin definir en lugar de fallar con 415.
export function registerBodyParsers(app: FastifyInstance): void {
  const parseJson = app.getDefaultJsonParser('error', 'error')

  app.removeAllContentTypeParsers()

  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, body, done) => {
    const text = body as string
    if (text.length === 0) return done(null, {})
    if (!/^\s*[{[]/.test(text)) {
      return done(AppError.badRequest('Datos de entrada inválidos'))
    }
    parseJson(request, text, done)
  })

  app.addContentTypeParser('*', (_request, payload, done) => {
    payload.resume()
    done(null, undefined)
  })
}
