import { GetServerSideProps } from 'next';
import Link from 'next/link';

const eraOrder = ['1426', '1926', '2726'] as const;

type Era = (typeof eraOrder)[number];

type PostView = {
  id: string;
  era: Era;
  content: string;
  meta: {
    round: number;
    source: string;
  };
};

type SummaryView = {
  era: Era;
  summaryText: string;
};

type ThreadPageProps = {
  thread: {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    posts: PostView[];
    summaries: SummaryView[];
  };
};

export default function ThreadPage({ thread }: ThreadPageProps) {
  const grouped = eraOrder.map((era) => ({
    era,
    posts: thread.posts.filter((post) => post.era === era)
  }));

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <main className="mx-auto max-w-5xl px-4 py-12 space-y-8">
        <header className="space-y-3">
          <Link className="text-sm text-slate-400" href="/">
            ← 返回首页
          </Link>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">ChronoForum</p>
            <h1 className="text-4xl font-semibold">{thread.title}</h1>
            <p className="text-sm text-slate-400">启动于 {new Date(thread.createdAt).toLocaleString()}</p>
          </div>
          <span className="rounded-full bg-slate-900/60 px-3 py-1 text-xs text-slate-300">
            状态：{thread.status}
          </span>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {thread.summaries.map((summary) => (
            <div key={summary.era} className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">{summary.era} 要点</p>
              <p className="mt-2 text-sm text-slate-200">{summary.summaryText}</p>
            </div>
          ))}
        </section>

        <section className="space-y-6">
          {grouped.map(({ era, posts }) => (
            <div key={era} className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">{era}</p>
                <span className="text-xs text-slate-500">{posts.length} 条发言</span>
              </div>
              <div className="space-y-4">
                {posts.map((post) => (
                  <article key={post.id} className="rounded-2xl border border-slate-900/60 bg-slate-950/60 p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Round {post.meta.round}</span>
                      <span>{post.meta.source}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-200">{post.content}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps<ThreadPageProps> = async (context) => {
  const { id } = context.params ?? {};

  if (!id || Array.isArray(id)) {
    return { notFound: true };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/thread/${id}`);

  if (!response.ok) {
    return { notFound: true };
  }

  const thread = await response.json();

  return {
    props: { thread }
  };
};
