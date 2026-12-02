import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Flame, Sparkles } from 'lucide-react';
import { GiftData } from '../../types/gift';
import { playPageFlip } from '../../utils/soundFoley';

interface Props {
  gift: GiftData;
  onPrev: () => void;
  onNext: () => void;
}

export const PageTimeline: React.FC<Props> = ({ gift, onPrev, onNext }) => {
  const nodes = gift.timeline;
  const [activeIdx, setActiveIdx] = useState(0);
  const current = nodes[activeIdx] || nodes[0];

  const minTemp = 45;
  const maxTemp = 100;

  // Dynamically compute evenly spaced X positions for 1..4 nodes
  const visibleNodes = nodes.slice(0, 4);
  const points = visibleNodes.map((node, idx, arr) => {
    const x =
      arr.length === 1
        ? 180
        : 45 + (idx * 270) / Math.max(1, arr.length - 1);
    const clamped = Math.max(minTemp, Math.min(maxTemp, node.temperature));
    const y = 132 - ((clamped - minTemp) / (maxTemp - minTemp)) * 90;
    return { x, y, node };
  });

  const linePath = points.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[i - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} 148 L ${points[0].x} 148 Z`
      : '';

  const peakTemp =
    nodes.length > 0 ? Math.max(...nodes.map((n) => n.temperature)) : 80;
  const accent = gift.themePalette?.accent || '#E06D53';

  return (
    <div className="px-4 pb-8 pt-2">
      <div className="mb-3">
        <span className="text-[10px] tracking-[0.2em] uppercase text-[#8C7362]">
          CHAPTER 03 · EMOTION CURVE
        </span>
        <h2 className="font-serif-editorial text-xl font-bold text-[#4A3728]">
          情绪温度曲线 & 关键时间轴
        </h2>
        <p className="mt-0.5 text-xs text-[#8C7362]">
          轻触曲线上的任意记忆节点，重温当时的真实对话与判定依据
        </p>
      </div>

      {/* SVG Bezier Curve Card */}
      <div className="rounded-[24px] border border-[#E5D8C8] bg-[#FFFDF9] p-4 shadow-[0_10px_28px_-12px_rgba(74,55,40,0.14)]">
        <div className="flex items-center justify-between text-[11px] text-[#8C7362] mb-1">
          <span>这段时光的真实温度轨迹</span>
          <span
            className="inline-flex items-center gap-1 font-medium"
            style={{ color: accent }}
          >
            <Flame className="w-3.5 h-3.5" />
            峰值 {peakTemp}°C
          </span>
        </div>

        <svg viewBox="0 0 360 175" className="w-full h-auto overflow-visible select-none">
          <defs>
            <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
              <stop offset="100%" stopColor={accent} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[48, 88, 128].map((gy) => (
            <line
              key={gy}
              x1="20"
              y1={gy}
              x2="340"
              y2={gy}
              stroke="#E5D8C8"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}

          {areaPath && <path d={areaPath} fill="url(#tempAreaGrad)" />}

          {linePath && points.length > 1 && (
            <path
              d={linePath}
              pathLength={1}
              fill="none"
              stroke={accent}
              strokeWidth="3"
              strokeLinecap="round"
              className="animate-curve-draw"
            />
          )}

          {points.map(({ x, y, node }, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <g
                key={node.id}
                onClick={() => setActiveIdx(idx)}
                className="cursor-pointer"
              >
                <circle cx={x} cy={y} r="20" fill="transparent" />

                {isSelected && (
                  <circle cx={x} cy={y} r="13" fill={accent} opacity="0.22" />
                )}

                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 7.5 : 5.5}
                  fill={isSelected ? accent : '#FFFDF9'}
                  stroke={accent}
                  strokeWidth="2.5"
                />

                <text
                  x={x}
                  y={y - 14}
                  textAnchor="middle"
                  fill={isSelected ? '#4A3728' : '#8C7362'}
                  fontSize="10.5"
                  fontWeight={isSelected ? '700' : '500'}
                >
                  {node.temperature}°C
                </text>

                <text
                  x={x}
                  y="163"
                  textAnchor="middle"
                  fill={isSelected ? '#4A3728' : '#8C7362'}
                  fontSize="11"
                  fontWeight={isSelected ? '700' : '500'}
                >
                  {node.stageTitle}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          className="mt-2 grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${visibleNodes.length}, minmax(0, 1fr))` }}
        >
          {visibleNodes.map((n, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                style={active ? { backgroundColor: accent } : undefined}
                className={`rounded-xl py-1.5 px-1 text-[11px] font-medium transition-all truncate ${
                  active
                    ? 'text-[#FFFDF9] shadow-xs'
                    : 'bg-[#FDF8F2] text-[#8C7362] hover:bg-[#F5EBDD]'
                }`}
              >
                {n.stageTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Node Detail Card + Explainable Reasoning Pill */}
      {current && (
        <div
          key={current.id}
          className="mt-4 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-4 shadow-sm animate-page-in"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#EDF4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#2C5E4F]">
                {current.stageTitle}
              </span>
              <span className="text-xs font-mono text-[#8C7362]">{current.dateLabel}</span>
            </div>
            <span
              className="font-serif-editorial text-sm font-bold"
              style={{ color: accent }}
            >
              {current.temperature}°C
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#4A3728] font-medium">
            {current.summary}
          </p>

          <div className="mt-3 rounded-xl border-l-2 border-[#2C5E4F] bg-[#FDF8F2] px-3 py-2 text-xs leading-relaxed text-[#6E5A4B]">
            <span className="font-semibold text-[#2C5E4F]">{current.speaker}：</span>
            “{current.quote}”
          </div>

          {current.evidence && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#FAF4EB] px-2.5 py-1.5 text-[10px] text-[#7D6656]">
              <Sparkles className="w-3 h-3 text-[#C9924A] shrink-0" />
              <span className="font-medium text-[#4A3728]">织梦判定依据：</span>
              <span>深夜占比 {current.evidence.latePct}%</span>
              {current.evidence.warmCues.length > 0 && (
                <span>· 暖意词「{current.evidence.warmCues.join('、')}」</span>
              )}
              {current.evidence.dipCues.length > 0 && (
                <span>· 波动词「{current.evidence.dipCues.join('、')}」</span>
              )}
            </div>
          )}
        </div>
      )}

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
          style={{ backgroundColor: accent }}
          className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-medium text-[#FFFDF9] shadow-md hover:brightness-105 transition-all"
        >
          <span>挑战第 4 页 · 默契大考验</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};