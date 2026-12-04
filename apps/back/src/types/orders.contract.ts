import type { OrderStatus as ContractOrderStatus } from '@ecommerce/shared'
import { OrderStatus } from './domain'

// The order API contract lives in packages/shared so the frontend uses the same types.
export type {
  AuthoritativeOrderItem,
  AuthoritativeOrderResponse,
  PriceConflictDetails,
  StockConflictDetails,
} from '@ecommerce/shared'

// Compile-time guard: the backend OrderStatus enum and the shared contract must list
// exactly the same statuses. Adding a status on one side only breaks the build.
type Exact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type Assert<T extends true> = T
export type OrderStatusMatchesContract = Assert<Exact<`${OrderStatus}`, ContractOrderStatus>>
