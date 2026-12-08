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

const LEGACY_FOOTER_TAGLINE_PATTERN = /^Tu tienda de confianza con pago contra entrega en toda Guatemala\.?$/i;
const LEGACY_FOOTER_COPYRIGHT_PATTERN = /\s*Pago contra entrega garantizado\.?/gi;

export const DEFAULT_SETTINGS: AdminSettingsData = {
  storeName: 'E-COMMERCE',
  logoUrl: '',
  shipping: { type: 'FIXED', amount: '30' },
  banners: [],
  quickLinksActive: true,
  quickLinks: [],
  footerTagline: '',
  footerCopyright: 'Todos los derechos reservados.',
  metaPixelId: '',
};

/** Resuelve los textos del footer descartando las frases legadas de pago contra entrega. */
export function resolveFooterText(raw?: {
  footerTagline?: string | null;
  footerCopyright?: string | null;
}): { footerTagline: string; footerCopyright: string } {
  const rawTagline = raw?.footerTagline?.trim() ?? '';
  const footerTagline = LEGACY_FOOTER_TAGLINE_PATTERN.test(rawTagline) ? '' : rawTagline;

  const rawCopyright = (raw?.footerCopyright ?? '')
    .replace(LEGACY_FOOTER_COPYRIGHT_PATTERN, '')
    .trim();
  const footerCopyright = rawCopyright || DEFAULT_SETTINGS.footerCopyright;

  return { footerTagline, footerCopyright };
}

/** Completa con valores por defecto lo que el servidor no envía o envía vacío. */
export function normalizeSettings(raw: RawSettings): AdminSettingsData {
  // Si ya hay campañas en el arreglo se usan; si no, se cae en el banner legacy cuando existe
  const banners =
    raw.banners && raw.banners.length > 0
      ? raw.banners
      : raw.banner?.imageUrl
      ? [raw.banner]
      : DEFAULT_SETTINGS.banners;

  const { footerTagline, footerCopyright } = resolveFooterText(raw);

  return {
    storeName: raw.storeName || DEFAULT_SETTINGS.storeName,
    logoUrl: raw.logoUrl || DEFAULT_SETTINGS.logoUrl,
    metaPixelId: raw.metaPixelId || DEFAULT_SETTINGS.metaPixelId,
    footerTagline,
    footerCopyright,
    quickLinksActive: raw.quickLinksActive !== undefined ? raw.quickLinksActive : DEFAULT_SETTINGS.quickLinksActive,
    quickLinks: raw.quickLinks || DEFAULT_SETTINGS.quickLinks,
    shipping: { type: raw.shipping.type, amount: String(raw.shipping.amount) },
    banners,
  };
}
