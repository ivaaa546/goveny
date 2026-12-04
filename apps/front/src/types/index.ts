// Order API contract: single source in packages/shared, also used by the backend.
export type {
  OrderStatus,
  AuthoritativeOrderItem,
  AuthoritativeOrderResponse,
  PriceConflictDetails,
  StockConflictDetails,
} from '@ecommerce/shared';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  status: 'ACTIVE' | 'INACTIVE';
  parentId?: string | null;
  parent?: Category;
  subCategories?: Category[];
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  sku: string;
  price: string | number;
  stock: number;
  images: string[];
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string; // Prisma Decimal returns as string by default, we can parse it
  previousPrice?: string;
  stock: number;
  sku: string;
  imageUrl: string;
  images: string[];
  status: 'ACTIVE' | 'INACTIVE';
  featured: boolean;
  categoryId: string;
  category?: Partial<Category>;
  variants?: ProductVariant[];
}

export type InventoryFilter = 'all' | 'out_of_stock' | 'low_stock' | 'has_reserved';

export interface InventoryItem {
  id: string;
  productId: string;
  variantId: string | null;
  sku: string;
  productName: string;
  variantName: string | null;
  stock: number;
  reservedStock: number;
  availableStock: number;
  price: number;
  status: 'ACTIVE' | 'INACTIVE';
  hasVariants: boolean;
}

export type AdjustmentType = 'INCREASE' | 'DECREASE' | 'SET';

export interface AdjustmentPayload {
  type: AdjustmentType;
  quantity: number;
  reason: string;
}

export interface InventoryMovementDTO {
  id: string;
  type: string;
  productId: string | null;
  variantId: string | null;
  sku: string;
  quantityChange: number;
  reservedChange: number;
  stockAfter: number;
  reservedStockAfter: number;
  reason: string | null;
  actor: string | null;
  orderId: string | null;
  createdAt: string;
}

export interface InventoryListResponse {
  items: InventoryItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

