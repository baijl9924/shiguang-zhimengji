import { AiConfig, GiftData } from '../types/gift';
import { maskSensitiveText } from './localAnalyzer';

const STORAGE_KEY = 'shiguang_ai_config';

export function loadAiConfig(): AiConfig {
  const envBase = (import.meta.env.VITE_AI_BASE_URL as string | undefined) || '';
  const envKey = (import.meta.env.VITE_AI_API_KEY as string | undefined) || '';
  const envModel = (import.meta.env.VITE_AI_MODEL as string | undefined) || 'gpt-4o-mini';

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AiConfig>;
      return {
        baseUrl: (parsed.baseUrl ?? envBase).trim(),
        apiKey: (parsed.apiKey ?? envKey).trim(),
        model: (parsed.model ?? envModel).trim() || 'gpt-4o-mini',
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    baseUrl: envBase.trim(),
    apiKey: envKey.trim(),
    model: envModel.trim() || 'gpt-4o-mini',
  };
}

export function saveAiConfig(config: AiConfig): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        baseUrl: config.baseUrl.trim(),
        apiKey: config.apiKey.trim(),
        model: config.model.trim() || 'gpt-4o-mini',
      })
    );
  } catch {
    // Ignore storage write errors
  }
}

export function clearAiConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function hasAiConfig(config?: AiConfig): boolean {
  const cfg = config || loadAiConfig();
  return Boolean(cfg.baseUrl && cfg.apiKey);
}

interface AiEnhanceResult {
  gift: GiftData;
  usedAI: boolean;
  fallbackReason?: string;
}

export async function enhanceGiftWithAI(
  localGift: GiftData,
  rawChatText: string
): Promise<AiEnhanceResult> {
  const cfg = loadAiConfig();
  if (!cfg.baseUrl || !cfg.apiKey) {
    return { gift: localGift, usedAI: false };
  }

  const endpoint = `${cfg.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 14000);

  // Always mask phone numbers, bank/ID digits, and emails locally BEFORE slicing so edge digits aren't split
  const maskedSample = maskSensitiveText(rawChatText).slice(0, 1800);

  const compactInput = {
    relationType: localGift.relationType,
    senderName: localGift.senderName,
    receiverName: localGift.receiverName,
    stats: localGift.stats,
    topKeywords: localGift.keywords.slice(0, 6).map((k) => k.word),
    momentQuotes: localGift.moments.map((m) => ({
      id: m.id,
      dateLabel: m.dateLabel,
      speaker: m.speaker,
      quote: maskSensitiveText(m.quote),
    })),
    timelineQuotes: localGift.timeline.map((t) => ({
      id: t.id,
      dateLabel: t.dateLabel,
      speaker: t.speaker,
      temperature: t.temperature,
      quote: maskSensitiveText(t.quote),
    })),
    chatSample: maskedSample,
  };

  const systemPrompt = `你是一位独立出版杂志主编与情感文案设计师。请根据用户提供的脱敏聊天统计与原话片段，润色输出一份温暖、有文学质感且绝不浮夸的JSON。
严格只输出纯JSON，不要markdown代码块，字段如下：
{
  "magazineTitle": "14字以内的杂志封面主标题",
  "subtitle": "35字以内的副标题",
  "badges": ["4字徽章1", "4字徽章2", "4字徽章3"],
  "insightSummary": "45字以内的双方互动画像总结",
  "momentUpdates": [{"id": "moment-1", "title": "10字内标题", "commentary": "45字内走心旁白"}],
  "timelineUpdates": [{"id": "tl-1", "stageTitle": "4字阶段名", "summary": "35字内摘要"}],
  "closingMessage": "80字内封底寄语"
}`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model || 'gpt-4o-mini',
        temperature: 0.7,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: JSON.stringify(compactInput) },
        ],
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        gift: localGift,
        usedAI: false,
        fallbackReason: `AI 接口返回 ${res.status}，已无缝切换至本地真文本解析引擎`,
      };
    }

    const data = await res.json();
    const rawContent: string = data?.choices?.[0]?.message?.content || '';
    const jsonText = rawContent
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    const parsed = JSON.parse(jsonText) as {
      magazineTitle?: string;
      subtitle?: string;
      badges?: string[];
      insightSummary?: string;
      momentUpdates?: Array<{ id: string; title?: string; commentary?: string }>;
      timelineUpdates?: Array<{ id: string; stageTitle?: string; summary?: string }>;
      closingMessage?: string;
    };

    const momentMap = new Map(
      (parsed.momentUpdates || []).map((u) => [u.id, u])
    );
    const tlMap = new Map(
      (parsed.timelineUpdates || []).map((u) => [u.id, u])
    );

    const enhanced: GiftData = {
      ...localGift,
      magazineTitle: parsed.magazineTitle?.trim() || localGift.magazineTitle,
      subtitle: parsed.subtitle?.trim() || localGift.subtitle,
      badges:
        Array.isArray(parsed.badges) && parsed.badges.length >= 2
          ? parsed.badges.slice(0, 3)
          : localGift.badges,
      interactionInsight: localGift.interactionInsight
        ? {
            ...localGift.interactionInsight,
            summary:
              parsed.insightSummary?.trim() || localGift.interactionInsight.summary,
          }
        : undefined,
      moments: localGift.moments.map((m) => {
        const up = momentMap.get(m.id);
        return up
          ? {
              ...m,
              title: up.title?.trim() || m.title,
              commentary: up.commentary?.trim() || m.commentary,
            }
          : m;
      }),
      timeline: localGift.timeline.map((t) => {
        const up = tlMap.get(t.id);
        return up
          ? {
              ...t,
              stageTitle: up.stageTitle?.trim() || t.stageTitle,
              summary: up.summary?.trim() || t.summary,
            }
          : t;
      }),
      closingMessage: parsed.closingMessage?.trim() || localGift.closingMessage,
    };

    return { gift: enhanced, usedAI: true };
  } catch {
    return {
      gift: localGift,
      usedAI: false,
      fallbackReason: 'AI 请求超时或格式异常，已无缝启用本地真文本解析引擎',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
