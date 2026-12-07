import React from 'react';
import Image from 'next/image';
import {
  Baby,
  Bike,
  BookOpen,
  Camera,
  Car,
  Dumbbell,
  Footprints,
  Gamepad2,
  Gem,
  Gift,
  Glasses,
  Headphones,
  Heart,
  Home,
  Lamp,
  Laptop,
  Package,
  PawPrint,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sofa,
  Sparkles,
  Tag,
  Tv,
  Utensils,
  Watch,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import {
  CategoryIconKey,
  isCustomCategoryImageUrl,
  parseCategoryIconKey,
} from '@/lib/categoryIcons';

const ICON_COMPONENTS: Record<CategoryIconKey, LucideIcon> = {
  shirt: Shirt,
  footprints: Footprints,
  watch: Watch,
  gem: Gem,
  'shopping-bag': ShoppingBag,
  glasses: Glasses,
  smartphone: Smartphone,
  laptop: Laptop,
  headphones: Headphones,
  camera: Camera,
  'gamepad-2': Gamepad2,
  tv: Tv,
  home: Home,
  lamp: Lamp,
  sofa: Sofa,
  utensils: Utensils,
  sparkles: Sparkles,
  heart: Heart,
  dumbbell: Dumbbell,
  bike: Bike,
  baby: Baby,
  'paw-print': PawPrint,
  'book-open': BookOpen,
  wrench: Wrench,
  car: Car,
  gift: Gift,
  tag: Tag,
  package: Package,
};

interface CategoryIconProps {
  imageUrl?: string | null;
  iconKey?: CategoryIconKey | null;
  fallbackKey?: CategoryIconKey;
  className?: string;
}

export const CategoryIcon = ({
  imageUrl,
  iconKey,
  fallbackKey,
  className = 'h-4 w-4 shrink-0',
}: CategoryIconProps) => {
  const resolvedKey = iconKey ?? parseCategoryIconKey(imageUrl);

  if (resolvedKey) {
    const Icon = ICON_COMPONENTS[resolvedKey];
    if (Icon) {
      return <Icon className={className} aria-hidden="true" />;
    }
  }

  if (isCustomCategoryImageUrl(imageUrl)) {
    return (
      <Image
        src={imageUrl!}
        alt=""
        width={28}
        height={28}
        unoptimized
        className="h-7 w-7 shrink-0 rounded-full object-cover"
      />
    );
  }

  if (fallbackKey) {
    const FallbackIcon = ICON_COMPONENTS[fallbackKey];
    if (FallbackIcon) {
      return <FallbackIcon className={className} aria-hidden="true" />;
    }
  }

  return null;
};
