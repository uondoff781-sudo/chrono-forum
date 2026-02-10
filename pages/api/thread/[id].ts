import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/db';
import { toAppEra } from '../../../lib/era';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: '只支持 GET' });
  }

  const { id } = req.query;
  const threadId = Array.isArray(id) ? id[0] : id;

  if (!threadId) {
    return res.status(400).json({ error: '缺少 threadId' });
  }

  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    include: {
      posts: { orderBy: { createdAt: 'asc' } },
      summaries: { orderBy: { era: 'asc' } }
    }
  });

  if (!thread) {
    return res.status(404).json({ error: '线程不存在' });
  }

  const posts = thread.posts.map((post) => ({
    id: post.id,
    era: toAppEra(post.era),
    content: post.content,
    meta: post.meta ?? {}
  }));

  const summaries = thread.summaries.map((summary) => ({
    era: toAppEra(summary.era),
    summaryText: summary.summaryText
  }));

  return res.status(200).json({
    id: thread.id,
    title: thread.title,
    status: thread.status,
    createdAt: thread.createdAt,
    posts,
    summaries
  });
}
