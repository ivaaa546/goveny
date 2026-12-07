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
 * Selects up to 3 secondary banner cards to display side-by-side below the main hero banner.
 * - 0 or 1 banner: returns empty (no redundant row below).
 * - 2 or 3 banners: returns all banners as interactive cards highlighting the active slide.
 * - 4+ banners: returns the next 3 non-active banners wrapping around the array.
 */
export function getSecondaryBanners<T extends BannerItem>(
  banners: T[],
  activeIndex: number
): SecondaryBannerEntry<T>[] {
  if (banners.length <= 1) return [];

  const normalizedActive = ((activeIndex % banners.length) + banners.length) % banners.length;

  if (banners.length <= 3) {
    return banners.map((item, idx) => ({
      item,
      index: idx,
      isActive: idx === normalizedActive,
    }));
  }

  const result: SecondaryBannerEntry<T>[] = [];
  for (let offset = 1; offset <= 3; offset++) {
    const idx = (normalizedActive + offset) % banners.length;
    result.push({
      item: banners[idx],
      index: idx,
      isActive: false,
    });
  }
  return result;
}
