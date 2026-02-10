import { prisma } from '../lib/db';
import { callSecondMeSkill, Era } from '../lib/agent';
import { crossEraQueue } from '../lib/queue';
import { toPrismaEra } from '../lib/era';

export type InternalDiscussionJobData = {
  threadId: string;
  era: Era;
  agentId: string;
  prompt: string;
};

export async function runInternalDiscussion(job: { data: InternalDiscussionJobData }) {
  const { threadId, era, agentId, prompt } = job.data;
  const rounds = 3;

  for (let round = 1; round <= rounds; round += 1) {
    const text = await callSecondMeSkill({ era, prompt, round, threadId });

    await prisma.post.create({
      data: {
        threadId,
        agentId,
        era: toPrismaEra(era),
        content: text,
        meta: { round, source: 'internal' }
      }
    });
  }

  await prisma.summary.create({
    data: {
      threadId,
      era: toPrismaEra(era),
      summaryText: `来自 ${era} 的阶段性观点：${prompt.slice(0, 120)}...`
    }
  });

  await prisma.agent.update({
    where: { id: agentId },
    data: { state: 'finished' }
  });

  const doneCount = await prisma.summary.count({ where: { threadId } });

  if (doneCount >= 3) {
    await crossEraQueue.add('cross-era', { threadId }, { jobId: `cross-era-${threadId}` });
  }
}
