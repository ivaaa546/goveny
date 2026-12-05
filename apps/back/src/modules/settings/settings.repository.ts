import type { Prisma } from '@prisma/client'
import { db } from '../../lib/database'

export function findSettings() {
  return db.setting.findFirst()
}

export function createSettings(data: Prisma.SettingCreateInput) {
  return db.setting.create({ data })
}

export function updateSettings(id: string, data: Prisma.SettingUpdateInput) {
  return db.setting.update({ where: { id }, data })
}

export function listBanners() {
  return db.bannerSlide.findMany({ orderBy: { order: 'asc' } })
}

export function deleteBanners() {
  return db.bannerSlide.deleteMany()
}

export function createBanners(data: Prisma.BannerSlideCreateManyInput[]) {
  return db.bannerSlide.createMany({ data })
}
