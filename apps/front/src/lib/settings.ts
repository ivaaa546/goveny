export interface SettingsBanner {
  imageUrl: string;
  text: string | null;
  linkUrl: string | null;
}

export interface QuickLink {
  text: string;
  url: string;
}

/** Forma que usa el panel de configuración, con valores por defecto ya aplicados. */
export interface AdminSettingsData {
  storeName: string;
  logoUrl: string;
  shipping: { type: string; amount: string };
  banners: SettingsBanner[];
  quickLinksActive: boolean;
  quickLinks: QuickLink[];
  footerTagline: string;
  footerCopyright: string;
  metaPixelId: string;
}

/** Respuesta pública de /settings; todo es opcional salvo el envío. */
export interface RawSettings {
  storeName?: string;
  logoUrl?: string;
  metaPixelId?: string;
  footerTagline?: string;
  footerCopyright?: string;
  quickLinksActive?: boolean;
  quickLinks?: QuickLink[];
  shipping: { type: string; amount: number | string };
  banners?: SettingsBanner[];
  banner?: SettingsBanner | null;
}

export const DEFAULT_SETTINGS: AdminSettingsData = {
  storeName: 'E-COMMERCE',
  logoUrl: '',
  shipping: { type: 'FIXED', amount: '30' },
  banners: [],
  quickLinksActive: true,
  quickLinks: [],
  footerTagline: 'Tu tienda de confianza con pago contra entrega en toda Guatemala.',
  footerCopyright: 'Todos los derechos reservados. Pago contra entrega garantizado.',
  metaPixelId: '',
};

/** Completa con valores por defecto lo que el servidor no envía o envía vacío. */
export function normalizeSettings(raw: RawSettings): AdminSettingsData {
  // Si ya hay campañas en el arreglo se usan; si no, se cae en el banner legacy cuando existe
  const banners =
    raw.banners && raw.banners.length > 0
      ? raw.banners
      : raw.banner?.imageUrl
      ? [raw.banner]
      : DEFAULT_SETTINGS.banners;

  return {
    storeName: raw.storeName || DEFAULT_SETTINGS.storeName,
    logoUrl: raw.logoUrl || DEFAULT_SETTINGS.logoUrl,
    metaPixelId: raw.metaPixelId || DEFAULT_SETTINGS.metaPixelId,
    footerTagline: raw.footerTagline || DEFAULT_SETTINGS.footerTagline,
    footerCopyright: raw.footerCopyright || DEFAULT_SETTINGS.footerCopyright,
    quickLinksActive: raw.quickLinksActive !== undefined ? raw.quickLinksActive : DEFAULT_SETTINGS.quickLinksActive,
    quickLinks: raw.quickLinks || DEFAULT_SETTINGS.quickLinks,
    shipping: { type: raw.shipping.type, amount: String(raw.shipping.amount) },
    banners,
  };
}
