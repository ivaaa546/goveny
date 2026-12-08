import type { FastifyReply } from 'fastify'
import type { ApiRequest } from '../../types/http'
import * as productsService from './products.service'

export async function listActive(req: ApiRequest, reply: FastifyReply) {
  const { category, search, ids } = req.query
  const idsArray = typeof ids === 'string' ? ids.split(',').map((id) => id.trim()).filter(Boolean) : undefined
  const products = await productsService.listActive({
    categorySlug: category as string | undefined,
    search: search as string | undefined,
    ids: idsArray,
  })
  return reply.send(products)
}

export async function getBySlug(req: ApiRequest, reply: FastifyReply) {
  const product = await productsService.getBySlug(req.params.slug as string)
  return reply.send(product)
}

export async function listAll(req: ApiRequest, reply: FastifyReply) {
  const products = await productsService.listAll()
  return reply.send(products)
}

export async function create(req: ApiRequest, reply: FastifyReply) {
  const product = await productsService.create(req.body as any)
  return reply.code(201).send(product)
}

export async function update(req: ApiRequest, reply: FastifyReply) {
  const product = await productsService.update(req.params.id as string, req.body)
  return reply.send(product)
}

export async function toggleStatus(req: ApiRequest, reply: FastifyReply) {
  const product = await productsService.toggleStatus(req.params.id as string)
  return reply.send(product)
}

export async function updateStock(req: ApiRequest, reply: FastifyReply) {
  const product = await productsService.updateStock(req.params.id as string, req.body.stock, req.admin?.email || 'ADMIN')
  return reply.send(product)
}

export async function toggleFeatured(req: ApiRequest, reply: FastifyReply) {
  const product = await productsService.toggleFeatured(req.params.id as string)
  return reply.send(product)
}

export async function remove(req: ApiRequest, reply: FastifyReply) {
  await productsService.remove(req.params.id as string)
  return reply.code(204).send()
}

// Endpoints de variantes (T-008, RF-001)
export async function listVariants(req: ApiRequest, reply: FastifyReply) {
  const variants = await productsService.listVariants(req.params.id as string)
  return reply.send(variants)
}

export async function createVariant(req: ApiRequest, reply: FastifyReply) {
  const variant = await productsService.createVariant(req.params.id as string, req.body as any)
  return reply.code(201).send(variant)
}

export async function updateVariant(req: ApiRequest, reply: FastifyReply) {
  const variant = await productsService.updateVariant(
    req.params.id as string,
    req.params.variantId as string,
    req.body
  )
  return reply.send(variant)
}

export async function deleteVariant(req: ApiRequest, reply: FastifyReply) {
  await productsService.deleteVariant(
    req.params.id as string,
    req.params.variantId as string
  )
  return reply.code(204).send()
}
