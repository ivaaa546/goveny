import { test } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcrypt'
import { hashPassword, verifyPassword } from './password'

test('hashPassword genera un hash argon2id verificable', async () => {
  const hash = await hashPassword('secreto-123')
  assert.match(hash, /^\$argon2id\$/)
  assert.deepEqual(await verifyPassword('secreto-123', hash), { valido: true, necesitaRehash: false })
})

test('verifyPassword rechaza una contraseña incorrecta', async () => {
  const hash = await hashPassword('secreto-123')
  assert.deepEqual(await verifyPassword('otra', hash), { valido: false, necesitaRehash: false })
})

test('verifyPassword acepta un hash bcrypt heredado y pide migrarlo', async () => {
  const hash = await bcrypt.hash('secreto-123', 4)
  assert.deepEqual(await verifyPassword('secreto-123', hash), { valido: true, necesitaRehash: true })
})

test('verifyPassword no pide rehash si la contraseña bcrypt es incorrecta', async () => {
  const hash = await bcrypt.hash('secreto-123', 4)
  assert.deepEqual(await verifyPassword('otra', hash), { valido: false, necesitaRehash: false })
})

test('verifyPassword trata un hash con formato desconocido como inválido', async () => {
  assert.deepEqual(await verifyPassword('x', 'no-es-un-hash'), { valido: false, necesitaRehash: false })
})

test('verifyPassword trata un hash bcrypt malformado como inválido sin lanzar', async () => {
  assert.deepEqual(await verifyPassword('x', '$2b$esto-no-es-un-hash'), { valido: false, necesitaRehash: false })
})

test('verifyPassword pide rehash si los parámetros argon2 quedaron débiles', async () => {
  const argon2 = (await import('argon2')).default
  const debil = await argon2.hash('secreto-123', { type: argon2.argon2id, memoryCost: 1024, timeCost: 1, parallelism: 1 })
  assert.deepEqual(await verifyPassword('secreto-123', debil), { valido: true, necesitaRehash: true })
})
