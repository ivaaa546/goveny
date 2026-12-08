import type { FastifyReply } from 'fastify'
import type { ApiRequest } from '../../types/http'
import * as pagesService from './pages.service'
import { validatePageInput } from './pages.validation'

// GET /api/pages — público: enlaces del footer
export async function listFooter(req: ApiRequest, reply: FastifyReply) {
  return reply.send(await pagesService.listFooter())
}

// GET /api/pages/:slug — público: solo páginas publicadas
export async function getPublished(req: ApiRequest, reply: FastifyReply) {
  const page = await pagesService.getPublished(req.params.slug as string)
  return reply.send({ title: page.title, slug: page.slug, content: page.content, updatedAt: page.updatedAt })
}

// GET /api/admin/pages
export async function listAll(req: ApiRequest, reply: FastifyReply) {
  return reply.send(await pagesService.listAll())
}

// POST /api/admin/pages
export async function create(req: ApiRequest, reply: FastifyReply) {
  const page = await pagesService.create(validatePageInput(req.body))
  return reply.code(201).send(page)
}

// PUT /api/admin/pages/:id
export async function update(req: ApiRequest, reply: FastifyReply) {
  const page = await pagesService.update(req.params.id as string, validatePageInput(req.body))
  return reply.send(page)
}

// DELETE /api/admin/pages/:id
export async function remove(req: ApiRequest, reply: FastifyReply) {
  await pagesService.remove(req.params.id as string)
  return reply.code(204).send()
}
