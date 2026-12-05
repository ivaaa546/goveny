import type { FastifyReply } from 'fastify'
import type { ApiRequest } from '../../types/http'
import * as inventoryService from './inventory.service'
import { InventoryFilter, AdjustmentPayload } from './inventory.types'

export async function list(req: ApiRequest, reply: FastifyReply) {
  const { search, filter, page, limit } = req.query

  const result = await inventoryService.listInventoryItems({
    search: typeof search === 'string' ? search : undefined,
    filter: (typeof filter === 'string' ? filter : undefined) as InventoryFilter | undefined,
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  })

  return reply.send(result)
}

export async function getById(req: ApiRequest, reply: FastifyReply) {
  const inventoryItemId = String(req.params.inventoryItemId)
  const item = await inventoryService.getInventoryItemById(inventoryItemId)
  return reply.send(item)
}

export async function getMovements(req: ApiRequest, reply: FastifyReply) {
  const inventoryItemId = String(req.params.inventoryItemId)
  const { page, limit } = req.query

  const result = await inventoryService.getInventoryMovements(inventoryItemId, {
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  })

  return reply.send(result)
}

export async function adjust(req: ApiRequest, reply: FastifyReply) {
  const inventoryItemId = String(req.params.inventoryItemId)
  const payload = req.body as AdjustmentPayload
  const actor = req.admin?.email || 'ADMIN'

  const result = await inventoryService.adjustInventoryItem(inventoryItemId, payload, actor)
  return result
}
