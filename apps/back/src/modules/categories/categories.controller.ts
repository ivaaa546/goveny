import type { FastifyReply } from 'fastify'
import type { ApiRequest } from '../../types/http'
import * as categoriesService from './categories.service'

// GET /api/categories — público
export async function listActive(req: ApiRequest, reply: FastifyReply) {
  const categories = await categoriesService.listActive()
  return reply.send(categories)
}

// GET /api/admin/categories — admin
export async function listAll(req: ApiRequest, reply: FastifyReply) {
  const categories = await categoriesService.listAll()
  return reply.send(categories)
}

// POST /api/admin/categories
export async function create(req: ApiRequest, reply: FastifyReply) {
  const category = await categoriesService.create(req.body as any)
  return reply.code(201).send(category)
}

// PUT /api/admin/categories/:id
export async function update(req: ApiRequest, reply: FastifyReply) {
  const category = await categoriesService.update(req.params.id as string, req.body)
  return reply.send(category)
}

// PATCH /api/admin/categories/:id/status
export async function toggleStatus(req: ApiRequest, reply: FastifyReply) {
  const category = await categoriesService.toggleStatus(req.params.id as string)
  return reply.send(category)
}

// DELETE /api/admin/categories/:id
export async function remove(req: ApiRequest, reply: FastifyReply) {
  await categoriesService.remove(req.params.id as string)
  return reply.code(204).send()
}
