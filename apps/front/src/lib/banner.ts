export interface BannerItem {
  imageUrl: string;
  text?: string | null;
  linkUrl?: string | null;
}

export interface SecondaryBannerEntry<T extends BannerItem = BannerItem> {
  item: T;
  index: number;
  isActive: boolean;
}

/**
 * Selects 2 secondary banner cards to display side-by-side below the main hero banner.
 * - 0 or 1 banner: returns empty (no redundant row below).
 * - 2 banners: returns both banners as interactive cards highlighting the active slide.
 * - 3+ banners: returns the next 2 non-active banners wrapping around the array.
 */
export function getSecondaryBanners<T extends BannerItem>(
  banners: T[],
  activeIndex: number
): SecondaryBannerEntry<T>[] {
  if (banners.length <= 1) return [];

  const normalizedActive = ((activeIndex % banners.length) + banners.length) % banners.length;

  if (banners.length === 2) {
    return banners.map((item, idx) => ({
      item,
      index: idx,
      isActive: idx === normalizedActive,
    }));
  }

  const result: SecondaryBannerEntry<T>[] = [];
  for (let offset = 1; offset <= 2; offset++) {
    const idx = (normalizedActive + offset) % banners.length;
    result.push({
      item: banners[idx],
      index: idx,
      isActive: false,
    });
  }
  return result;
}
