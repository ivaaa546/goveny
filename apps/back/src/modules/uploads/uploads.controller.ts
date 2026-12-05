import type { FastifyReply, FastifyRequest } from 'fastify'
import { uploadImage } from '../../lib/cloudinary'
import { AppError } from '../../lib/errors'

// Acepta un único campo `file` y campos de texto, en cualquier orden.
async function readForm(req: FastifyRequest) {
  let file: Buffer | undefined
  let kind: unknown

  if (!req.isMultipart()) return { file, kind }

  let rejected: Error | undefined

  for await (const part of req.parts()) {
    if (part.type === 'field') {
      if (part.fieldname === 'kind') kind = part.value
      continue
    }
    // Todo archivo descartado debe consumirse o la conexión queda abierta.
    // Un archivo sin nombre equivale a no haber enviado ninguno.
    if (!part.filename || rejected) {
      part.file.resume()
      continue
    }
    // Nunca se lanza dentro del ciclo: primero hay que consumir toda la petición.
    // Un Error genérico conserva la respuesta 500 anterior en estos casos.
    if (part.fieldname !== 'file' || file) {
      rejected = new Error('Campo de archivo inesperado')
      part.file.resume()
      continue
    }
    file = await part.toBuffer()
    if (part.file.truncated) rejected = new Error('El archivo supera el tamaño máximo')
  }

  if (rejected) throw rejected

  return { file, kind }
}

export async function upload(req: FastifyRequest, reply: FastifyReply) {
  const { file, kind } = await readForm(req)
  if (!file) {
    throw AppError.badRequest('No se recibió ningún archivo')
  }
  const isLogo = kind === 'logo'
  const url = await uploadImage(file, isLogo ? 'ecommerce/logos' : 'ecommerce', isLogo)
  return reply.send({ url })
}
