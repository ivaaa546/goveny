import type { FastifyReply } from 'fastify'
import type { ApiRequest } from '../../types/http'
import * as authService from './auth.service'
import { AppError } from '../../lib/errors'

export async function login(req: ApiRequest, reply: FastifyReply) {
  const { email, password } = req.body
  if (!email || !password) {
    throw AppError.badRequest('Email y contraseña son requeridos')
  }
  const result = await authService.login(email, password)
  return reply.send(result)
}
