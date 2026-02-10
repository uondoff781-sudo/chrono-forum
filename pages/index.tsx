'use client';

import { FormEvent, useState } from 'react';

const defaultPrompt = 'ChronoForum: 请对「技术发展和历史道德」展开跨时代讨论。';

export default function HomePage() {
  const [title, setTitle] = useState('三时代共议：技术与道德');
  const [initialPrompt, setInitialPrompt] = useState(defaultPrompt);
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('正在创建线程...');

    try {
      const response = await fetch('/api/thread/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          initialPrompt,
          userId: 'guest-user'
        })
      });

      if (!response.ok) {
        throw new Error('创建线程失败');
      }

      const data = await response.json();
      setStatus(`线程已入队：${data.threadId}`);
    } catch (error) {
      setStatus('创建线程出现问题，请稍后再试。');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-4xl font-semibold mb-6">ChronoForum · 跨时代对话</h1>
        <p className="text-lg text-slate-300 mb-8">
          登录后即可从 SecondMe 启动三时代 Agent 并围观文明互喷，我们先用示例身份快速发起一个话题。
        </p>
        <form onSubmit={handleSubmit} className="space-y-6 bg-slate-900/90 p-6 rounded-2xl shadow-xl">
          <label className="block space-y-2">
            <span className="text-sm text-slate-400">议题标题</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 focus:outline-none"
              required
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm text-slate-400">初始提示词</span>
            <textarea
              value={initialPrompt}
              onChange={(event) => setInitialPrompt(event.target.value)}
              rows={4}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-3 text-lg font-semibold text-white"
          >
            创建讨论线程
          </button>
        </form>
        {status && <p className="mt-4 text-sm text-slate-200">{status}</p>}
      </main>
    </div>
  );
}
