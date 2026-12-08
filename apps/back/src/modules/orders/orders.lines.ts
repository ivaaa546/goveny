import { AppError } from '../../lib/errors'
import { EntityStatus } from '../../types/domain'
import type * as repository from './orders.repository'

type ProductoConVariantes = Awaited<ReturnType<typeof repository.findProductsWithVariants>>[number]

export interface LineaPreparada {
  productId: string
  variantId: string | null
  productName: string
  variantName: string | null
  sku: string
  unitPrice: number
  quantity: number
}

/**
 * Valida cada línea consolidada contra el catálogo (existencia de variante, estado activo,
 * existencias) y la convierte en una línea con el nombre, SKU y precio vigentes del servidor.
 * La reserva atómica posterior sigue siendo la autoridad ante concurrencia.
 */
export function prepararLineas(
  items: Array<{ productId: string; variantId?: string | null; quantity: number }>,
  productos: Map<string, ProductoConVariantes>
): LineaPreparada[] {
  return items.map((item) => {
    const prod = productos.get(item.productId)!
    if (prod.status !== EntityStatus.ACTIVE) {
      throw AppError.badRequest(`El producto "${prod.name}" no está disponible para la venta`)
    }

    if (item.variantId) {
      const variant = prod.variants.find((v) => v.id === item.variantId)
      if (!variant) {
        throw AppError.notFound(`La variante seleccionada no existe para el producto "${prod.name}"`)
      }
      if (variant.status !== EntityStatus.ACTIVE) {
        throw AppError.badRequest(`La variante "${variant.name}" de "${prod.name}" no está disponible para la venta`)
      }
      if (variant.stock < item.quantity) {
        throw AppError.stockConflict(
          `Stock insuficiente para "${prod.name} (${variant.name})". Disponible: ${variant.stock}, Solicitado: ${item.quantity}`
        )
      }

      return {
        productId: prod.id,
        variantId: variant.id,
        productName: `${prod.name} - ${variant.name}`,
        variantName: variant.name,
        sku: variant.sku,
        unitPrice: Number(variant.price),
        quantity: item.quantity,
      }
    }

    // Producto simple: verificar si exige selección de variante obligatoria (RN-002)
    const activeVariants = prod.variants.filter((v) => v.status === EntityStatus.ACTIVE)
    if (activeVariants.length > 0) {
      throw AppError.badRequest(`El producto "${prod.name}" requiere selección de variante`)
    }

    if (prod.stock < item.quantity) {
      throw AppError.stockConflict(
        `Stock insuficiente para "${prod.name}". Disponible: ${prod.stock}, Solicitado: ${item.quantity}`
      )
    }

    return {
      productId: prod.id,
      variantId: null,
      productName: prod.name,
      variantName: null,
      sku: prod.sku,
      unitPrice: Number(prod.price),
      quantity: item.quantity,
    }
  })
}
