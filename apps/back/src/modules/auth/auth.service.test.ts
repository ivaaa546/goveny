import { after, afterEach, before, describe, it, mock } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcrypt'
import { resetAndSeedIsolatedDb, testPrisma } from '../../../scripts/setup-test-db'

let authService: typeof import('./auth.service')
let db: typeof import('../../lib/database').db

const EMAIL = 'legado-fallo@test.com'
const PASSWORD = 'clave-heredada'

describe('login: migración de hash', () => {
  before(async () => {
    process.env.JWT_SECRET = 'secreto-de-prueba-para-el-servicio'
    await resetAndSeedIsolatedDb()
    authService = await import('./auth.service')
    db = (await import('../../lib/database')).db
  })

  afterEach(async () => {
    mock.restoreAll()
    // Deja el esquema aislado sin el trigger para no afectar a otras pruebas.
    await testPrisma.$executeRawUnsafe('DROP TRIGGER IF EXISTS rechazar_update ON test_isolated.admins')
    await testPrisma.$executeRawUnsafe('DROP FUNCTION IF EXISTS test_isolated.rechazar_update_admin()')
  })

  after(async () => {
    await db.$disconnect()
  })

  it('inicia sesión y conserva el hash bcrypt si falla la escritura de la migración', async () => {
    const passwordHash = await bcrypt.hash(PASSWORD, 4)
    await testPrisma.admin.create({ data: { email: EMAIL, passwordHash } })
    // Fallo real de la BD: un trigger rechaza cualquier UPDATE sobre admins.
    await testPrisma.$executeRawUnsafe(`
      CREATE FUNCTION test_isolated.rechazar_update_admin() RETURNS trigger AS $$
      BEGIN RAISE EXCEPTION 'fallo transitorio simulado'; END;
      $$ LANGUAGE plpgsql`)
    await testPrisma.$executeRawUnsafe(
      'CREATE TRIGGER rechazar_update BEFORE UPDATE ON test_isolated.admins FOR EACH ROW EXECUTE FUNCTION test_isolated.rechazar_update_admin()',
    )
    const errores = mock.method(console, 'error', () => {})

    const resultado = await authService.login(EMAIL, PASSWORD)

    assert.equal(typeof resultado.token, 'string')
    assert.equal(resultado.admin.email, EMAIL)
    assert.equal(errores.mock.callCount(), 1)
    const guardado = await testPrisma.admin.findUniqueOrThrow({ where: { email: EMAIL } })
    assert.equal(guardado.passwordHash, passwordHash)
  })
})
