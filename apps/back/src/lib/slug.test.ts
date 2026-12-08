import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { slugify } from './slug'

describe('slugify', () => {
  it('pasa a minúsculas y separa con guiones', () => {
    assert.equal(slugify('Camisa Azul Grande'), 'camisa-azul-grande')
  })

  it('colapsa símbolos repetidos y quita guiones en los extremos', () => {
    assert.equal(slugify('  ¡Oferta!!  2x1 '), 'oferta-2x1')
  })

  it('devuelve vacío si no queda ningún carácter válido', () => {
    assert.equal(slugify('¡¿?!'), '')
  })
})
