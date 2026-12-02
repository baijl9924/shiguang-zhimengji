import React, { useState } from 'react';
import { ArrowRight, MessageCircleHeart, Send, Sparkles } from 'lucide-react';
import { PRESET_STORIES } from '../data/presets';
import { PresetStory, RelationType } from '../types/gift';

interface Props {
  onTriggerPreset: (preset: PresetStory) => void;
  onPrefillCustom: (patch: {
    relationType: RelationType;
    receiverName?: string;
    customTitle?: string;
    rawChatText?: string;
  }) => void;
}

const AB_CHIPS: Array<{ label: string; presetId?: string; alipaySample?: boolean }> = [
  { label: '把和小鹿的跨年与小荷包做成纪念礼', presetId: 'lover-365' },
  { label: '整理妈妈亲情卡与腊肉的碎碎念', presetId: 'family-mom' },
  { label: '生成我和损友的毕业回忆录', presetId: 'friend-grad' },
  { label: '试填小荷包+亲情卡混合记录', alipaySample: true },
];

const MIXED_ALIPAY_SAMPLE = `[2026-01-20 22:18] 阿明：刚往咱俩的「旅行小荷包」转了一笔，年底一起去大理看海！
[2026-01-20 22:20] 晓晴：收到！我刚看小荷包已经攒够机票钱啦，明天去挑民宿
[2026-02-04 23:45] 阿明：今天降温记得加衣，外卖给你点了热红糖姜茶放楼下小荷包驿站旁
[2026-02-14 00:05] 晓晴：谢谢阿明！有你在身边和小荷包一起长大，每天都超级踏实`;

export const AbaoPromptBar: React.FC<Props> = ({
  onTriggerPreset,
  onPrefillCustom,
}) => {
  const [query, setQuery] = useState('');
  const [replyCard, setReplyCard] = useState<{
    message: string;
    preset?: PresetStory;
    customPatch?: {
      relationType: RelationType;
      receiverName?: string;
      customTitle?: string;
      rawChatText?: string;
    };
  } | null>(null);

  const runIntent = (text: string, forcedPresetId?: string, alipaySample?: boolean) => {
    const trimmed = text.trim();
    if (!trimmed && !forcedPresetId && !alipaySample) return;

    if (alipaySample) {
      setReplyCard({
        message: '支小宝已生成「支付宝小荷包 + 深夜牵挂」定制文本样例，一键填入即可体验真实本地引擎分析！',
        customPatch: {
          relationType: 'lover',
          receiverName: '晓晴',
          rawChatText: MIXED_ALIPAY_SAMPLE,
        },
      });
      return;
    }

    if (forcedPresetId) {
      const p = PRESET_STORIES.find((s) => s.id === forcedPresetId);
      if (p) {
        setReplyCard({
          message: `支小宝已为你匹配「${p.cardTitle}」火漆纪念卡片（${p.gift.stats.totalChars} 字 · ${
            p.gift.lifeClues?.[0] || p.relationLabel
          }），点击即可拆封体验！`,
          preset: p,
        });
        return;
      }
    }

    // Only route to built-in presets when user specifically names preset characters or explicitly asks for those stories
    if (/(小鹿|阿哲|锅巴)/.test(trimmed)) {
      const p = PRESET_STORIES[0];
      setReplyCard({
        message: `支小宝识别到预设人物，已唤醒《${p.cardTitle}》互动卡片！`,
        preset: p,
      });
      return;
    }
    if (/(林林|阿圆|酸菜鱼)/.test(trimmed)) {
      const p = PRESET_STORIES[1];
      setReplyCard({
        message: `支小宝识别到预设人物，已唤醒《${p.cardTitle}》互动卡片！`,
        preset: p,
      });
      return;
    }
    if (/(妈妈.*腊肉|亲情卡.*腊肉)/.test(trimmed)) {
      const p = PRESET_STORIES[2];
      setReplyCard({
        message: `支小宝识别到「亲情卡与家书记忆」，已唤醒《${p.cardTitle}》互动卡片！`,
        preset: p,
      });
      return;
    }

    // Free-form custom intent extraction: check LOVER first so "女友/男友" never hits "友" -> friend!
    let relationType: RelationType = 'lover';
    if (/(女友|男友|恋人|对象|老公|老婆|纪念日|周年|异地|恋爱)/.test(trimmed)) {
      relationType = 'lover';
    } else if (/(妈妈|爸爸|母亲|父亲|外婆|奶奶|爷爷|家人|亲情)/.test(trimmed)) {
      relationType = 'family';
    } else if (/(闺蜜|损友|兄弟|同学|室友|死党|朋友|毕业|挚友)/.test(trimmed)) {
      relationType = 'friend';
    }

    // Extract recipient name cleanly without swallowing "我最好的" or "我和"
    const nameMatch = trimmed.match(
      /(?:给|送给)\s*(?:我?(?:最好的|最铁的)?(?:朋友|闺蜜|兄弟|女友|男友|对象|恋人|异地恋|损友)\s*)?([\u4e00-\u9fa5A-Za-z0-9]{1,6}?)(?:做|写|整|织|准备|的)/
    );
    const rawCandidate = nameMatch?.[1];
    const invalidNames = new Set(['我', '我们', '自己', '大家', '一份', '一个']);
    const receiverName =
      rawCandidate && !invalidNames.has(rawCandidate) ? rawCandidate : undefined;

    // Only populate customTitle if user explicitly wrapped a title in 《...》 or “...”
    const quotedTitle = trimmed.match(/[《“"]([^》”"]{2,24})[》”"]/);
    const customTitle = quotedTitle?.[1];

    setReplyCard({
      message: `支小宝已为你设定【${
        relationType === 'lover'
          ? '恋人 / 纪念日'
          : relationType === 'friend'
            ? '挚友 / 毕业'
            : '家人 / 亲情'
      }】${receiverName ? `· 收礼人「${receiverName}」` : ''}，点下方直达创作区粘贴聊天记录！`,
      customPatch: { relationType, receiverName, customTitle },
    });
  };

  return (
    <section className="mb-6 rounded-2xl border border-[#DFCBB4] bg-gradient-to-br from-[#FFFDF9] to-[#FAF2E6] p-3.5 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1677FF]/12 text-[#1677FF]">
            <MessageCircleHeart className="w-3 h-3" />
          </span>
          <span className="text-xs font-semibold text-[#4A3728]">
            支小宝对话织梦（模拟阿宝卡片唤起）
          </span>
        </div>
        <span className="text-[10px] text-[#8C7362]">Alipay Agent Card</span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runIntent(query);
        }}
        className="flex items-center gap-1.5"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="对支小宝说：给闺蜜小芳做毕业回忆礼盒…"
          className="flex-1 min-w-0 rounded-xl border border-[#E5D8C8] bg-[#FFFDF9] px-3 py-2 text-xs text-[#4A3728] placeholder:text-[#B4A394] focus:outline-none focus:border-[#E06D53]"
        />
        <button
          type="submit"
          aria-label="唤醒织梦"
          className="shrink-0 flex h-8 w-8 items-center justify-center rounded-xl bg-[#4A3728] text-[#FFFDF9] hover:bg-[#3A2B1F] transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {AB_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => {
              setQuery(chip.label);
              runIntent(chip.label, chip.presetId, chip.alipaySample);
            }}
            className="shrink-0 rounded-full border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-1 text-[10px] text-[#6E5A4B] hover:border-[#E06D53] hover:text-[#B84A32] transition-colors"
          >
            “{chip.label}”
          </button>
        ))}
      </div>

      {replyCard && (
        <div className="mt-2.5 rounded-xl border border-[#E06D53]/30 bg-[#FFFDF9] p-3 animate-page-in">
          <div className="flex items-start gap-2 text-xs leading-relaxed text-[#4A3728]">
            <Sparkles className="w-3.5 h-3.5 text-[#E06D53] shrink-0 mt-0.5" />
            <span>{replyCard.message}</span>
          </div>
          <div className="mt-2 flex justify-end">
            {replyCard.preset ? (
              <button
                type="button"
                onClick={() => onTriggerPreset(replyCard.preset!)}
                className="inline-flex items-center gap-1 rounded-full bg-[#E06D53] px-3 py-1 text-[11px] font-medium text-[#FFFDF9]"
              >
                <span>打开支小宝礼物卡片</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : (
              replyCard.customPatch && (
                <button
                  type="button"
                  onClick={() => {
                    onPrefillCustom(replyCard.customPatch!);
                    setReplyCard(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#2C5E4F] px-3 py-1 text-[11px] font-medium text-[#FFFDF9]"
                >
                  <span>
                    {replyCard.customPatch.rawChatText
                      ? '已填入样例 · 去创作台生成'
                      : '已填入参数 · 去贴聊天记录'}
                  </span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )
            )}
          </div>
        </div>
      )}
    </section>
  );
};