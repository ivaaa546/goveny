import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { configWarnings } from './config-warnings'

describe('Avisos de configuración al arrancar', () => {
  it('avisa cuando faltan CORS_ORIGIN y TRUST_PROXY', () => {
    for (const env of [{}, { CORS_ORIGIN: ' ', TRUST_PROXY: '' }]) {
      const warnings = configWarnings(env)
      assert.equal(warnings.length, 2)
      assert.match(warnings[0], /CORS_ORIGIN/)
      assert.match(warnings[1], /TRUST_PROXY/)
    }
  })

  it('no avisa cuando están definidas', () => {
    assert.deepEqual(configWarnings({ CORS_ORIGIN: 'https://tienda.example', TRUST_PROXY: '10.0.0.1' }), [])
  })
})
