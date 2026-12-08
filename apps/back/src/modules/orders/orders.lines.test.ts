import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { AppError } from '../../lib/errors'
import { prepararLineas } from './orders.lines'

type Productos = Parameters<typeof prepararLineas>[1]

const variante = (extra: Record<string, unknown> = {}) => ({
  id: 'v1', name: 'Rojo', sku: 'CAM-R', price: 80, stock: 3, status: 'ACTIVE', ...extra,
})

function catalogo(producto: Record<string, unknown> = {}): Productos {
  const base = { id: 'p1', name: 'Camisa', sku: 'CAM', price: 100, stock: 5, status: 'ACTIVE', variants: [], ...producto }
  return new Map([['p1', base]]) as unknown as Productos
}

const falla = (codigo: number, mensaje: RegExp) => (e: unknown) =>
  e instanceof AppError && e.statusCode === codigo && mensaje.test(e.message)

describe('prepararLineas', () => {
  it('toma nombre, SKU y precio vigentes del producto simple', () => {
    const [linea] = prepararLineas([{ productId: 'p1', quantity: 2 }], catalogo())
    assert.deepEqual(linea, {
      productId: 'p1', variantId: null, productName: 'Camisa', variantName: null,
      sku: 'CAM', unitPrice: 100, quantity: 2,
    })
  })

  it('usa el nombre compuesto, SKU y precio de la variante elegida', () => {
    const [linea] = prepararLineas(
      [{ productId: 'p1', variantId: 'v1', quantity: 1 }],
      catalogo({ variants: [variante()] })
    )
    assert.equal(linea.productName, 'Camisa - Rojo')
    assert.equal(linea.sku, 'CAM-R')
    assert.equal(linea.unitPrice, 80)
    assert.equal(linea.variantId, 'v1')
  })

  it('rechaza un producto inactivo con 400', () => {
    assert.throws(
      () => prepararLineas([{ productId: 'p1', quantity: 1 }], catalogo({ status: 'INACTIVE' })),
      falla(400, /no está disponible para la venta/)
    )
  })

  it('rechaza una variante inexistente con 404', () => {
    assert.throws(
      () => prepararLineas([{ productId: 'p1', variantId: 'nope', quantity: 1 }], catalogo({ variants: [variante()] })),
      falla(404, /variante seleccionada no existe/)
    )
  })

  it('exige elegir variante si el producto tiene variantes activas', () => {
    assert.throws(
      () => prepararLineas([{ productId: 'p1', quantity: 1 }], catalogo({ variants: [variante()] })),
      falla(400, /requiere selección de variante/)
    )
  })

  it('rechaza por stock insuficiente con 409 indicando disponible y solicitado', () => {
    assert.throws(
      () => prepararLineas([{ productId: 'p1', quantity: 9 }], catalogo()),
      falla(409, /Disponible: 5, Solicitado: 9/)
    )
  })
})
