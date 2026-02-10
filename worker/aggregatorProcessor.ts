import { prisma } from '../lib/db';
import type { Post } from '@prisma/client';
import { Era as AppEra } from '../lib/agent';
import { toAppEra, toPrismaEra } from '../lib/era';

export type AggregatorJobData = {
  threadId: string;
};

const eraOrder: AppEra[] = ['1426', '1926', '2726'];

const formatMeta = (meta: unknown) => {
  if (typeof meta === 'object' && meta !== null && 'source' in meta) {
    const record = meta as Record<string, unknown>;
    return `${record.source ?? 'post'}(${record.round ?? '?'})`;
  }
  return 'post';
};

export async function runAggregator(job: { data: AggregatorJobData }) {
  const { threadId } = job.data;
  const posts = await prisma.post.findMany({ where: { threadId }, orderBy: { createdAt: 'asc' } });

  const alreadyAggregated = posts.some((post) => {
    const meta = post.meta as Record<string, unknown> | null;
    return meta?.source === 'aggregator';
  });

  if (alreadyAggregated) {
    await prisma.thread.update({
      where: { id: threadId },
      data: { status: 'finished' }
    });
    return;
  }

  const eraBuckets: Record<AppEra, Post[]> = {
    '1426': [],
    '1926': [],
    '2726': []
  };

  for (const post of posts) {
    const era = toAppEra(post.era);
    eraBuckets[era].push(post);
  }

  for (const era of eraOrder) {
    const bucket = eraBuckets[era];
    if (bucket.length === 0) continue;

    const snippet = bucket
      .slice(-3)
      .map((entry) => {
        const metaTag = formatMeta(entry.meta);
        return `${metaTag}: ${entry.content.slice(0, 80)}`;
      })
      .join(' | ');

    await prisma.post.create({
      data: {
        threadId,
        agentId: null,
        era: toPrismaEra(era),
        content: `聚合视角(${era})：${snippet}`,
        meta: { round: 0, source: 'aggregator', era }
      }
    });
  }

  await prisma.thread.update({
    where: { id: threadId },
    data: { status: 'finished' }
  });
}
