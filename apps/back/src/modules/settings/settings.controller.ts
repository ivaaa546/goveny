import type { FastifyReply } from 'fastify'
import type { ApiRequest } from '../../types/http'
import * as settingsService from './settings.service'
import { ShippingType } from '../../types/domain'
import { AppError } from '../../lib/errors'
import {
  validateBanner,
  validateBanners,
  validateMetaPixelId,
  validateQuickLinks,
  validateUrl,
} from './settings.validation'

export async function getSettings(req: ApiRequest, reply: FastifyReply) {
  const settings = await settingsService.getSettings()
  return reply.send({
    storeName: settings.storeName,
    logoUrl: settings.logoUrl,
    footerTagline: settings.footerTagline,
    footerCopyright: settings.footerCopyright,
    metaPixelId: settings.metaPixelId,
    quickLinksActive: settings.quickLinksActive,
    quickLinks: settings.quickLinks,
    shipping: { type: settings.shippingType, amount: Number(settings.shippingAmount) },
    banner: { // legacy
      imageUrl: settings.bannerImageUrl,
      text: settings.bannerText,
      linkUrl: settings.bannerLinkUrl,
    },
    banners: settings.banners // Nuevo array de slider
  })
}

export async function updateStoreName(req: ApiRequest, reply: FastifyReply) {
  const { storeName } = req.body
  if (!storeName || String(storeName).trim() === '') {
    throw AppError.badRequest('storeName es requerido')
  }
  const settings = await settingsService.updateStoreName(String(storeName).trim())
  return reply.send(settings)
}

export async function updateLogo(req: ApiRequest, reply: FastifyReply) {
  const settings = await settingsService.updateLogo(validateUrl(String(req.body.logoUrl || '')))
  return reply.send({ logoUrl: settings.logoUrl })
}

export async function updateFooter(req: ApiRequest, reply: FastifyReply) {
  const settings = await settingsService.updateFooter({
    tagline: String(req.body.tagline || '').trim(),
    copyright: String(req.body.copyright || '').trim(),
  })
  return reply.send({ footerTagline: settings.footerTagline, footerCopyright: settings.footerCopyright })
}

export async function updateMetaPixel(req: ApiRequest, reply: FastifyReply) {
  const settings = await settingsService.updateMetaPixel(validateMetaPixelId(req.body.metaPixelId))
  return reply.send({ metaPixelId: settings.metaPixelId })
}

export async function updateQuickLinks(req: ApiRequest, reply: FastifyReply) {
  const { active, links } = req.body
  const settings = await settingsService.updateQuickLinks({ active: Boolean(active), links: validateQuickLinks(links) })
  return reply.send(settings)
}

export async function updateShipping(req: ApiRequest, reply: FastifyReply) {
  const { type, amount } = req.body
  if (!type || !['FREE', 'FIXED'].includes(type)) {
    throw AppError.badRequest('Tipo de envío inválido. Debe ser FREE o FIXED')
  }
  const numAmount = amount !== undefined ? Number(amount) : undefined
  if (type === 'FIXED' && numAmount !== undefined && (isNaN(numAmount) || numAmount < 0)) {
    throw AppError.badRequest('El monto de envío debe ser un número mayor o igual a 0')
  }
  const settings = await settingsService.updateShipping({ type: type as ShippingType, amount: numAmount })
  return reply.send(settings)
}

export async function updateBanner(req: ApiRequest, reply: FastifyReply) {
  const { imageUrl, text, linkUrl } = validateBanner(req.body)
  const settings = await settingsService.updateBanner({ imageUrl, text, linkUrl })
  return reply.send(settings)
}

export async function updateBannerSlider(req: ApiRequest, reply: FastifyReply) {
  const { banners } = req.body
  const result = await settingsService.updateBannerSlider(validateBanners(banners))
  return reply.send(result)
}
