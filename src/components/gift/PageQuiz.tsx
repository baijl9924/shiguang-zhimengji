import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { GiftData } from '../../types/gift';
import { playPageFlip, playQuizRight, playQuizWrong, playStampThud } from '../../utils/soundFoley';

interface Props {
  gift: GiftData;
  answers: Array<number | null>;
  onSelectAnswer: (questionIndex: number, optionIndex: number) => void;
  onResetQuiz: () => void;
  onPrev: () => void;
  onUnlockCertificate: () => void;
}

export function computeQuizResult(
  gift: GiftData,
  answers: Array<number | null>
): { completed: boolean; correctCount: number; score: number; rank: string } {
  const total = Math.max(1, gift.quiz.length);
  const completed =
    answers.length === gift.quiz.length && answers.every((a) => a !== null);
  const correctCount = gift.quiz.reduce((sum, q, idx) => {
    return sum + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  if (!completed) {
    return { completed: false, correctCount, score: 0, rank: '待挑战' };
  }

  if (correctCount >= total) {
    return { completed: true, correctCount, score: 100, rank: '灵魂共振' };
  }
  if (correctCount === 2) {
    return { completed: true, correctCount, score: 88, rank: '心有灵犀' };
  }
  if (correctCount === 1) {
    return { completed: true, correctCount, score: 72, rank: '嘴硬心软' };
  }
  return { completed: true, correctCount, score: 66, rank: '罚喝奶茶补课' };
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const PageQuiz: React.FC<Props> = ({
  gift,
  answers,
  onSelectAnswer,
  onResetQuiz,
  onPrev,
  onUnlockCertificate,
}) => {
  const [qIdx, setQIdx] = useState(() => {
    const firstUnanswered = answers.findIndex((a) => a === null);
    return firstUnanswered === -1 ? gift.quiz.length - 1 : firstUnanswered;
  });

  const questions = gift.quiz;
  const currentQ = questions[qIdx];
  const selectedOpt = answers[qIdx];
  const isCorrect = selectedOpt !== null && selectedOpt === currentQ?.correctIndex;
  const { completed, correctCount, score, rank } = computeQuizResult(gift, answers);

  const accent = gift.themePalette?.accent || '#E06D53';
  const accentDeep = gift.themePalette?.accentDeep || '#B84A32';
  const tint = gift.themePalette?.tint || '#FDF2EE';

  const handleChoose = (optIdx: number) => {
    if (selectedOpt !== null) return;
    if (optIdx === currentQ.correctIndex) playQuizRight();
    else playQuizWrong();
    onSelectAnswer(qIdx, optIdx);
  };

  const handleReplay = () => {
    playPageFlip();
    onResetQuiz();
    setQIdx(0);
  };

  return (
    <div className="px-4 pb-8 pt-2">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#8C7362]">
            CHAPTER 04 · TACIT QUIZ
          </span>
          <h2 className="font-serif-editorial text-xl font-bold text-[#4A3728]">
            「只有我们懂」默契大考验
          </h2>
        </div>
        <span
          className="rounded-full border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-1 text-xs font-semibold"
          style={{ color: accent }}
        >
          第 {qIdx + 1} / {questions.length} 题
        </span>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2">
        {questions.map((q, idx) => {
          const ans = answers[idx];
          const done = ans !== null;
          const right = done && ans === q.correctIndex;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setQIdx(idx)}
              style={{
                backgroundColor:
                  idx === qIdx
                    ? accent
                    : done
                      ? right
                        ? '#2C5E4F'
                        : '#D68A76'
                      : '#E5D8C8',
              }}
              className="h-2 rounded-full transition-all"
              aria-label={`跳到第 ${idx + 1} 题`}
            />
          );
        })}
      </div>

      {currentQ && (
        <div
          key={currentQ.id}
          className="relative overflow-hidden rounded-[24px] border border-[#E5D8C8] bg-[#FFFDF9] p-4.5 shadow-[0_10px_28px_-12px_rgba(74,55,40,0.14)] animate-page-in"
        >
          {selectedOpt !== null && isCorrect && (
            <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-around">
              {[accent, '#2C5E4F', '#C9924A', accent, '#2C5E4F'].map((c, i) => (
                <span
                  key={i}
                  className="h-2.5 w-2.5 rounded-sm animate-confetti"
                  style={{ backgroundColor: c, animationDelay: `${i * 65}ms` }}
                />
              ))}
            </div>
          )}

          <div className="flex items-start gap-2 mb-4">
            <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accent }} />
            <h3 className="font-serif-editorial text-base leading-snug font-semibold text-[#4A3728]">
              {currentQ.question}
            </h3>
          </div>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, optIdx) => {
              const isChosen = selectedOpt === optIdx;
              const isTrueOption = optIdx === currentQ.correctIndex;
              let cardStyle = 'border-[#E5D8C8] bg-[#FDF8F2] text-[#4A3728]';
              let inlineStyle: React.CSSProperties | undefined;

              if (selectedOpt !== null) {
                if (isTrueOption) {
                  cardStyle = 'border-[#2C5E4F] bg-[#EDF4F1] text-[#2C5E4F] font-semibold';
                } else if (isChosen) {
                  cardStyle = '';
                  inlineStyle = {
                    borderColor: accent,
                    backgroundColor: tint,
                    color: accentDeep,
                  };
                } else {
                  cardStyle = 'border-[#EFE6DA] bg-[#FAF5EE] text-[#A29182] opacity-75';
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={selectedOpt !== null}
                  onClick={() => handleChoose(optIdx)}
                  style={inlineStyle}
                  className={`w-full flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left text-xs leading-relaxed transition-all ${cardStyle}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/25 text-[11px] font-bold">
                      {OPTION_LABELS[optIdx]}
                    </span>
                    <span className="break-words">{opt}</span>
                  </div>

                  {selectedOpt !== null && isTrueOption && (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2C5E4F]" />
                  )}
                  {selectedOpt !== null && isChosen && !isTrueOption && (
                    <XCircle className="w-4 h-4 shrink-0" style={{ color: accent }} />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <div className="mt-4 space-y-2.5 animate-page-in">
              <div
                className="rounded-xl px-3.5 py-2.5 text-xs font-medium leading-relaxed border"
                style={
                  isCorrect
                    ? {
                        backgroundColor: '#EDF4F1',
                        color: '#2C5E4F',
                        borderColor: 'rgba(44, 94, 79, 0.25)',
                      }
                    : {
                        backgroundColor: tint,
                        color: accentDeep,
                        borderColor: `color-mix(in srgb, ${accent} 25%, transparent)`,
                      }
                }
              >
                {isCorrect ? currentQ.rightFeedback : currentQ.wrongFeedback}
              </div>

              <div className="rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-[11px] leading-relaxed text-[#6E5A4B]">
                <span className="font-semibold text-[#4A3728]">原话出处：</span>
                {currentQ.sourceQuote}
              </div>

              {qIdx < questions.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    playPageFlip();
                    setQIdx(qIdx + 1);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#4A3728] py-2.5 text-xs font-medium text-[#FFFDF9] hover:bg-[#3A2B1F] transition-colors"
                >
                  <span>下一题</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {completed && (
        <div className="mt-4 rounded-[22px] border border-[#2C5E4F]/30 bg-gradient-to-br from-[#FFFDF9] to-[#F3F8F5] p-4 shadow-sm animate-page-in">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] tracking-[0.18em] uppercase text-[#2C5E4F] font-semibold">
                COMPATIBILITY RESULT
              </div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span
                  className="font-serif-editorial text-2xl font-bold"
                  style={{ color: accent }}
                >
                  {score}%
                </span>
                <span className="font-serif-editorial text-base font-bold text-[#2C5E4F]">
                  · {rank}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6E5A4B]">
                3 道默契题答对 {correctCount} 道，已为你签发专属封底纪念证书！
              </p>
            </div>
            <button
              type="button"
              onClick={handleReplay}
              className="flex flex-col items-center gap-0.5 rounded-xl border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-2 text-[10px] text-[#8C7362] hover:text-[#4A3728]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重玩</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playStampThud();
              onUnlockCertificate();
            }}
            className="mt-3.5 w-full flex items-center justify-center gap-2 rounded-xl bg-[#2C5E4F] py-3 text-sm font-semibold text-[#FFFDF9] shadow-md hover:bg-[#234C40] transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>解锁封底纪念证书 & 送礼链接</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {!completed && (
        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playPageFlip();
              onPrev();
            }}
            className="flex items-center justify-center gap-1 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] px-4 py-2.5 text-xs font-medium text-[#8C7362] hover:text-[#4A3728]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回曲线页</span>
          </button>
          <span className="text-[11px] text-[#8C7362]">答完 3 题解锁最终封底证书</span>
        </div>
      )}
    </div>
  );
};