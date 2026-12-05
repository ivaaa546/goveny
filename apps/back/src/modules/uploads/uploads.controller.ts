import type { FastifyReply, FastifyRequest } from 'fastify'
import { uploadImage } from '../../lib/cloudinary'
import { AppError } from '../../lib/errors'

// Acepta un único campo `file` y campos de texto, en cualquier orden.
async function readForm(req: FastifyRequest) {
  let file: Buffer | undefined
  let kind: unknown

  if (!req.isMultipart()) return { file, kind }

  for await (const part of req.parts()) {
    if (part.type === 'field') {
      if (part.fieldname === 'kind') kind = part.value
      continue
    }
    // Un Error genérico conserva la respuesta 500 anterior en estos casos.
    if (part.fieldname !== 'file' || file) throw new Error('Campo de archivo inesperado')
    try {
      file = await part.toBuffer()
    } catch {
      throw new Error('El archivo supera el tamaño máximo')
    }
  }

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
