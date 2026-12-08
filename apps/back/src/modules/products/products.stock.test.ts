import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import { resetAndSeedIsolatedDb, testPrisma } from '../../../scripts/setup-test-db'
import { AppError } from '../../lib/errors'
import type { updateStock as updateStockType } from './products.service'

let updateStock: typeof updateStockType

describe('Ajuste de stock de producto desde el panel', () => {
  before(async () => {
    // Siembra el esquema aislado antes de cargar servicios con el Prisma singleton
    await resetAndSeedIsolatedDb()
    ;({ updateStock } = await import('./products.service'))
  })

  it('fija el stock, devuelve el producto y deja un movimiento con el actor', async () => {
    const producto = await updateStock('test-prod-1', 7, 'admin@tienda.test')

    assert.equal(producto?.stock, 7)
    const movimiento = await testPrisma.inventoryMovement.findFirstOrThrow({
      where: { productId: 'test-prod-1', variantId: null },
      orderBy: { createdAt: 'desc' },
    })
    assert.equal(movimiento.type, 'AJUSTE_MANUAL')
    assert.equal(movimiento.stockAfter, 7)
    assert.equal(movimiento.actor, 'admin@tienda.test')
  })

  it('rechaza dejar el stock por debajo de lo reservado y no lo modifica', async () => {
    await testPrisma.product.update({ where: { id: 'test-prod-1' }, data: { stock: 7, reservedStock: 3 } })
    const movimientosAntes = await testPrisma.inventoryMovement.count({ where: { productId: 'test-prod-1' } })

    await assert.rejects(
      () => updateStock('test-prod-1', 2),
      (err: unknown) => err instanceof AppError && err.statusCode === 400 && /por debajo de las unidades reservadas/.test(err.message)
    )

    const despues = await testPrisma.product.findUniqueOrThrow({ where: { id: 'test-prod-1' } })
    assert.equal(despues.stock, 7)
    assert.equal(await testPrisma.inventoryMovement.count({ where: { productId: 'test-prod-1' } }), movimientosAntes)
  })

  it('conserva los errores: stock negativo (400) y producto inexistente (404)', async () => {
    await assert.rejects(
      () => updateStock('test-prod-1', -1),
      (err: unknown) => err instanceof AppError && err.statusCode === 400 && err.message === 'El stock no puede ser negativo'
    )
    await assert.rejects(
      () => updateStock('no-existe', 1),
      (err: unknown) => err instanceof AppError && err.statusCode === 404 && err.message === 'Producto no encontrado'
    )
  })
})
