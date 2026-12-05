import type { FastifyReply } from 'fastify'
import type { ApiRequest } from '../../types/http'
import * as ordersService from './orders.service'
import { validateCreateOrderPayload } from './orders.validation'
import { OrderStatus } from '../../types/domain'

export async function createOrder(req: ApiRequest, reply: FastifyReply) {
  const validatedData = validateCreateOrderPayload(req.body)
  const order = await ordersService.createOrder(validatedData)
  return reply.code(201).send(order)
}

export async function listAll(req: ApiRequest, reply: FastifyReply) {
  const { status } = req.query
  const orders = await ordersService.listAll({
    status: status as OrderStatus | undefined,
  })
  return reply.send(orders)
}

export async function getById(req: ApiRequest, reply: FastifyReply) {
  const order = await ordersService.getById(req.params.id as string)
  return reply.send(order)
}

export async function advanceStatus(req: ApiRequest, reply: FastifyReply) {
  const actor = req.admin?.email || req.body.actor || 'ADMIN'
  const order = await ordersService.advanceStatus(
    req.params.id as string,
    req.body.status,
    req.body.reason,
    actor
  )
  return reply.send(order)
}

export async function cancelOrder(req: ApiRequest, reply: FastifyReply) {
  const actor = req.admin?.email || req.body.actor || 'ADMIN'
  const order = await ordersService.cancelOrder(
    req.params.id as string,
    req.body.reason,
    actor
  )
  return reply.send(order)
}

export async function returnOrder(req: ApiRequest, reply: FastifyReply) {
  const actor = req.admin?.email || req.body.actor || 'ADMIN'
  const order = await ordersService.returnOrder(
    req.params.id as string,
    req.body.reason,
    actor,
    req.body.items
  )
  return reply.send(order)
}

export async function markReturning(req: ApiRequest, reply: FastifyReply) {
  const actor = req.admin?.email || req.body.actor || 'ADMIN'
  const order = await ordersService.markOrderReturning(req.params.id as string, req.body.reason, actor)
  return reply.send(order)
}
