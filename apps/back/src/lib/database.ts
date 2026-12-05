import type { Prisma } from '@prisma/client'
import { prisma } from './prisma'

export type Transaction = Prisma.TransactionClient
// Los repositorios aceptan el cliente general o una transacción en curso.
export type Db = Transaction | typeof prisma

export const db = prisma

export function runInTransaction<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  return prisma.$transaction(work)
}
