import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface Props {
  receiverName: string;
  evidenceSummary?: string;
}

export const WeavingLoader: React.FC<Props> = ({
  receiverName,
  evidenceSummary,
}) => {
  const [stageIdx, setStageIdx] = useState(0);

  const stages = [
    evidenceSummary || '正在打捞对话里的深夜时刻与情感脉络…',
    '过滤停用词并提取专属高频暗号…',
    '计算情绪温度波动与关键转折节点…',
    '基于真实原话定制 3 道默契彩蛋题…',
    '正在融化珊瑚红火漆封蜡…',
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 340);
    return () => window.clearInterval(timer);
  }, [stages.length]);

  const progress = Math.min(100, ((stageIdx + 1) / stages.length) * 100);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#FDF8F2]/95 backdrop-blur-sm px-6">
      <div className="w-full max-w-[340px] rounded-3xl border border-[#E5D8C8] bg-[#FFFDF9] p-7 text-center shadow-xl animate-page-in">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#E06D53] to-[#B84A32] text-[#FFFDF9] shadow-lg animate-seal-pulse">
          <Sparkles className="w-7 h-7" />
        </div>

        <p className="text-[11px] tracking-[0.22em] uppercase text-[#8C7362] mb-1.5">
          WEAVING TIME GIFT
        </p>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#4A3728] mb-2">
          正在为「{receiverName || 'TA'}」织梦
        </h3>

        <p className="min-h-[36px] text-xs leading-relaxed text-[#E06D53] font-medium transition-all duration-300">
          {stages[stageIdx]}
        </p>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F1E6D8]">
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-[#C9924A] via-[#E06D53] to-[#2C5E4F] transition-all duration-300"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-white/30 animate-thread-shimmer" />
          </div>
        </div>

        <div className="mt-4 flex justify-center gap-1.5">
          {stages.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx <= stageIdx ? 'w-4 bg-[#E06D53]' : 'w-1.5 bg-[#E5D8C8]'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
