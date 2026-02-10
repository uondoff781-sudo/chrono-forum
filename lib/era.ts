import type { Era as PrismaEra } from '@prisma/client';
import type { Era as AppEra } from './agent';

const prismaEraMap: Record<AppEra, PrismaEra> = {
  '1426': 'ERA1426',
  '1926': 'ERA1926',
  '2726': 'ERA2726'
};

const appEraMap: Record<PrismaEra, AppEra> = {
  ERA1426: '1426',
  ERA1926: '1926',
  ERA2726: '2726'
};

export function toPrismaEra(era: AppEra): PrismaEra {
  return prismaEraMap[era];
}

export function toAppEra(era: PrismaEra): AppEra {
  return appEraMap[era];
}
