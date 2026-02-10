import { prisma } from '../lib/db';
import { aggregatorQueue } from '../lib/queue';
import { toAppEra } from '../lib/era';
import { Era as AppEra } from '../lib/agent';

export type CrossEraJobData = {
  threadId: string;
};

const crossMessages: Record<AppEra, string> = {
  '1426': '你们的神权与封建秩序虽远，但启示正等待新的火种。',
  '1926': '工业与民族正在叠加历史进程，扎根现实方能回应未来。',
  '2726': '我们超越国界的智识提醒你们：历史是一个无限的循环，而你们正站在拐点。'
};

export async function runCrossEra(job: { data: CrossEraJobData }) {
  const { threadId } = job.data;
  const summaries = await prisma.summary.findMany({
    where: { threadId },
    orderBy: { createdAt: 'asc' }
  });

  if (summaries.length < 3) {
    throw new Error('跨时代摘要尚未生成');
  }

  for (const summary of summaries) {
    const agent = await prisma.agent.findFirst({
      where: { threadId, era: summary.era },
      orderBy: { createdAt: 'asc' }
    });

    await prisma.post.create({
      data: {
        threadId,
        agentId: agent?.id,
        era: summary.era,
        content: `${crossMessages[toAppEra(summary.era)]} 参考摘要「${summary.summaryText.slice(0, 80)}」。`,
        meta: { round: 1, source: 'cross-era' }
      }
    });
  }

  await aggregatorQueue.add(
    `aggregator-${threadId}`,
    { threadId },
    { jobId: `aggregator-${threadId}` }
  );
}
