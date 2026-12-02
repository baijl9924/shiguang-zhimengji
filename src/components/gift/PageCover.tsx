import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Moon, Sparkles, UserCheck } from 'lucide-react';
import { GiftData } from '../../types/gift';
import { playPageFlip } from '../../utils/soundFoley';

interface Props {
  gift: GiftData;
  onNext: () => void;
}

const RELATION_TAG: Record<GiftData['relationType'], string> = {
  lover: 'LOVER EDITION · 恋人心动特辑',
  friend: 'FRIENDSHIP EDITION · 挚友青春特辑',
  family: 'FAMILY EDITION · 亲情烟火特辑',
};

function useCountUp(target: number, durationMs = 520): number {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return val;
}

export const PageCover: React.FC<Props> = ({ gift, onNext }) => {
  const displayChars = useCountUp(gift.stats.totalChars);
  const displayLate = useCountUp(gift.stats.lateNightRatio);
  const palette = gift.themePalette;

  return (
    <div className="px-4 pb-8 pt-2">
      <div className="relative overflow-hidden rounded-[26px] border border-[#DFCFC0] bg-[#FFFDF9] p-5 shadow-[0_12px_36px_-12px_rgba(74,55,40,0.14)]">
        {/* Adaptive atmospheric header glow */}
        {palette && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-40"
            style={{
              background: `linear-gradient(to bottom, ${palette.tint}, transparent)`,
            }}
          />
        )}

        <div className="relative z-10 flex items-center justify-between border-b border-[#E5D8C8] pb-2.5 text-[10px] tracking-[0.14em] text-[#8C7362] uppercase">
          <span className="truncate">{RELATION_TAG[gift.relationType]}</span>
          <span className="shrink-0 ml-2">{gift.id}</span>
        </div>

        <div className="relative z-10 mt-4 flex items-center justify-between text-xs font-medium">
          <span style={{ color: 'var(--gift-accent, #E06D53)' }}>
            致 {gift.receiverName}
          </span>
          {palette && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C8] bg-[#FDF8F2] px-2.5 py-0.5 text-[10px] text-[#6E5A4B]">
              <span className="flex items-center gap-0.5">
                {palette.swatches.map((hex, i) => (
                  <span
                    key={i}
                    className="h-2 w-2 rounded-full border border-black/10"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </span>
              <span>
                {palette.source === 'photo' ? '合照色调' : '胶片色谱'} · {palette.moodLabel}
              </span>
            </span>
          )}
        </div>

        <h1 className="relative z-10 mt-3 font-serif-editorial text-[26px] leading-[1.32] font-bold text-[#4A3728]">
          {gift.magazineTitle}
        </h1>

        <p className="relative z-10 mt-3 text-[13px] leading-relaxed text-[#6F5A4A]">
          {gift.subtitle}
        </p>

        <div className="relative z-10 mt-4 flex flex-wrap gap-2">
          {gift.badges.map((badge, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-1 text-[11px] font-medium text-[#4A3728]"
            >
              <span style={{ color: 'var(--gift-accent, #E06D53)' }}>✦</span>
              {badge}
            </span>
          ))}
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E5D8C8]" />
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#8C7362]">
            DATA PORTRAIT
          </span>
          <div className="h-px flex-1 bg-[#E5D8C8]" />
        </div>

        {/* 3 Data Capsules (375px safe padding & sizing) */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-[#E5D8C8] bg-[#FDF8F2] px-2 py-2.5 text-center">
            <BookOpen className="mx-auto mb-1 w-4 h-4 text-[#8C7362]" />
            <div className="font-serif-editorial text-lg font-bold text-[#4A3728]">
              {displayChars}
            </div>
            <div className="mt-0.5 text-[10px] text-[#8C7362]">对话总字数</div>
          </div>

          <div className="rounded-2xl border border-[#E5D8C8] bg-[#FDF8F2] px-2 py-2.5 text-center">
            <Moon className="mx-auto mb-1 w-4 h-4 text-[#2C5E4F]" />
            <div className="font-serif-editorial text-lg font-bold text-[#2C5E4F]">
              {displayLate}%
            </div>
            <div className="mt-0.5 text-[10px] text-[#8C7362]">深夜谈心比</div>
          </div>

          <div
            className="rounded-2xl border px-2 py-2.5 text-center"
            style={{
              borderColor: 'color-mix(in srgb, var(--gift-accent, #E06D53) 35%, transparent)',
              backgroundColor: 'var(--gift-tint, #FDF3EE)',
            }}
          >
            <Sparkles
              className="mx-auto mb-1 w-4 h-4"
              style={{ color: 'var(--gift-accent, #E06D53)' }}
            />
            <div
              className="font-serif-editorial text-[15px] font-bold truncate"
              style={{ color: 'var(--gift-accent-deep, #B84A32)' }}
            >
              {gift.stats.topKeyword}
            </div>
            <div className="mt-0.5 text-[10px] text-[#8C7362]">最高频暗号</div>
          </div>
        </div>

        {/* Interaction Portrait & Alipay Life Clues */}
        {gift.interactionInsight && (
          <div className="mt-4 rounded-2xl border border-[#E5D8C8] bg-[#FDF8F2] p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A3728]">
                <UserCheck className="w-3.5 h-3.5 text-[#2C5E4F]" />
                关系互动画像
              </span>
              <span className="rounded-full bg-[#EDF4F1] px-2 py-0.5 text-[10px] font-medium text-[#2C5E4F]">
                {gift.interactionInsight.styleTag}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#6E5A4B]">
              {gift.interactionInsight.summary}
            </p>
            {gift.lifeClues && gift.lifeClues.length > 0 && (
              <div className="mt-2 pt-2 border-t border-[#E5D8C8]/70 flex flex-wrap gap-1.5">
                {gift.lifeClues.map((clue) => (
                  <span
                    key={clue}
                    className="rounded-full bg-[#FFFDF9] border border-[#E5D8C8] px-2 py-0.5 text-[10px] text-[#6E5A4B]"
                  >
                    {clue}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          playPageFlip();
          onNext();
        }}
        className="mt-5 w-full flex items-center justify-center gap-2 rounded-2xl bg-[#4A3728] py-3.5 text-sm font-medium text-[#FFFDF9] shadow-md hover:bg-[#3A2B1F] active:scale-[0.99] transition-all"
      >
        <span>翻开第 2 页 · 拍立得金句墙</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};