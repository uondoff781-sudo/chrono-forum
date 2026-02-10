import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/db';
import { internalDiscussionQueue } from '../../../lib/queue';
import { Era as AppEra } from '../../../lib/agent';
import { toPrismaEra, toAppEra } from '../../../lib/era';

const eras: AppEra[] = ['1426', '1926', '2726'];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '只支持 POST' });
  }

  const { title, initialPrompt, userId: bodyUserId } = req.body;
  if (!title || !initialPrompt) {
    return res.status(400).json({ error: '标题与初始提示词必填' });
  }

  const cookieUserId = req.cookies?.chrono_user;
  const userId = bodyUserId ?? cookieUserId;

  if (!userId) {
    return res.status(401).json({ error: '缺少登录信息，请先完成 SecondMe OAuth。' });
  }

  let user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        secondmeUserId: `guest-${userId}`,
        displayName: 'Guest',
        avatarUrl: null
      }
    });
  }

  const thread = await prisma.thread.create({
    data: {
      userId: user.id,
      title,
      initialPrompt,
      status: 'queued'
    }
  });

  const agentPromises = eras.map((era) =>
    prisma.agent.create({
      data: {
        userId: user.id,
        threadId: thread.id,
        era: toPrismaEra(era),
        agentInstanceId: `${thread.id}-${era}`,
        promptTemplateVersion: `v1-${era}`,
        state: 'idle'
      }
    })
  );

  const agents = await Promise.all(agentPromises);

  await prisma.thread.update({
    where: { id: thread.id },
    data: { status: 'running' }
  });

  await Promise.all(
    agents.map((agent) =>
      internalDiscussionQueue.add(
        `internal-${thread.id}-${agent.era}`,
        {
          threadId: thread.id,
          era: toAppEra(agent.era),
          agentId: agent.id,
          prompt: initialPrompt
        },
        { jobId: `internal-${thread.id}-${agent.era}` }
      )
    )
  );

  return res.status(201).json({ threadId: thread.id });
}
