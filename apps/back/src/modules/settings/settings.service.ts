import * as repository from './settings.repository'
import { ShippingType } from '../../types/domain'

// T-025
export async function getSettings() {
  let settings = await repository.findSettings()
  if (!settings) {
    settings = await repository.createSettings({
      shippingType: ShippingType.FIXED,
      shippingAmount: 30,
      footerTagline: null,
      footerCopyright: 'Todos los derechos reservados.',
    })
  }
  
  const banners = await repository.listBanners();

  const defaultQuickLinks = [
    { text: '🔥 Ofertas', url: '/productos' },
    { text: '✨ Lo + Nuevo', url: '/productos' },
    { text: '📱 Tecnología', url: '/productos?category=tecnologia' },
    { text: '👟 Moda', url: '/productos?category=moda' },
    { text: '🚚 Envíos', url: '#' },
    { text: '💬 WhatsApp', url: '#' },
  ];

  return { 
    ...settings, 
    quickLinks: settings.quickLinks || defaultQuickLinks,
    banners 
  }
}

export async function updateShipping(data: { type: ShippingType; amount?: number }) {
  const settings = await getSettings()
  return repository.updateSettings(settings.id, {
      shippingType: data.type,
      shippingAmount: data.type === ShippingType.FREE ? 0 : (data.amount ?? 30),
    })
}

export async function updateStoreName(storeName: string) {
  const settings = await getSettings()
  return repository.updateSettings(settings.id, { storeName })
}

export async function updateLogo(logoUrl: string) {
  const settings = await getSettings()
  return repository.updateSettings(settings.id, { logoUrl: logoUrl || null })
}

export async function updateFooter(data: { tagline: string; copyright: string }) {
  const settings = await getSettings()
  return repository.updateSettings(settings.id, { footerTagline: data.tagline || null, footerCopyright: data.copyright || null })
}

export async function updateMetaPixel(metaPixelId: string) {
  const settings = await getSettings()
  return repository.updateSettings(settings.id, { metaPixelId: metaPixelId || null })
}

export async function updateQuickLinks(data: { active: boolean, links: any[] }) {
  const settings = await getSettings()
  return repository.updateSettings(settings.id, {
      quickLinksActive: data.active,
      quickLinks: data.links
    })
}

// Mantener por compatibilidad backward
export async function updateBanner(data: {
  imageUrl?: string
  text?: string
  linkUrl?: string
}) {
  const settings = await getSettings()
  return repository.updateSettings(settings.id, {
      bannerImageUrl: data.imageUrl,
      bannerText: data.text,
      bannerLinkUrl: data.linkUrl,
    })
}

export async function updateBannerSlider(banners: { imageUrl: string, text?: string, linkUrl?: string }[]) {
  // Elimina los actuales
  await repository.deleteBanners();
  
  // Inserta los nuevos
  if (banners && banners.length > 0) {
    const dataToInsert = banners.map((b, index) => ({
      imageUrl: b.imageUrl,
      text: b.text || null,
      linkUrl: b.linkUrl || null,
      order: index
    }));
    await repository.createBanners(dataToInsert);
  }
  
  return repository.listBanners();
}
