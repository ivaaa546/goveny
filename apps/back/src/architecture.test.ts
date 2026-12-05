import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const MODULOS = join(__dirname, 'modules')
const servicios = readdirSync(MODULOS).flatMap((modulo) =>
  readdirSync(join(MODULOS, modulo))
    .filter((archivo) => archivo.endsWith('.service.ts'))
    .map((archivo) => join(MODULOS, modulo, archivo)),
)

describe('Arquitectura', () => {
  it('encuentra los servicios', () => {
    assert.ok(servicios.length >= 6)
  })

  for (const archivo of servicios) {
    it(`${archivo.slice(MODULOS.length + 1)} accede a la base solo por repositorios`, () => {
      const codigo = readFileSync(archivo, 'utf8')
      assert.doesNotMatch(codigo, /lib\/prisma/)
      assert.doesNotMatch(codigo, /\b(prisma|tx|db|client)\.[$a-zA-Z]/)
    })
  }
})
