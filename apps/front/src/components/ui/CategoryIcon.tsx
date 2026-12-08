import React from 'react';
import Image from 'next/image';
import {
  Apple,
  Baby,
  Backpack,
  Bath,
  Bed,
  Bike,
  BookOpen,
  Briefcase,
  Cake,
  Camera,
  Car,
  Cat,
  Coffee,
  Cookie,
  Cpu,
  Crown,
  Dog,
  Dumbbell,
  Fish,
  Flame,
  Flower2,
  Footprints,
  Gamepad2,
  Gem,
  Gift,
  Glasses,
  Guitar,
  Hammer,
  Headphones,
  Heart,
  Home,
  Lamp,
  Laptop,
  Milk,
  Monitor,
  Mouse,
  Music,
  Package,
  Palette,
  PawPrint,
  Pill,
  Pizza,
  Plane,
  Plug,
  Printer,
  Puzzle,
  Scissors,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sofa,
  Sparkles,
  Speaker,
  Sprout,
  Stethoscope,
  Store,
  Tablet,
  Tag,
  Tent,
  Trophy,
  Truck,
  Tv,
  Umbrella,
  Utensils,
  Watch,
  Wine,
  Wrench,
  Zap,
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
  apple: Apple,
  coffee: Coffee,
  pizza: Pizza,
  wine: Wine,
  cake: Cake,
  cookie: Cookie,
  milk: Milk,
  'flower-2': Flower2,
  sprout: Sprout,
  music: Music,
  guitar: Guitar,
  palette: Palette,
  scissors: Scissors,
  briefcase: Briefcase,
  backpack: Backpack,
  plane: Plane,
  tent: Tent,
  bed: Bed,
  bath: Bath,
  hammer: Hammer,
  pill: Pill,
  stethoscope: Stethoscope,
  plug: Plug,
  cpu: Cpu,
  printer: Printer,
  mouse: Mouse,
  monitor: Monitor,
  tablet: Tablet,
  speaker: Speaker,
  puzzle: Puzzle,
  trophy: Trophy,
  fish: Fish,
  cat: Cat,
  dog: Dog,
  umbrella: Umbrella,
  crown: Crown,
  truck: Truck,
  store: Store,
  flame: Flame,
  zap: Zap,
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
