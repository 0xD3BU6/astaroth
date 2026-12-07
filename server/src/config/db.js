import { PrismaClient } from '@prisma/client';

// Single shared Prisma client for the whole process. `--watch` can reload the
// module during development, so we stash it on globalThis to avoid leaking
// connections across reloads.
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__prisma = prisma;
}

export async function connectDB() {
  await prisma.$connect();
  console.log('[db] connected to Postgres via Prisma');
  return prisma;
}

export async function disconnectDB() {
  await prisma.$disconnect();
}
