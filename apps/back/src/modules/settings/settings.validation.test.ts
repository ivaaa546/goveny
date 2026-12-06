import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  validateBanner,
  validateBanners,
  validateMetaPixelId,
  validateQuickLinks,
  validateUrl,
} from './settings.validation'
import { requireAdminPassword } from '../../lib/admin-password'

const badRequest = { statusCode: 400, code: 'INVALID_INPUT' }

describe('Validación de la configuración', () => {
  it('acepta como Meta Pixel solo dígitos o vacío', () => {
    assert.equal(validateMetaPixelId(' 123456789012345 '), '123456789012345')
    assert.equal(validateMetaPixelId(''), '')
    assert.equal(validateMetaPixelId(undefined), '')
    for (const value of ["1');alert(1);//", '12a', '1 2', '<script>']) {
      assert.throws(() => validateMetaPixelId(value), badRequest, value)
    }
  })

  it('acepta URLs https, rutas internas, "#" y vacío', () => {
    for (const url of ['https://wa.me/50255550000', '/productos?category=moda', '/', '#', '']) {
      assert.equal(validateUrl(url), url)
    }
  })

  it('rechaza otros esquemas y las URLs que salen del sitio sin parecerlo', () => {
    const unsafe = [
      'javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,x', 'http://example.com',
      '//evil.com', '/\\evil.com', '/\t/evil.com', 'productos', 'https://', 5, {},
    ]
    for (const url of unsafe) assert.throws(() => validateUrl(url), badRequest, String(url))
  })

  it('acepta enlaces vacíos o "#" y rechaza https con barras de más', () => {
    assert.equal(validateQuickLinks([{ text: 'Envíos', url: '#' }, { text: '', url: '' }]).length, 2)
    assert.throws(() => validateUrl('https:////evil.com'), badRequest)
  })

  it('valida cada enlace rápido', () => {
    const links = [{ text: 'A', url: '/productos' }]
    assert.deepEqual(validateQuickLinks(links), links)
    assert.deepEqual(validateQuickLinks(undefined), [])
    for (const value of ['x', [null], [{ text: 'A' }], [{ text: 'A', url: 'javascript:alert(1)' }]]) {
      assert.throws(() => validateQuickLinks(value), badRequest, JSON.stringify(value))
    }
  })

  it('valida la imagen y el enlace de cada banner', () => {
    const banners = [{ imageUrl: 'https://example.com/b.jpg', text: 'Oferta', linkUrl: '/productos' }]
    assert.deepEqual(validateBanners(banners), banners)
    assert.throws(() => validateBanners([{}]), badRequest)
    assert.throws(() => validateBanners([{ imageUrl: 'http://example.com/b.jpg' }]), badRequest)
    assert.throws(() => validateBanners([{ ...banners[0], linkUrl: 'javascript:alert(1)' }]), badRequest)
  })

  it('indica qué elemento de la lista está mal', () => {
    const links = [{ url: '/' }, { url: 'http://example.com' }]
    assert.throws(() => validateQuickLinks(links), {
      message: 'Enlace rápido 2: La URL debe empezar con https:// o ser una ruta interna',
    })
    const image = 'https://example.com/b.jpg'
    assert.throws(() => validateBanners([{ imageUrl: image }, {}]), {
      message: 'Banner 2: La URL debe empezar con https:// o ser una ruta interna',
    })
    assert.throws(() => validateBanners([{ imageUrl: '' }]), { message: 'Banner 1: Falta la imagen' })
    assert.throws(() => validateBanners([{ imageUrl: image, linkUrl: 'www.example.com' }]), /^AppError: Banner 1: /)
  })

  it('en el banner anterior valida solo los campos enviados', () => {
    assert.deepEqual(validateBanner({ text: 'Legacy' }), { text: 'Legacy' })
    assert.throws(() => validateBanner({ linkUrl: 'javascript:alert(1)' }), badRequest)
    assert.throws(() => validateBanner({ imageUrl: '//evil.com/x.png' }), badRequest)
  })
})

describe('Contraseña del administrador en el seed', () => {
  it('devuelve ADMIN_PASSWORD cuando está definida', () => {
    assert.equal(requireAdminPassword({ ADMIN_PASSWORD: 'secreta' }), 'secreta')
  })

  it('falla si falta o está en blanco', () => {
    for (const env of [{}, { ADMIN_PASSWORD: '' }, { ADMIN_PASSWORD: '   ' }]) {
      assert.throws(() => requireAdminPassword(env), /ADMIN_PASSWORD/)
    }
  })
})
