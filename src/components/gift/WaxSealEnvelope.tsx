import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { GiftData } from '../../types/gift';
import { playWaxBreak } from '../../utils/soundFoley';

interface Props {
  gift: GiftData;
  isRecipientMode: boolean;
  onUnsealed: () => void;
}

export const WaxSealEnvelope: React.FC<Props> = ({
  gift,
  isRecipientMode,
  onUnsealed,
}) => {
  const [opening, setOpening] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState('');
  const [unlocked, setUnlocked] = useState(!gift.lockAnswer);
  const [showHint, setShowHint] = useState(false);

  const yearLabel = gift.createdAt?.slice(0, 4) || String(new Date().getFullYear());
  const accent = gift.themePalette?.accent || '#E06D53';
  const accentDeep = gift.themePalette?.accentDeep || '#B84A32';
  const tint = gift.themePalette?.tint || '#FDF2EE';

  const handleOpen = () => {
    if (opening || !unlocked) return;
    playWaxBreak();
    setOpening(true);
    window.setTimeout(() => {
      onUnsealed();
    }, 820);
  };

  const handleCheckPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = (gift.lockAnswer || '').trim().toLowerCase();
    const actual = passInput.trim().toLowerCase();
    if (!actual) {
      setPassError('请输入暗号后再拆封哦～');
      return;
    }

    const minRequiredLen = Math.min(expected.length, Math.max(2, Math.ceil(expected.length * 0.7)));
    const matched =
      actual === expected ||
      actual.includes(expected) ||
      (actual.length >= minRequiredLen && expected.includes(actual));

    if (matched) {
      setPassError('');
      setUnlocked(true);
    } else {
      setPassError('暗号好像差一点点，点一下提示再试试～');
    }
  };

  const cleanHint = (gift.lockHint || '').replace(/^提示[:：]\s*/, '');

  return (
    <div className="min-h-[78dvh] flex flex-col items-center justify-center px-5 py-8 animate-page-in">
      {isRecipientMode && (
        <div
          className="mb-4 rounded-full border px-3.5 py-1 text-[11px] font-medium"
          style={{
            backgroundColor: tint,
            borderColor: `color-mix(in srgb, ${accent} 32%, transparent)`,
            color: accentDeep,
          }}
        >
          ✨ 你收到了一份来自「{gift.senderName}」的专属时光纪念礼
        </div>
      )}

      <div
        className={`relative w-full max-w-[356px] transition-all duration-700 ${
          opening ? 'scale-[1.02] opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-4 top-5 z-0 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] px-4 py-3 text-center shadow-md transition-all duration-500 ${
            opening ? 'animate-letter-slide opacity-100' : 'translate-y-2 opacity-0'
          }`}
        >
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#C9924A]">
            {gift.id}
          </p>
          <p className="mt-1 font-serif-editorial text-sm font-bold text-[#4A3728] truncate">
            {gift.magazineTitle}
          </p>
        </div>

        <div className="relative z-10 rounded-[24px] border border-[#DFCFC0] bg-[#FAF2E7] shadow-[0_20px_50px_-14px_rgba(74,55,40,0.25)]">
          <div
            className="relative z-20 h-32 w-full rounded-t-[24px] border-b border-[#E5D6C5] bg-gradient-to-b from-[#FFFDF9] to-[#F5E9D9] origin-top transition-transform duration-500"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 92%)',
              transform: opening
                ? 'perspective(650px) rotateX(158deg)'
                : 'perspective(650px) rotateX(0deg)',
            }}
          />

          <div className="absolute right-4 top-4 z-30 flex items-center gap-1.5 opacity-85">
            <div
              className="flex h-11 w-9 flex-col items-center justify-center rounded border bg-[#FFFDF9] text-[9px] font-semibold shadow-xs"
              style={{
                borderColor: `color-mix(in srgb, ${accent} 50%, transparent)`,
                color: accentDeep,
              }}
            >
              <span>{yearLabel}</span>
              <span className="font-serif-editorial text-xs">时光</span>
            </div>
          </div>

          <div className="absolute left-5 top-5 z-30 text-[10px] tracking-[0.16em] uppercase text-[#8C7362]">
            {gift.id}
          </div>

          <div className="relative z-20 px-6 pt-2 pb-8 text-center">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#8C7362] mb-2">
              FOR YOU · 专属亲启
            </p>
            <h2 className="font-serif-editorial text-2xl font-bold text-[#4A3728] leading-snug">
              致 {gift.receiverName}
            </h2>
            <p className="mt-1.5 text-xs text-[#8C7362] leading-relaxed">
              {gift.envelopeSubtitle}
            </p>

            {!unlocked ? (
              <form onSubmit={handleCheckPasscode} className="my-6 space-y-2.5 text-left">
                <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A3728]">
                      <Lock className="w-3.5 h-3.5" style={{ color: accent }} />
                      输入专属暗号拆封火漆
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="text-[11px] hover:underline"
                      style={{ color: accent }}
                    >
                      {showHint ? '收起提示' : '查看提示'}
                    </button>
                  </div>

                  {showHint && (
                    <p className="mb-2 text-[11px] text-[#8C7362] bg-[#FDF8F2] rounded-lg px-2.5 py-1.5">
                      提示：{cleanHint || `共 ${gift.lockAnswer?.length || 2} 个字，属于你们的专属暗号`}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={passInput}
                      onChange={(e) => {
                        setPassInput(e.target.value);
                        setPassError('');
                      }}
                      placeholder="输入完整暗号…"
                      className="flex-1 rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-xs text-[#4A3728] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#4A3728] px-3.5 py-2 text-xs font-medium text-[#FFFDF9]"
                    >
                      解锁
                    </button>
                  </div>

                  {passError && (
                    <p className="mt-1.5 text-[11px]" style={{ color: accentDeep }}>
                      {passError}
                    </p>
                  )}
                </div>
              </form>
            ) : (
              <div className="relative my-7 flex flex-col items-center justify-center">
                {opening && (
                  <>
                    <span className="absolute -top-2 left-1/3 h-2 w-2 rounded-full bg-[#C9924A] animate-sparkle" />
                    <span
                      className="absolute -top-3 right-1/3 h-2.5 w-2.5 rounded-full animate-sparkle"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="absolute top-1 left-1/4 h-1.5 w-1.5 rounded-full bg-[#2C5E4F] animate-sparkle" />
                  </>
                )}

                <button
                  type="button"
                  onClick={handleOpen}
                  aria-label="轻触拆封"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${accent}, ${accentDeep})`,
                  }}
                  className={`group relative flex h-24 w-24 items-center justify-center rounded-full text-[#FFFDF9] cursor-pointer active:scale-95 transition-all ${
                    opening ? 'scale-110 opacity-0 duration-300' : 'animate-seal-pulse'
                  }`}
                >
                  <span
                    className="pointer-events-none absolute -inset-1.5 rounded-full border-[3px] border-dashed"
                    style={{ borderColor: `color-mix(in srgb, ${accent} 52%, transparent)` }}
                  />
                  <span className="pointer-events-none absolute inset-2 rounded-full border border-[#FFE5DC]/45 shadow-inner" />
                  <div className="relative z-10 flex flex-col items-center">
                    <span className="font-serif-editorial text-base font-bold tracking-wider">
                      轻触拆封
                    </span>
                    <span className="mt-0.5 text-[9px] tracking-[0.2em] opacity-85 uppercase">
                      OPEN GIFT
                    </span>
                  </div>
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-2 text-xs text-[#8C7362]">
              <span className="h-px w-8 bg-[#DFCFC0]" />
              <span>FROM {gift.senderName}</span>
              <span className="h-px w-8 bg-[#DFCFC0]" />
            </div>
          </div>

          <div className="overflow-hidden rounded-b-[24px]">
            <div
              className="h-2 w-full opacity-75"
              style={{
                background: `repeating-linear-gradient(45deg, ${accent} 0 10px, #FFFDF9 10px 20px, #2C5E4F 20px 30px, #FFFDF9 30px 40px)`,
              }}
            />
          </div>
        </div>
      </div>

      <p className="mt-5 text-[11px] text-[#8C7362]">
        {unlocked
          ? '点击中央立体火漆印章，开启 5 页互动纪念画报'
          : '验证通过后即可轻触火漆印章拆封'}
      </p>
    </div>
  );
};