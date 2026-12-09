import argon2 from 'argon2'
import bcrypt from 'bcrypt'

// Parámetros de OWASP para argon2id (19 MiB, 2 iteraciones, 1 hilo).
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, ARGON2_OPTIONS)
}

function esHashBcrypt(hash: string): boolean {
  return /^\$2[abxy]\$/.test(hash)
}

export type ResultadoVerificacion = { valido: boolean; necesitaRehash: boolean }

// Acepta hashes argon2 y los bcrypt heredados; estos últimos se marcan para
// migrarse a argon2 en cuanto el login sea correcto.
export async function verifyPassword(password: string, hash: string): Promise<ResultadoVerificacion> {
  try {
    if (esHashBcrypt(hash)) {
      const valido = await bcrypt.compare(password, hash)
      return { valido, necesitaRehash: valido }
    }

    const valido = await argon2.verify(hash, password)
    return { valido, necesitaRehash: valido && argon2.needsRehash(hash, ARGON2_OPTIONS) }
  } catch {
    // Hash con formato no reconocido: se trata como credencial inválida.
    return { valido: false, necesitaRehash: false }
  }
}
