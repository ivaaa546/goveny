import type { FastifyRequest } from 'fastify'

// Los controladores y servicios validan la entrada; por eso aquí el tipado es flexible.
export type ApiRequest = FastifyRequest<{
  Params: Record<string, string>
  Querystring: Record<string, unknown>
  Body: Record<string, any>
}>
