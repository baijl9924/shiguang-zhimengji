import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Edit3,
  MessageCircleHeart,
  RefreshCw,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { refreshMomentMetadata } from '../../engine/localAnalyzer';
import { GiftData } from '../../types/gift';
import { playPageFlip } from '../../utils/soundFoley';
import { PolaroidIllustration } from '../PolaroidIllustration';

interface Props {
  gift: GiftData;
  isRecipientMode: boolean;
  onUpdateGift: (next: GiftData) => void;
  onNotify: (msg: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const PagePolaroids: React.FC<Props> = ({
  gift,
  isRecipientMode,
  onUpdateGift,
  onNotify,
  onPrev,
  onNext,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedKeywordIdx, setSelectedKeywordIdx] = useState(0);
  const [flippedBack, setFlippedBack] = useState(false);
  const [editingMoment, setEditingMoment] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editCommentary, setEditCommentary] = useState('');
  const [quoteCursor, setQuoteCursor] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const moments = gift.moments;
  const current = moments[activeIdx] || moments[0];
  const selectedKw = gift.keywords[selectedKeywordIdx] || gift.keywords[0];

  const goPrevCard = useCallback(() => {
    playPageFlip();
    setFlippedBack(false);
    setEditingMoment(false);
    setActiveIdx((prev) => (prev - 1 + moments.length) % moments.length);
  }, [moments.length]);

  const goNextCard = useCallback(() => {
    playPageFlip();
    setFlippedBack(false);
    setEditingMoment(false);
    setActiveIdx((prev) => (prev + 1) % moments.length);
  }, [moments.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') goPrevCard();
      else if (e.key === 'ArrowRight') goNextCard();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrevCard, goNextCard]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (delta > 40) goPrevCard();
    else if (delta < -40) goNextCard();
    touchStartX.current = null;
  };

  const handleSwapQuote = () => {
    const pool = gift.candidateQuotes || [];
    if (pool.length === 0 || !current) return;

    // Pick next distinct quote that differs from current.quote
    let nextIdx = quoteCursor % pool.length;
    for (let step = 0; step < pool.length; step++) {
      const candidateIdx = (quoteCursor + step) % pool.length;
      if (pool[candidateIdx].quote !== current.quote) {
        nextIdx = candidateIdx;
        break;
      }
    }
    setQuoteCursor((nextIdx + 1) % pool.length);

    const chosen = pool[nextIdx];
    const refreshed = refreshMomentMetadata(
      chosen.quote,
      chosen.speaker,
      gift.relationType,
      activeIdx,
      current.illustrationId
    );

    const updatedMoments = gift.moments.map((m, i) =>
      i === activeIdx
        ? {
            ...m,
            quote: chosen.quote,
            speaker: chosen.speaker,
            dateLabel: chosen.dateLabel,
            title: refreshed.title,
            commentary: refreshed.commentary,
            illustrationId: refreshed.illustrationId,
            captionTag: undefined,
          }
        : m
    );
    playPageFlip();
    onUpdateGift({ ...gift, moments: updatedMoments });
    onNotify('已同步替换原话、标题与胶片场景');
  };

  const handleSaveInlineEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    const updatedMoments = gift.moments.map((m, i) =>
      i === activeIdx
        ? {
            ...m,
            title: editTitle.trim() || m.title,
            commentary: editCommentary.trim() || m.commentary,
          }
        : m
    );
    onUpdateGift({ ...gift, moments: updatedMoments });
    setEditingMoment(false);
    onNotify('已更新本张拍立得的标题与旁白');
  };

  const tiltDeg = activeIdx % 2 === 0 ? '-1.2deg' : '1.2deg';
  const yearShort = gift.createdAt?.slice(2, 4) || '26';

  return (
    <div className="px-4 pb-8 pt-2">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#8C7362]">
            CHAPTER 02 · POLAROID MEMORIES
          </span>
          <h2 className="font-serif-editorial text-xl font-bold text-[#4A3728]">
            拍立得记忆与心动金句
          </h2>
        </div>
        <span className="rounded-full border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-1 text-xs font-medium text-[#8C7362]">
          {activeIdx + 1} / {moments.length}
        </span>
      </div>

      {current && (
        <div
          data-swipe-lock="true"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative mx-auto my-2 perspective-1100"
        >
          <div className="pointer-events-none absolute inset-0 rounded-[20px] border border-[#E5D8C8] bg-[#FAF2E7] rotate-[2.2deg] translate-y-1 opacity-75" />
          <div className="pointer-events-none absolute inset-0 rounded-[20px] border border-[#E5D8C8] bg-[#F5EBDC] -rotate-[1.8deg] translate-y-1.5 opacity-60" />

          <div
            className="relative transition-transform duration-300"
            style={{ transform: `rotate(${tiltDeg})` }}
          >
            <div className="relative z-20 mx-auto -mb-2 h-4 w-24 bg-[#E8D5B7]/90 washi-tape -rotate-1 shadow-xs" />

            <div
              className={`relative preserve-3d transition-transform duration-600 ${
                flippedBack ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT FACE (pointer-events-none when flipped so hidden buttons never intercept taps) */}
              <div
                className={`backface-hidden rounded-[20px] border border-[#E2D4C4] bg-[#FFFDF9] p-3.5 pb-4 shadow-[0_14px_34px_-12px_rgba(74,55,40,0.22)] ${
                  flippedBack ? 'pointer-events-none' : ''
                }`}
              >
                <div
                  key={current.id}
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#EFE4D6] bg-[#F5ECE0] animate-polaroid-develop"
                >
                  {current.photoDataUrl ? (
                    <img
                      src={current.photoDataUrl}
                      alt={current.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <PolaroidIllustration
                      id={current.illustrationId}
                      captionTag={current.captionTag}
                    />
                  )}

                  <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(74,55,40,0.22)]" />

                  <span className="pointer-events-none absolute bottom-2 left-2.5 font-mono text-[10px] font-bold tracking-wider text-[#F8C471] drop-shadow">
                    &apos;{yearShort} · 35MM
                  </span>

                  {current.visualMatchLabel && (
                    <span className="pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#4A3728]/65 backdrop-blur-xs px-2 py-0.5 text-[9px] text-[#FFFDF9]">
                      <Sparkles className="w-2.5 h-2.5 text-[#F8C471]" />
                      {current.visualMatchLabel}
                    </span>
                  )}

                  {!editingMoment && (
                    <button
                      type="button"
                      onClick={() => {
                        playPageFlip();
                        setFlippedBack(true);
                      }}
                      className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#4A3728]/65 backdrop-blur-xs px-2.5 py-1 text-[10px] font-medium text-[#FFFDF9] hover:bg-[#4A3728]/85 transition-colors"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>翻看背面</span>
                    </button>
                  )}

                  {moments.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrevCard}
                        aria-label="上一张拍立得"
                        className="absolute left-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-[#4A3728]/55 text-[#FFFDF9] backdrop-blur-xs hover:bg-[#4A3728]/80 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNextCard}
                        aria-label="下一张拍立得"
                        className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-[#4A3728]/55 text-[#FFFDF9] backdrop-blur-xs hover:bg-[#4A3728]/80 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-3 px-0.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#8C7362]">
                    <span className="font-mono truncate">{current.dateLabel}</span>
                    <span
                      className="shrink-0 max-w-[130px] truncate rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: 'var(--gift-tint, #FDF3EE)',
                        color: 'var(--gift-accent-deep, #B84A32)',
                      }}
                    >
                      {current.speaker} 说
                    </span>
                  </div>

                  {!editingMoment ? (
                    <>
                      <h3 className="mt-1 font-serif-editorial text-base font-bold text-[#4A3728]">
                        {current.title}
                      </h3>
                      <blockquote
                        className="mt-2 rounded-xl border-l-2 bg-[#FDF8F2] px-3 py-2 text-xs leading-relaxed text-[#4A3728]"
                        style={{ borderColor: 'var(--gift-accent, #E06D53)' }}
                      >
                        “{current.quote}”
                      </blockquote>
                      <p className="mt-2 text-xs leading-relaxed text-[#7D6656]">
                        {current.commentary}
                      </p>

                      {!isRecipientMode && (
                        <div className="mt-2.5 pt-2 border-t border-[#F2E9DD] flex items-center justify-between text-[11px] text-[#8C7362]">
                          {(gift.candidateQuotes?.length || 0) > 1 ? (
                            <button
                              type="button"
                              onClick={handleSwapQuote}
                              className="inline-flex items-center gap-1 hover:text-[#4A3728] transition-colors"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>换一句原话</span>
                            </button>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditTitle(current.title);
                              setEditCommentary(current.commentary);
                              setEditingMoment(true);
                            }}
                            className="inline-flex items-center gap-1 hover:text-[#4A3728] transition-colors"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>微调本张文案</span>
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <form onSubmit={handleSaveInlineEdit} className="mt-2 space-y-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        maxLength={22}
                        className="w-full rounded-lg border border-[#E5D8C8] bg-[#FDF8F2] px-2.5 py-1.5 text-xs font-semibold text-[#4A3728]"
                        placeholder="输入本张标题"
                      />
                      <textarea
                        rows={3}
                        maxLength={120}
                        value={editCommentary}
                        onChange={(e) => setEditCommentary(e.target.value)}
                        className="w-full rounded-lg border border-[#E5D8C8] bg-[#FDF8F2] px-2.5 py-1.5 text-xs text-[#4A3728]"
                        placeholder="输入走心旁白（120字以内）"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingMoment(false)}
                          className="rounded-lg border border-[#E5D8C8] px-3 py-1 text-[11px] text-[#8C7362]"
                        >
                          取消
                        </button>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#4A3728] px-3 py-1 text-[11px] text-[#FFFDF9]"
                        >
                          保存
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* BACK FACE (overflow-y-auto prevents overflowing card bottom + pointer-events-none when hidden) */}
              <div
                className={`backface-hidden rotate-y-180 absolute inset-0 rounded-[20px] border border-[#E2D4C4] letter-paper p-5 shadow-[0_14px_34px_-12px_rgba(74,55,40,0.22)] flex flex-col justify-between overflow-y-auto ${
                  !flippedBack ? 'pointer-events-none' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#8C7362] mb-3">
                    <span className="font-mono">MEMORY NOTE · #{activeIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() => {
                        playPageFlip();
                        setFlippedBack(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-0.5 text-[10px] font-medium text-[#4A3728]"
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                      翻回照片
                    </button>
                  </div>

                  <p className="font-serif-editorial text-base font-bold text-[#4A3728] mb-2">
                    {current.title}
                  </p>
                  <p className="text-xs leading-7 text-[#5A4535]">
                    【原文留档】{current.speaker} 于 {current.dateLabel} 说：“{current.quote}”
                  </p>
                  <p className="mt-3 font-serif-editorial text-xs leading-7 text-[#8C7362]">
                    ✦ 织梦旁白：{current.commentary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-dashed border-[#E5D8C8] flex items-center justify-between text-[10px] text-[#8C7362] shrink-0">
                  <span>
                    {gift.senderName} → {gift.receiverName}
                  </span>
                  <span>珍藏编号 {gift.id}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dot Switcher */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {moments.map((m, idx) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              playPageFlip();
              setFlippedBack(false);
              setEditingMoment(false);
              setActiveIdx(idx);
            }}
            aria-label={`切换到第 ${idx + 1} 张`}
            className="h-2 rounded-full transition-all"
            style={{
              width: idx === activeIdx ? '24px' : '8px',
              backgroundColor:
                idx === activeIdx ? 'var(--gift-accent, #E06D53)' : '#D9CBB9',
            }}
          />
        ))}
      </div>

      {/* Keyword Cloud */}
      <div className="mt-5 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-4">
        <div className="flex items-center gap-1.5 mb-2.5">
          <MessageCircleHeart
            className="w-4 h-4"
            style={{ color: 'var(--gift-accent, #E06D53)' }}
          />
          <h3 className="font-serif-editorial text-sm font-semibold text-[#4A3728]">
            我们的专属高频暗号（点击看彩蛋）
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {gift.keywords.map((kw, idx) => {
            const active = idx === selectedKeywordIdx;
            return (
              <button
                key={kw.word}
                type="button"
                onClick={() => setSelectedKeywordIdx(idx)}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--gift-accent, #E06D53)',
                        borderColor: 'var(--gift-accent, #E06D53)',
                      }
                    : undefined
                }
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-all ${
                  active
                    ? 'scale-105 text-[#FFFDF9] shadow-sm font-medium'
                    : 'border-[#E5D8C8] bg-[#FDF8F2] text-[#4A3728] hover:border-[#C9924A]'
                }`}
              >
                <span>#{kw.word}</span>
                <span className={`text-[10px] ${active ? 'text-[#FFE6DE]' : 'text-[#8C7362]'}`}>
                  ×{kw.count}
                </span>
              </button>
            );
          })}
        </div>

        {selectedKw && (
          <div className="mt-3 rounded-xl bg-[#FDF8F2] border border-[#EFE4D6] px-3 py-2 text-xs leading-relaxed text-[#6E5A4B]">
            <span
              className="font-semibold"
              style={{ color: 'var(--gift-accent-deep, #B84A32)' }}
            >
              「{selectedKw.word}」
            </span>
            ：{selectedKw.note}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            playPageFlip();
            onPrev();
          }}
          className="flex items-center justify-center gap-1 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] px-4 py-3 text-xs font-medium text-[#8C7362] hover:text-[#4A3728]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>上一页</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playPageFlip();
            onNext();
          }}
          className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-[#4A3728] py-3 text-sm font-medium text-[#FFFDF9] shadow-md hover:bg-[#3A2B1F] transition-colors"
        >
          <span>翻开第 3 页 · 情绪升温曲线</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};