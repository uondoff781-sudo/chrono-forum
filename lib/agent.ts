import fetch from "node-fetch";

export type Era = '1426' | '1926' | '2726';

const eraSignatures: Record<Era, string> = {
  '1426': '信奉天命与典籍的学人用古风辞令回应。',
  '1926': '热衷国运与工业的知识分子提出带有时代鼓动的观察。',
  '2726': '后人类/AI 口吻冷静、抽象，看透延展性的宏观视角。'
};

export async function callSecondMeSkill(params: {
  era: Era;
  threadId: string;
  prompt: string;
  round: number;
  extraContext?: string;
}) {
  if (process.env.SECONDME_SKILLS_ENDPOINT) {
    const response = await fetch(process.env.SECONDME_SKILLS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        era: params.era,
        prompt: params.prompt,
        threadId: params.threadId,
        round: params.round,
        context: params.extraContext
      })
    });

    if (!response.ok) {
      throw new Error('SecondMe Skills 请求失败');
    }

    const payload = await response.json();
    return payload.text ?? payload.answer ?? '（未返回结果）';
  }

  return `【${params.era}·Round${params.round}】${eraSignatures[params.era]} 读取提示「${params.prompt.slice(0, 80)}」${
    params.extraContext ? '并借鉴跨时代摘记。' : ''
  }`;
}
