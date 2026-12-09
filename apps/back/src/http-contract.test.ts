import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcrypt'
import { hashPassword } from './lib/password'
import jwt from 'jsonwebtoken'
import { resetAndSeedIsolatedDb, testPrisma } from '../scripts/setup-test-db'
import { startTestServer, type TestServer } from './test-support/server'

// Fija el comportamiento HTTP de la API para que un cambio de framework no lo altere sin aviso.

const jwtSecret = process.env.JWT_SECRET || 'test_secret'
const ADMIN_EMAIL = 'contract@test.com'
const ADMIN_PASSWORD = 'contract-test-password'

let server: TestServer
let adminToken: string

interface RequestOptions {
  body?: unknown
  rawBody?: string
  form?: FormData
  auth?: boolean
  headers?: Record<string, string>
}

async function call(method: string, path: string, options: RequestOptions = {}) {
  const headers: Record<string, string> = { ...options.headers }
  if (options.auth) headers.Authorization = `Bearer ${adminToken}`
  if (options.body !== undefined || options.rawBody !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(`${server.baseUrl}${path}`, {
    method,
    headers,
    body: options.form ?? options.rawBody ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
  })
  const text = await res.text()
  const isJson = res.headers.get('content-type')?.includes('application/json')

  return { status: res.status, headers: res.headers, text, body: (isJson ? JSON.parse(text) : undefined) as any }
}

function assertError(res: { status: number; body: any }, status: number, code: string, message?: string) {
  assert.equal(res.status, status)
  assert.equal(res.body.code, code)
  if (message) assert.equal(res.body.message, message)
  assert.equal(res.body.stack, undefined)
}

const orderPayload = (items: unknown[]) => ({
  customer: { fullName: 'Contract Buyer', phone: '55550000' },
  address: { department: 'Guatemala', municipality: 'Guatemala', exactAddress: 'Zona 1' },
  items,
  paymentMethod: 'CASH_ON_DELIVERY',
})

async function createOrder() {
  const res = await call('POST', '/api/orders', { body: orderPayload([{ productId: 'test-prod-1', quantity: 1 }]) })
  assert.equal(res.status, 201)
  return res.body
}

describe('Contrato HTTP', () => {
  before(async () => {
    process.env.JWT_SECRET = jwtSecret
    // El resultado no debe depender de la configuración de despliegue del entorno.
    delete process.env.CORS_ORIGIN
    delete process.env.TRUST_PROXY
    await resetAndSeedIsolatedDb(true)
    const admin = await testPrisma.admin.create({
      data: { email: ADMIN_EMAIL, passwordHash: await hashPassword(ADMIN_PASSWORD) },
    })
    adminToken = jwt.sign({ id: admin.id, email: admin.email }, jwtSecret, { expiresIn: '1h' })
    server = await startTestServer()
  })

  after(async () => {
    await server?.close()
  })

  describe('comportamiento general', () => {
    it('responde el health check', async () => {
      const res = await call('GET', '/health')
      assert.equal(res.status, 200)
      assert.deepEqual(res.body, { status: 'ok' })
    })

    it('acepta la barra final', async () => {
      assert.equal((await call('GET', '/api/products/')).status, 200)
      assert.equal((await call('GET', '/api/categories/')).status, 200)
    })

    it('devuelve 404 en una ruta desconocida', async () => {
      assert.equal((await call('GET', '/api/unknown')).status, 404)
    })

    it('permite el origen de la tienda y responde las peticiones preflight', async () => {
      const origin = 'http://localhost:3000'
      const simple = await call('GET', '/api/products', { headers: { Origin: origin } })
      assert.equal(simple.headers.get('access-control-allow-origin'), origin)

      const preflight = await call('OPTIONS', '/api/admin/products', {
        headers: { Origin: origin, 'Access-Control-Request-Method': 'PATCH' },
      })
      assert.equal(preflight.status, 204)
      assert.match(preflight.headers.get('access-control-allow-methods') ?? '', /PATCH/)
    })

    it('rechaza un JSON mal formado con 400 INVALID_INPUT', async () => {
      assertError(await call('POST', '/api/auth/login', { rawBody: '{ broken' }), 400, 'INVALID_INPUT')
    })

    it('rechaza un body JSON de más de 100 KB', async () => {
      const res = await call('POST', '/api/auth/login', { body: { email: 'a'.repeat(110 * 1024) } })
      assert.equal(res.status, 413)
    })
  })

  describe('rutas admin sin token', () => {
    const routes: Array<[string, string]> = [
      ['GET', '/api/admin/categories'],
      ['POST', '/api/admin/categories'],
      ['PUT', '/api/admin/categories/x'],
      ['PATCH', '/api/admin/categories/x/status'],
      ['DELETE', '/api/admin/categories/x'],
      ['GET', '/api/admin/pages'],
      ['POST', '/api/admin/pages'],
      ['PUT', '/api/admin/pages/x'],
      ['DELETE', '/api/admin/pages/x'],
      ['GET', '/api/admin/products'],
      ['POST', '/api/admin/products'],
      ['PUT', '/api/admin/products/x'],
      ['PATCH', '/api/admin/products/x/status'],
      ['PATCH', '/api/admin/products/x/stock'],
      ['PATCH', '/api/admin/products/x/featured'],
      ['DELETE', '/api/admin/products/x'],
      ['GET', '/api/admin/products/x/variants'],
      ['POST', '/api/admin/products/x/variants'],
      ['PUT', '/api/admin/products/x/variants/y'],
      ['DELETE', '/api/admin/products/x/variants/y'],
      ['GET', '/api/admin/orders'],
      ['GET', '/api/admin/orders/x'],
      ['PATCH', '/api/admin/orders/x/status'],
      ['POST', '/api/admin/orders/x/cancel'],
      ['POST', '/api/admin/orders/x/return'],
      ['POST', '/api/admin/orders/x/returning'],
      ['PUT', '/api/admin/settings/shipping'],
      ['PUT', '/api/admin/settings/store-name'],
      ['PUT', '/api/admin/settings/logo'],
      ['PUT', '/api/admin/settings/footer'],
      ['PUT', '/api/admin/settings/meta-pixel'],
      ['PUT', '/api/admin/settings/quick-links'],
      ['PUT', '/api/admin/settings/banner'],
      ['PUT', '/api/admin/settings/banners'],
      ['POST', '/api/admin/uploads'],
      ['GET', '/api/admin/inventory'],
      ['GET', '/api/admin/inventory/x'],
      ['GET', '/api/admin/inventory/x/movements'],
      ['POST', '/api/admin/inventory/x/adjustments'],
    ]

    for (const [method, path] of routes) {
      it(`${method} ${path} devuelve 401 MISSING_TOKEN`, async () => {
        const res = await call(method, path)
        assertError(res, 401, 'UNAUTHORIZED', 'Token de autenticación requerido')
        assert.equal(res.body.details.reason, 'MISSING_TOKEN')
      })
    }
  })

  describe('autenticación', () => {
    it('devuelve token y administrador con credenciales válidas', async () => {
      const res = await call('POST', '/api/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })
      assert.equal(res.status, 200)
      assert.equal(typeof res.body.token, 'string')
      assert.equal(res.body.admin.email, ADMIN_EMAIL)
      assert.equal(res.body.admin.passwordHash, undefined)
    })

    it('rechaza una contraseña incorrecta', async () => {
      const res = await call('POST', '/api/auth/login', { body: { email: ADMIN_EMAIL, password: 'wrong' } })
      assertError(res, 401, 'UNAUTHORIZED', 'Credenciales inválidas')
    })

    it('migra a argon2id el hash bcrypt de un administrador al iniciar sesión', async () => {
      const email = 'legado@test.com'
      const hashBcrypt = await bcrypt.hash('clave-heredada', 4)
      await testPrisma.admin.create({ data: { email, passwordHash: hashBcrypt } })

      const res = await call('POST', '/api/auth/login', { body: { email, password: 'clave-heredada' } })
      assert.equal(res.status, 200)
      const migrado = await testPrisma.admin.findUniqueOrThrow({ where: { email } })
      assert.match(migrado.passwordHash, /^\$argon2id\$/)

      const otraVez = await call('POST', '/api/auth/login', { body: { email, password: 'clave-heredada' } })
      assert.equal(otraVez.status, 200)
    })

    it('no toca el hash bcrypt si la contraseña es incorrecta', async () => {
      const email = 'legado-incorrecto@test.com'
      const hashBcrypt = await bcrypt.hash('clave-heredada', 4)
      await testPrisma.admin.create({ data: { email, passwordHash: hashBcrypt } })

      const res = await call('POST', '/api/auth/login', { body: { email, password: 'otra' } })
      assertError(res, 401, 'UNAUTHORIZED', 'Credenciales inválidas')
      const intacto = await testPrisma.admin.findUniqueOrThrow({ where: { email } })
      assert.equal(intacto.passwordHash, hashBcrypt)
    })

    it('rechaza campos faltantes', async () => {
      const res = await call('POST', '/api/auth/login', { body: {} })
      assertError(res, 400, 'INVALID_INPUT', 'Email y contraseña son requeridos')
    })
  })

  describe('páginas de información', () => {
    it('crea, publica, oculta, edita y elimina una página', async () => {
      const created = await call('POST', '/api/admin/pages', {
        auth: true,
        body: { title: ' Términos y Condiciones ', content: '# Hola' },
      })
      assert.equal(created.status, 201)
      assert.equal(created.body.title, 'Términos y Condiciones')
      assert.equal(created.body.slug, 't-rminos-y-condiciones')
      assert.equal(created.body.published, true)

      const publicPage = await call('GET', `/api/pages/${created.body.slug}`)
      assert.equal(publicPage.status, 200)
      assert.deepEqual(Object.keys(publicPage.body).sort(), ['content', 'slug', 'title', 'updatedAt'])

      const footer = await call('GET', '/api/pages')
      assert.ok(footer.body.some((p: any) => p.slug === created.body.slug))
      assert.deepEqual(Object.keys(footer.body[0]).sort(), ['slug', 'title'])

      const path = `/api/admin/pages/${created.body.id}`
      const hidden = await call('PUT', path, {
        auth: true,
        body: { title: 'Términos', slug: 'terminos', content: 'x', published: false, showInFooter: true },
      })
      assert.equal(hidden.status, 200)
      assert.equal(hidden.body.slug, 'terminos')
      assertError(await call('GET', '/api/pages/terminos'), 404, 'NOT_FOUND', 'Página no encontrada')
      assert.ok(!(await call('GET', '/api/pages')).body.some((p: any) => p.slug === 'terminos'))
      assert.ok((await call('GET', '/api/admin/pages', { auth: true })).body.some((p: any) => p.id === created.body.id))

      const removed = await call('DELETE', path, { auth: true })
      assert.equal(removed.status, 204)
      assertError(await call('DELETE', path, { auth: true }), 404, 'NOT_FOUND', 'Página no encontrada')
    })

    it('rechaza título vacío, URL inválida y URL repetida', async () => {
      const empty = await call('POST', '/api/admin/pages', { auth: true, body: { title: '  ' } })
      assertError(empty, 400, 'INVALID_INPUT', 'El título es requerido')

      const badSlug = await call('POST', '/api/admin/pages', { auth: true, body: { title: 'X', slug: 'Mala URL!' } })
      assert.equal(badSlug.status, 400)

      const first = await call('POST', '/api/admin/pages', { auth: true, body: { title: 'Dup', slug: 'dup-page' } })
      assert.equal(first.status, 201)
      const second = await call('POST', '/api/admin/pages', { auth: true, body: { title: 'Dup 2', slug: 'dup-page' } })
      assert.equal(second.status, 409)
      await call('DELETE', `/api/admin/pages/${first.body.id}`, { auth: true })
    })
  })

  describe('categorías', () => {
    it('crea, edita, cambia el estado, lista y elimina una categoría', async () => {
      const created = await call('POST', '/api/admin/categories', { auth: true, body: { name: 'Contract Cat' } })
      assert.equal(created.status, 201)
      assert.equal(created.body.slug, 'contract-cat')
      const path = `/api/admin/categories/${created.body.id}`

      const updated = await call('PUT', path, { auth: true, body: { name: 'Renamed' } })
      assert.equal(updated.status, 200)
      assert.equal(updated.body.name, 'Renamed')

      const toggled = await call('PATCH', `${path}/status`, { auth: true })
      assert.equal(toggled.status, 200)
      assert.equal(toggled.body.status, 'INACTIVE')

      const adminList = await call('GET', '/api/admin/categories', { auth: true })
      assert.ok(adminList.body.some((c: any) => c.id === created.body.id))
      const publicList = await call('GET', '/api/categories')
      assert.equal(publicList.status, 200)
      assert.ok(!publicList.body.some((c: any) => c.id === created.body.id))

      const removed = await call('DELETE', path, { auth: true })
      assert.equal(removed.status, 204)
      assert.equal(removed.text, '')
    })

    it('devuelve 404 si la categoría no existe', async () => {
      const res = await call('DELETE', '/api/admin/categories/missing', { auth: true })
      assertError(res, 404, 'NOT_FOUND', 'Categoría no encontrada')
    })
  })

  describe('productos y variantes', () => {
    it('lista, filtra y consulta productos públicos', async () => {
      const filtered = await call('GET', '/api/products?category=ropa&search=camisa')
      assert.equal(filtered.status, 200)
      assert.ok(filtered.body.some((p: any) => p.slug === 'camisa-casual'))

      const detail = await call('GET', '/api/products/camisa-casual')
      assert.equal(detail.status, 200)
      assert.equal(detail.body.id, 'test-prod-1')
      assert.equal(typeof detail.body.price, 'string')
      assert.equal(detail.body.category.slug, 'ropa')
    })

    it('resuelve parámetros de ruta de más de 100 caracteres', async () => {
      const res = await call('GET', `/api/products/${'a'.repeat(150)}`)
      assertError(res, 404, 'NOT_FOUND', 'Producto no encontrado')
    })

    it('crea, edita y elimina un producto con variante', async () => {
      const category = await testPrisma.category.findFirstOrThrow({ where: { slug: 'ropa' } })
      const created = await call('POST', '/api/admin/products', {
        auth: true,
        body: {
          name: 'Contract Product',
          description: 'Contract',
          price: 10,
          stock: 3,
          sku: 'CONTRACT-1',
          imageUrl: 'https://example.com/a.jpg',
          categoryId: category.id,
        },
      })
      assert.equal(created.status, 201)
      assert.equal(created.body.slug, 'contract-product')
      const path = `/api/admin/products/${created.body.id}`

      const updated = await call('PUT', path, { auth: true, body: { name: 'Edited' } })
      assert.equal(updated.body.name, 'Edited')
      const stock = await call('PATCH', `${path}/stock`, { auth: true, body: { stock: 7 } })
      assert.equal(stock.body.stock, 7)
      const featured = await call('PATCH', `${path}/featured`, { auth: true })
      assert.equal(featured.body.featured, true)
      const status = await call('PATCH', `${path}/status`, { auth: true })
      assert.equal(created.body.status, 'INACTIVE')
      assert.equal(status.body.status, 'ACTIVE')

      const variant = await call('POST', `${path}/variants`, {
        auth: true,
        body: { name: 'Variant', sku: 'CONTRACT-1-V', price: 12, stock: 1 },
      })
      assert.equal(variant.status, 201)
      const variantPath = `${path}/variants/${variant.body.id}`

      const variants = await call('GET', `${path}/variants`, { auth: true })
      assert.equal(variants.body.length, 1)
      const editedVariant = await call('PUT', variantPath, { auth: true, body: { stock: 4 } })
      assert.equal(editedVariant.body.stock, 4)

      assert.equal((await call('DELETE', variantPath, { auth: true })).status, 204)
      assert.equal((await call('DELETE', path, { auth: true })).status, 204)

      const list = await call('GET', '/api/admin/products', { auth: true })
      assert.ok(!list.body.some((p: any) => p.id === created.body.id))
    })

    it('conserva las respuestas de error de productos', async () => {
      const negative = await call('PATCH', '/api/admin/products/test-prod-1/stock', { auth: true, body: { stock: -1 } })
      assertError(negative, 400, 'INVALID_INPUT', 'El stock no puede ser negativo')

      const duplicate = await call('POST', '/api/admin/products/test-prod-1/variants', {
        auth: true,
        body: { name: 'Dup', sku: 'PAN-001', price: 1 },
      })
      assertError(duplicate, 409, 'CONFLICT', 'El SKU "PAN-001" ya está registrado en el catálogo')
    })
  })

  describe('configuración', () => {
    it('expone la forma pública de la configuración', async () => {
      const res = await call('GET', '/api/settings')
      assert.equal(res.status, 200)
      assert.deepEqual(Object.keys(res.body).sort(), [
        'banner', 'banners', 'footerCopyright', 'footerTagline', 'logoUrl',
        'metaPixelId', 'quickLinks', 'quickLinksActive', 'shipping', 'storeName',
      ])
    })

    const updates: Array<[string, unknown, (body: any) => void]> = [
      ['shipping', { type: 'FIXED', amount: 25 }, (b) => assert.equal(Number(b.shippingAmount), 25)],
      ['store-name', { storeName: ' Contract Store ' }, (b) => assert.equal(b.storeName, 'Contract Store')],
      ['logo', { logoUrl: 'https://example.com/logo.png' }, (b) => assert.deepEqual(b, { logoUrl: 'https://example.com/logo.png' })],
      ['footer', { tagline: 'T', copyright: 'C' }, (b) => assert.deepEqual(b, { footerTagline: 'T', footerCopyright: 'C' })],
      ['meta-pixel', { metaPixelId: '123' }, (b) => assert.deepEqual(b, { metaPixelId: '123' })],
      ['quick-links', { active: true, links: [{ text: 'A', url: '/' }] }, (b) => assert.equal(b.quickLinks.length, 1)],
      ['banner', { text: 'Legacy' }, (b) => assert.equal(b.bannerText, 'Legacy')],
      ['banners', { banners: [{ imageUrl: 'https://example.com/b.jpg' }] }, (b) => assert.equal(b[0].order, 0)],
    ]

    for (const [name, body, check] of updates) {
      it(`actualiza ${name}`, async () => {
        const res = await call('PUT', `/api/admin/settings/${name}`, { auth: true, body })
        assert.equal(res.status, 200)
        check(res.body)
      })
    }

    const unsafe = 'javascript:alert(1)'
    const rejected: Array<[string, unknown]> = [
      ['logo', { logoUrl: unsafe }],
      ['meta-pixel', { metaPixelId: "1');alert(1);//" }],
      ['quick-links', { active: true, links: [{ text: 'A', url: unsafe }] }],
      ['banner', { linkUrl: unsafe }],
      ['banners', { banners: [{ imageUrl: unsafe }] }],
    ]

    for (const [name, body] of rejected) {
      it(`rechaza un valor inseguro en ${name} sin guardar nada`, async () => {
        const before = (await call('GET', '/api/settings')).body
        assertError(await call('PUT', `/api/admin/settings/${name}`, { auth: true, body }), 400, 'INVALID_INPUT')
        assert.deepEqual((await call('GET', '/api/settings')).body, before)
      })
    }

    it('conserva los mensajes de validación de la configuración', async () => {
      const shipping = await call('PUT', '/api/admin/settings/shipping', { auth: true, body: { type: 'OTHER' } })
      assertError(shipping, 400, 'INVALID_INPUT', 'Tipo de envío inválido. Debe ser FREE o FIXED')
      const banners = await call('PUT', '/api/admin/settings/banners', { auth: true, body: { banners: 'x' } })
      assertError(banners, 400, 'INVALID_INPUT', 'El formato de banners debe ser una lista')
    })
  })

  // Una subida exitosa llama a Cloudinary; solo se cubren los rechazos locales.
  describe('subida de imágenes', () => {
    it('rechaza un multipart sin archivo', async () => {
      const form = new FormData()
      form.set('kind', 'logo')
      const res = await call('POST', '/api/admin/uploads', { auth: true, form })
      assertError(res, 400, 'INVALID_INPUT', 'No se recibió ningún archivo')
    })

    it('trata una petición que no es multipart como sin archivo', async () => {
      const res = await call('POST', '/api/admin/uploads', { auth: true, body: {} })
      assertError(res, 400, 'INVALID_INPUT', 'No se recibió ningún archivo')
    })

    it('rechaza un campo de archivo inesperado', async () => {
      const form = new FormData()
      form.set('other', new Blob(['x']), 'x.jpg')
      assertError(await call('POST', '/api/admin/uploads', { auth: true, form }), 500, 'INTERNAL_ERROR')
    })

    // Comportamiento actual: superar el límite de tamaño responde 500.
    it('rechaza un archivo de más de 5 MB', async () => {
      const form = new FormData()
      form.set('file', new Blob([new Uint8Array(5 * 1024 * 1024 + 1)]), 'big.jpg')
      const res = await call('POST', '/api/admin/uploads', { auth: true, form })
      assertError(res, 500, 'INTERNAL_ERROR')
    })
  })

  describe('inventario', () => {
    it('lista, consulta, ajusta y muestra movimientos', async () => {
      const list = await call('GET', '/api/admin/inventory?page=1&limit=2', { auth: true })
      assert.equal(list.status, 200)
      assert.equal(list.body.items.length, 2)
      assert.equal(list.body.limit, 2)

      const item = await call('GET', '/api/admin/inventory/PAN-001', { auth: true })
      assert.equal(item.body.sku, 'PAN-001')

      const adjusted = await call('POST', '/api/admin/inventory/PAN-001/adjustments', {
        auth: true,
        body: { type: 'INCREASE', quantity: 1, reason: 'Contract' },
      })
      assert.equal(adjusted.status, 200)
      assert.equal(adjusted.body.movement.actor, ADMIN_EMAIL)

      const movements = await call('GET', '/api/admin/inventory/PAN-001/movements', { auth: true })
      assert.equal(movements.status, 200)
      assert.ok(movements.body.movements.length >= 1)
    })

    it('devuelve 404 si el artículo no existe', async () => {
      assertError(await call('GET', '/api/admin/inventory/missing', { auth: true }), 404, 'NOT_FOUND')
    })
  })

  describe('pedidos', () => {
    it('crea un pedido con la respuesta autoritativa', async () => {
      const order = await createOrder()
      assert.equal(order.status, 'PENDIENTE')
      assert.equal(order.currency, 'GTQ')
      assert.equal(typeof order.total, 'number')
      assert.equal(order.items[0].lineTotal, 150)

      const detail = await call('GET', `/api/admin/orders/${order.orderId}`, { auth: true })
      assert.equal(detail.status, 200)
      assert.equal(detail.body.orderNumber, order.orderNumber)

      const pending = await call('GET', '/api/admin/orders?status=PENDIENTE', { auth: true })
      assert.ok(pending.body.every((o: any) => o.status === 'PENDIENTE'))
    })

    it('devuelve 409 STOCK_CONFLICT sin stock suficiente', async () => {
      const res = await call('POST', '/api/orders', {
        body: orderPayload([{ productId: 'test-prod-1', quantity: 9999 }]),
      })
      assertError(res, 409, 'STOCK_CONFLICT')
    })

    it('cancela un pedido una sola vez', async () => {
      const { orderId } = await createOrder()
      const path = `/api/admin/orders/${orderId}/cancel`

      const cancelled = await call('POST', path, { auth: true, body: { reason: 'Contract' } })
      assert.equal(cancelled.status, 200)
      assert.equal(cancelled.body.status, 'CANCELADO')

      const again = await call('POST', path, { auth: true, body: { reason: 'Contract' } })
      assertError(again, 409, 'CONFLICT', 'El pedido ya ha sido cancelado previamente')
    })

    it('envía un pedido, lo marca en retorno y lo devuelve', async () => {
      const { orderId } = await createOrder()
      const path = `/api/admin/orders/${orderId}`

      for (const status of ['CONFIRMADO', 'PREPARANDO', 'ENVIADO']) {
        const res = await call('PATCH', `${path}/status`, { auth: true, body: { status } })
        assert.equal(res.status, 200)
        assert.equal(res.body.status, status)
      }

      const returning = await call('POST', `${path}/returning`, { auth: true, body: { reason: 'Contract' } })
      assert.equal(returning.body.status, 'RETORNANDO')

      const returned = await call('POST', `${path}/return`, { auth: true, body: { reason: 'Contract' } })
      assert.equal(returned.status, 200)
      assert.equal(returned.body.status, 'DEVUELTO')
    })

    it('rechaza una transición de estado inválida', async () => {
      const { orderId } = await createOrder()
      const res = await call('PATCH', `/api/admin/orders/${orderId}/status`, {
        auth: true,
        body: { status: 'ENTREGADO' },
      })
      assertError(res, 400, 'INVALID_INPUT', 'Transición de estado inválida: PENDIENTE → ENTREGADO')
    })
  })
})
