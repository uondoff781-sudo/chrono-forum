import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/db';

const tokenUrl = process.env.SECONDME_TOKEN_URL ?? 'https://api.secondme.ai/oauth/token';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: '只支持 GET' });
  }

  const code = Array.isArray(req.query.code) ? req.query.code[0] : req.query.code;

  if (!code) {
    return res.status(400).json({ error: '缺少 code' });
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    client_id: process.env.SECONDME_CLIENT_ID ?? '',
    client_secret: process.env.SECONDME_CLIENT_SECRET ?? '',
    redirect_uri: process.env.SECONDME_REDIRECT_URI ?? `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/api/auth/callback`
  });

  const tokenResponse = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  });

  if (!tokenResponse.ok) {
    const message = await tokenResponse.text();
    return res.status(502).json({ error: '授权失败', message });
  }

  const payload = await tokenResponse.json();
  const userId = payload.user?.id ?? payload.user_id;

  if (!userId) {
    return res.status(502).json({ error: '未能获取 SecondMe 用户 ID' });
  }

  const user = await prisma.user.upsert({
    where: { secondmeUserId: userId },
    update: {
      displayName: payload.user?.display_name ?? payload.displayName ?? 'SecondMe User',
      avatarUrl: payload.user?.avatar ?? payload.avatarUrl ?? null
    },
    create: {
      secondmeUserId: userId,
      displayName: payload.user?.display_name ?? payload.displayName ?? 'SecondMe User',
      avatarUrl: payload.user?.avatar ?? payload.avatarUrl ?? null
    }
  });

  res.setHeader('Set-Cookie', `chrono_user=${user.id}; HttpOnly; Path=/; Max-Age=3600; SameSite=Lax`);
  return res.redirect('/');
}
