import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { applyToneStyle } from '../../engine/localAnalyzer';
import { GiftData, ToneStyle } from '../../types/gift';
import { isSoundMuted, playPageFlip, setSoundMuted } from '../../utils/soundFoley';
import { CertificateUiState, PageCertificate } from './PageCertificate';
import { PageCover } from './PageCover';
import { PagePolaroids } from './PagePolaroids';
import { computeQuizResult, PageQuiz } from './PageQuiz';
import { PageTimeline } from './PageTimeline';
import { WaxSealEnvelope } from './WaxSealEnvelope';

interface Props {
  gift: GiftData;
  isRecipientMode: boolean;
  onUpdateGift: (next: GiftData) => void;
  onPreviewAsRecipient: (sharedGift: GiftData) => void;
  onBackToStudio: () => void;
  onNotify: (msg: string) => void;
}

const TONE_OPTIONS: Array<{ value: ToneStyle; label: string; desc: string }> = [
  { value: 'editorial', label: '杂志散文', desc: '克制文艺 · 独立出版风' },
  { value: 'warm', label: '烟火家常', desc: '温暖走心 · 细水长流' },
  { value: 'playful', label: '俏皮损友', desc: '轻快吐槽 · 活宝互动' },
];

export const GiftExperience: React.FC<Props> = ({
  gift,
  isRecipientMode,
  onUpdateGift,
  onPreviewAsRecipient,
  onBackToStudio,
  onNotify,
}) => {
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [navDir, setNavDir] = useState<'next' | 'prev'>('next');
  const [answers, setAnswers] = useState<Array<number | null>>(() =>
    gift.quiz.map(() => null)
  );
  const [muted, setMuted] = useState(() => isSoundMuted());
  const [tweakOpen, setTweakOpen] = useState(false);
  const [closingDraft, setClosingDraft] = useState(gift.closingMessage);
  const [certState, setCertState] = useState<CertificateUiState>(() => ({
    activeTab: 'share',
    enableLock: Boolean(gift.lockAnswer),
    customLockAnswer: gift.lockAnswer || gift.stats.topKeyword,
    couponClaimed: false,
    shareUrl: '',
    sharePasscode: '',
  }));
  const originalClosingRef = useRef<string>(gift.closingMessage);
  const touchStartRef = useRef<{ x: number; y: number; locked: boolean } | null>(null);

  const goToStep = (next: 0 | 1 | 2 | 3 | 4 | 5) => {
    if (next === step) return;
    setNavDir(next >= step ? 'next' : 'prev');
    setStep(next);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  // Clear stale shareUrl/passcode when gift content changes
  const handleGiftChange = (nextGift: GiftData) => {
    setCertState((prev) =>
      prev.shareUrl ? { ...prev, shareUrl: '', sharePasscode: '' } : prev
    );
    onUpdateGift(nextGift);
  };

  const handleSelectAnswer = (qIdx: number, optIdx: number) => {
    setAnswers((prev) => prev.map((a, idx) => (idx === qIdx ? optIdx : a)));
  };

  const handleResetQuiz = () => {
    setAnswers(gift.quiz.map(() => null));
  };

  const toggleSound = () => {
    const next = !muted;
    setSoundMuted(next);
    setMuted(next);
    onNotify(next ? '已静音' : '已开启纸张与火漆音效');
  };

  const handleSelectTone = (tone: ToneStyle) => {
    const updated = applyToneStyle(gift, tone);
    setClosingDraft(updated.closingMessage);
    handleGiftChange(updated);
    onNotify('已切换封底文风，可随时恢复原版寄语');
  };

  const handleRestoreOriginalClosing = () => {
    setClosingDraft(originalClosingRef.current);
    handleGiftChange({
      ...gift,
      closingMessage: originalClosingRef.current,
    });
    onNotify('已恢复最初生成的原版寄语');
  };

  const handleSaveClosing = () => {
    if (!closingDraft.trim()) return;
    handleGiftChange({ ...gift, closingMessage: closingDraft.trim() });
    setTweakOpen(false);
    onNotify('已更新封底寄语');
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (step === 0 || tweakOpen) return;
    const target = e.target as HTMLElement | null;
    const locked = Boolean(target?.closest('[data-swipe-lock="true"]'));
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY, locked };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || touchStartRef.current.locked || step === 0) {
      touchStartRef.current = null;
      return;
    }
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.45) {
      if (dx < 0 && step < 5) {
        playPageFlip();
        goToStep((step + 1) as 1 | 2 | 3 | 4 | 5);
      } else if (dx > 0 && step > 1) {
        playPageFlip();
        goToStep((step - 1) as 1 | 2 | 3 | 4 | 5);
      }
    }
  };

  const { completed, score, rank } = computeQuizResult(gift, answers);
  const palette = gift.themePalette;
  const accent = palette?.accent || '#E06D53';
  const accentDeep = palette?.accentDeep || '#B84A32';
  const tint = palette?.tint || '#FDF2EE';
  const pageAnimClass = navDir === 'next' ? 'animate-page-next' : 'animate-page-prev';

  return (
    <div
      className="min-h-[100dvh] flex flex-col"
      style={
        {
          '--gift-accent': accent,
          '--gift-accent-deep': accentDeep,
          '--gift-tint': tint,
        } as React.CSSProperties
      }
    >
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[#E5D8C8]/80 bg-[#FDF8F2]/92 backdrop-blur-sm px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        <button
          type="button"
          onClick={onBackToStudio}
          className="inline-flex items-center gap-1 rounded-full border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-medium text-[#4A3728] hover:border-[#E06D53] transition-colors shrink-0"
        >
          {isRecipientMode ? (
            <>
              <Sparkles className="w-3 h-3" style={{ color: accent }} />
              <span>我也要做一份</span>
            </>
          ) : (
            <>
              <ArrowLeft className="w-3 h-3" />
              <span>返回编辑</span>
            </>
          )}
        </button>

        {step > 0 ? (
          <div className="flex items-center gap-1.5">
            {([1, 2, 3, 4, 5] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  playPageFlip();
                  goToStep(p);
                }}
                aria-label={`跳到第 ${p} 页`}
                style={{
                  backgroundColor: step === p ? accent : '#D7C7B5',
                }}
                className={`h-1.5 rounded-full transition-all ${
                  step === p ? 'w-5' : 'w-1.5'
                }`}
              />
            ))}
          </div>
        ) : (
          <span className="text-[10px] tracking-[0.14em] uppercase text-[#8C7362] truncate">
            WAX SEAL · 待拆封
          </span>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          {!isRecipientMode && step > 0 && (
            <button
              type="button"
              onClick={() => {
                setClosingDraft(gift.closingMessage);
                setTweakOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5D8C8] bg-[#FFFDF9] px-2 py-1 text-[10px] font-medium text-[#6E5A4B]"
              title="礼盒内微调文风与寄语"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span className="hidden min-[400px]:inline">微调</span>
            </button>
          )}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? '开启音效' : '关闭音效'}
            className="p-1.5 rounded-full border border-[#E5D8C8] bg-[#FFFDF9] text-[#8C7362] hover:text-[#4A3728]"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <span className="font-mono text-[11px] text-[#8C7362]">
            {step === 0 ? '00/05' : `0${step}/05`}
          </span>
        </div>
      </header>

      <main
        className="flex-1"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div key={step} className={step > 0 ? pageAnimClass : undefined}>
          {step === 0 && (
            <WaxSealEnvelope
              gift={gift}
              isRecipientMode={isRecipientMode}
              onUnsealed={() => goToStep(1)}
            />
          )}

          {step === 1 && <PageCover gift={gift} onNext={() => goToStep(2)} />}

          {step === 2 && (
            <PagePolaroids
              gift={gift}
              isRecipientMode={isRecipientMode}
              onUpdateGift={handleGiftChange}
              onNotify={onNotify}
              onPrev={() => goToStep(1)}
              onNext={() => goToStep(3)}
            />
          )}

          {step === 3 && (
            <PageTimeline
              gift={gift}
              onPrev={() => goToStep(2)}
              onNext={() => goToStep(4)}
            />
          )}

          {step === 4 && (
            <PageQuiz
              gift={gift}
              answers={answers}
              onSelectAnswer={handleSelectAnswer}
              onResetQuiz={handleResetQuiz}
              onPrev={() => goToStep(3)}
              onUnlockCertificate={() => goToStep(5)}
            />
          )}

          {step === 5 && (
            <PageCertificate
              gift={gift}
              certState={certState}
              onChangeCertState={setCertState}
              onUpdateGift={onUpdateGift}
              onPreviewAsRecipient={onPreviewAsRecipient}
              quizCompleted={completed}
              quizScore={score}
              quizRank={rank}
              isRecipientMode={isRecipientMode}
              onPrev={() => goToStep(4)}
              onGoToQuiz={() => goToStep(4)}
              onReplayEnvelope={() => goToStep(0)}
              onBackToStudio={onBackToStudio}
              onNotify={onNotify}
            />
          )}
        </div>
      </main>

      {tweakOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#4A3728]/40 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setTweakOpen(false)}
        >
          <div
            className="w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl border border-[#E5D8C8] bg-[#FFFDF9] p-5 shadow-2xl animate-page-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" style={{ color: accent }} />
                <h3 className="font-serif-editorial text-base font-bold text-[#4A3728]">
                  礼盒微调 · 文风与封底寄语
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTweakOpen(false)}
                className="p-1.5 rounded-full text-[#8C7362] hover:bg-[#F5ECE0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              {TONE_OPTIONS.map((t) => {
                const active = (gift.toneStyle || 'editorial') === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => handleSelectTone(t.value)}
                    style={
                      active
                        ? { borderColor: accent, backgroundColor: tint, color: accentDeep }
                        : undefined
                    }
                    className={`rounded-xl border p-2 text-center transition-all ${
                      active
                        ? ''
                        : 'border-[#E5D8C8] bg-[#FDF8F2] text-[#6E5A4B]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{t.label}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{t.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#4A3728]">
                自定义封底纪念寄语
              </label>
              <button
                type="button"
                onClick={handleRestoreOriginalClosing}
                className="inline-flex items-center gap-1 text-[11px] text-[#8C7362] hover:text-[#4A3728]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>恢复原版寄语</span>
              </button>
            </div>
            <textarea
              rows={4}
              value={closingDraft}
              onChange={(e) => setClosingDraft(e.target.value)}
              className="w-full rounded-2xl border border-[#E5D8C8] bg-[#FDF8F2] p-3 text-xs leading-relaxed text-[#4A3728] focus:outline-none"
            />

            <button
              type="button"
              onClick={handleSaveClosing}
              className="mt-3 w-full rounded-2xl bg-[#4A3728] py-3 text-xs font-semibold text-[#FFFDF9] hover:bg-[#3A2B1F]"
            >
              保存修改并应用到礼盒
            </button>
          </div>
        </div>
      )}
    </div>
  );
};