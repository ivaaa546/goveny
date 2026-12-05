import type { FastifyInstance } from 'fastify'
import { AppError } from '../lib/errors'

// Mirrors express.json(): empty JSON is {}, only objects and arrays are accepted,
// and other content types leave the body undefined instead of failing with 415.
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
