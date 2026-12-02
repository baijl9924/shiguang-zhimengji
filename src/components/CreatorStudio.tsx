import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Edit3,
  FileText,
  ImagePlus,
  KeyRound,
  Lock,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { PRESET_STORIES } from '../data/presets';
import { extractTopKeywords, parseChatLog } from '../engine/localAnalyzer';
import { GiftData, PresetStory, RelationType } from '../types/gift';
import { compressLocalImages } from '../utils/imageCompress';
import { decodeGiftFromHashAsync, extractShareTokenInfo } from '../utils/shareHash';
import { AbaoPromptBar } from './AbaoPromptBar';
import { PolaroidIllustration } from './PolaroidIllustration';

export interface CreatorDraft {
  relationType: RelationType;
  senderName: string;
  receiverName: string;
  customTitle: string;
  rawChatText: string;
  photos: string[];
  maskPii: boolean;
}

interface Props {
  draft: CreatorDraft;
  onChangeDraft: (updater: (prev: CreatorDraft) => CreatorDraft) => void;
  onOpenPreset: (preset: PresetStory) => void;
  onGenerateCustom: (payload: CreatorDraft) => void;
  onOpenGiftDirect: (gift: GiftData) => void;
  onOpenSettings: () => void;
  onNotify: (msg: string) => void;
  aiConfigured: boolean;
}

const RELATION_OPTIONS: Array<{ value: RelationType; title: string; hint: string }> = [
  { value: 'lover', title: '💌 恋人', hint: '纪念日 · 情书' },
  { value: 'friend', title: '👯 挚友', hint: '毕业 · 损友' },
  { value: 'family', title: '🏡 家人', hint: '亲情 · 烟火' },
];

export const CreatorStudio: React.FC<Props> = ({
  draft,
  onChangeDraft,
  onOpenPreset,
  onGenerateCustom,
  onOpenGiftDirect,
  onOpenSettings,
  onNotify,
  aiConfigured,
}) => {
  const [errorMsg, setErrorMsg] = useState('');
  const [isReadingImages, setIsReadingImages] = useState(false);
  const [passcodeOpen, setPasscodeOpen] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const studioRef = useRef<HTMLDivElement>(null);
  const txtInputRef = useRef<HTMLInputElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);

  const liveMetrics = useMemo(() => {
    const raw = draft.rawChatText.trim();
    if (!raw) return null;
    const msgs = parseChatLog(
      raw,
      draft.senderName.trim() || '我',
      draft.receiverName.trim() || 'TA'
    );
    const kws = extractTopKeywords(
      msgs,
      draft.senderName.trim() || '我',
      draft.receiverName.trim() || 'TA'
    );
    const speakers: string[] = [];
    for (const m of msgs) {
      if (m.sender && !speakers.includes(m.sender)) {
        speakers.push(m.sender);
      }
      if (speakers.length >= 2) break;
    }
    const lateCount = msgs.filter((m) => m.isLateNight).length;
    return {
      msgCount: msgs.length,
      lateCount,
      topWord: kws[0]?.word || '陪伴',
      speakers,
    };
  }, [draft.rawChatText, draft.senderName, draft.receiverName]);

  const handleLoadPresetToEditor = (preset: PresetStory) => {
    onChangeDraft((prev) => ({
      ...prev,
      relationType: preset.gift.relationType,
      senderName: preset.gift.senderName,
      receiverName: preset.gift.receiverName,
      customTitle: preset.gift.magazineTitle,
      rawChatText: preset.rawChatText,
    }));
    setErrorMsg('');
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrefillFromAbao = (patch: {
    relationType: RelationType;
    receiverName?: string;
    customTitle?: string;
    rawChatText?: string;
  }) => {
    onChangeDraft((prev) => ({
      ...prev,
      relationType: patch.relationType,
      receiverName: patch.receiverName || prev.receiverName,
      customTitle: patch.customTitle || prev.customTitle,
      rawChatText: patch.rawChatText || prev.rawChatText,
    }));
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleTxtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (content.trim()) {
        const trimmed = content.length > 25000;
        onChangeDraft((prev) => ({
          ...prev,
          rawChatText: content.slice(0, 25000),
        }));
        setErrorMsg('');
        onNotify(
          trimmed
            ? '文档较长，已自动截取前 25,000 字进行本地分析'
            : `已导入 ${file.name}`
        );
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsReadingImages(true);
    try {
      const remaining = Math.max(0, 4 - draft.photos.length);
      if (remaining > 0) {
        const compressed = await compressLocalImages(files, remaining);
        onChangeDraft((prev) => ({
          ...prev,
          photos: [...prev.photos, ...compressed].slice(0, 4),
        }));
      }
    } finally {
      setIsReadingImages(false);
      e.target.value = '';
    }
  };

  const handleFillSpeakers = () => {
    if (!liveMetrics || liveMetrics.speakers.length === 0) return;
    onChangeDraft((prev) => ({
      ...prev,
      senderName: liveMetrics.speakers[0] || prev.senderName,
      receiverName: liveMetrics.speakers[1] || prev.receiverName,
    }));
    onNotify('已自动填入识别到的双方昵称');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadingImages) {
      onNotify('照片还在压缩处理中，请稍等 1 秒～');
      return;
    }
    if (!draft.rawChatText.trim()) {
      setErrorMsg('先粘贴几句聊天记录，或者直接点上方任意「一键试玩故事」体验拆封哦～');
      return;
    }
    setErrorMsg('');
    onGenerateCustom({
      ...draft,
      senderName: draft.senderName.trim() || '我',
      receiverName: draft.receiverName.trim() || 'TA',
      customTitle: draft.customTitle.trim(),
    });
  };

  const handleUnlockByPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractShareTokenInfo(passcodeInput)) {
      setPasscodeError('未识别到有效的 #gift= 链接或 #SG2 时光口令，请确认粘贴完整');
      return;
    }
    const decoded = await decodeGiftFromHashAsync(passcodeInput);
    if (!decoded) {
      setPasscodeError('口令解析失败或已损坏，请检查是否缺少末尾字符');
      return;
    }
    setPasscodeError('');
    setPasscodeOpen(false);
    setPasscodeInput('');
    onOpenGiftDirect(decoded);
  };

  const charCount = draft.rawChatText.replace(/\s+/g, '').length;
  const lineCount = draft.rawChatText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean).length;

  const showSpeakerChip =
    liveMetrics &&
    liveMetrics.speakers.length >= 2 &&
    (draft.senderName !== liveMetrics.speakers[0] ||
      draft.receiverName !== liveMetrics.speakers[1]);

  return (
    <div className="pb-[max(5.5rem,env(safe-area-inset-bottom))] px-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
      {/* Masthead (375px-safe spacing) */}
      <header className="relative pb-4 mb-5 border-b border-[#E5D8C8]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[9px] tracking-[0.12em] uppercase text-[#8C7362] font-medium truncate">
            ISSUE 2026 · TIME WEAVER
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setPasscodeError('');
                setPasscodeOpen(true);
              }}
              className="flex items-center gap-1 rounded-full border border-[#E06D53]/35 bg-[#FDF2EE] px-2.5 py-1 text-[11px] font-medium text-[#B84A32] hover:bg-[#FCE6DF] transition-colors"
            >
              <KeyRound className="w-3 h-3" />
              <span>凭口令拆礼</span>
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-1 rounded-full border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-1 text-[11px] text-[#8C7362] hover:border-[#E06D53] hover:text-[#4A3728] transition-colors"
              title="AI 引擎设置（可选）"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{aiConfigured ? 'AI已连' : '隐私织梦'}</span>
            </button>
          </div>
        </div>

        <h1 className="font-serif-editorial text-[28px] leading-tight font-bold text-[#4A3728] tracking-tight">
          时光织梦机
        </h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#8C7362]">
          把沉睡在聊天记录、转账祝福与合照里的细碎心动，织成一份能拆开的互动纪念礼
        </p>
      </header>

      {/* Abao / Zhixiaobao Conversational Entry */}
      <AbaoPromptBar
        onTriggerPreset={onOpenPreset}
        onPrefillCustom={handlePrefillFromAbao}
      />

      {/* Hero Section: 3 One-Click Preset Stories with Mini Polaroid Thumbnails */}
      <section className="mb-7">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#E06D53]" />
            <h2 className="font-serif-editorial text-base font-semibold text-[#4A3728]">
              一键试玩真实故事
            </h2>
          </div>
          <span className="text-[11px] text-[#8C7362]">零登录 · 直接火漆拆封</span>
        </div>

        <div className="space-y-3">
          {PRESET_STORIES.map((preset, idx) => {
            const firstMoment = preset.gift.moments[0];
            return (
              <div
                key={preset.id}
                className="group relative rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-3.5 shadow-[0_4px_16px_-6px_rgba(74,55,40,0.08)] hover:border-[#E06D53]/60 transition-all"
              >
                <div className="flex items-start gap-3">
                  {/* Mini tilted Polaroid SVG thumbnail */}
                  <div
                    onClick={() => onOpenPreset(preset)}
                    className={`relative shrink-0 w-[74px] cursor-pointer rounded-lg border border-[#E2D4C4] bg-white p-1 pb-2 shadow-sm transition-transform group-hover:scale-105 ${
                      idx % 2 === 0 ? '-rotate-2' : 'rotate-2'
                    }`}
                  >
                    <div className="mx-auto -mt-2 mb-1 h-2 w-8 bg-[#E8D5B7]/90 washi-tape" />
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xs">
                      <PolaroidIllustration
                        id={firstMoment.illustrationId}
                        captionTag={firstMoment.captionTag}
                      />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <span className="text-sm leading-none">{preset.emoji}</span>
                      <span className="font-serif-editorial text-[15px] font-semibold text-[#4A3728] truncate">
                        {preset.cardTitle}
                      </span>
                      <span className="shrink-0 rounded-full bg-[#FDF3EA] px-2 py-0.5 text-[10px] font-medium text-[#B84A32] border border-[#E06D53]/20">
                        {preset.pairLabel}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#8C7362] line-clamp-2">
                      {preset.teaser}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#F2E9DD] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadPresetToEditor(preset)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C7362] hover:text-[#4A3728] transition-colors py-1"
                  >
                    <Edit3 className="w-3 h-3" />
                    查看原文再编辑
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPreset(preset)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#E06D53] px-3.5 py-1.5 text-xs font-medium text-[#FFFDF9] shadow-sm hover:bg-[#C9583E] active:scale-[0.98] transition-all"
                  >
                    <span>拆封试玩</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Creation Studio */}
      <section
        ref={studioRef}
        className="rounded-3xl border border-[#E5D8C8] bg-[#FFFDF9] p-4 shadow-[0_6px_24px_-8px_rgba(74,55,40,0.09)]"
      >
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#C9924A] font-semibold">
              CUSTOM EDITION
            </span>
            <h2 className="font-serif-editorial text-lg font-semibold text-[#4A3728]">
              定制专属纪念礼盒
            </h2>
          </div>
          <span className="rounded-full bg-[#EDF4F1] px-2.5 py-1 text-[10px] font-medium text-[#2C5E4F]">
            本地真文本解析
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Relation Pills (compact 2-line layout for 375px) */}
          <div>
            <label className="block text-xs font-medium text-[#4A3728] mb-2">
              选择礼物关系
            </label>
            <div className="grid grid-cols-3 gap-2">
              {RELATION_OPTIONS.map((opt) => {
                const active = draft.relationType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onChangeDraft((prev) => ({ ...prev, relationType: opt.value }))
                    }
                    className={`rounded-xl border px-1.5 py-2 text-center transition-all ${
                      active
                        ? 'border-[#E06D53] bg-[#FDF2EE] text-[#B84A32] shadow-sm'
                        : 'border-[#E5D8C8] bg-[#FDF8F2] text-[#8C7362] hover:border-[#C9924A]'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-tight">{opt.title}</div>
                    <div className="text-[10px] opacity-75 mt-0.5 truncate">{opt.hint}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Names */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#8C7362] mb-1">
                送礼人（我）
              </label>
              <input
                type="text"
                value={draft.senderName}
                onChange={(e) =>
                  onChangeDraft((prev) => ({ ...prev, senderName: e.target.value }))
                }
                placeholder="如：阿哲"
                maxLength={14}
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-xs text-[#4A3728] placeholder:text-[#B8A899] focus:outline-none focus:border-[#E06D53]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#8C7362] mb-1">
                收礼人（TA）
              </label>
              <input
                type="text"
                value={draft.receiverName}
                onChange={(e) =>
                  onChangeDraft((prev) => ({ ...prev, receiverName: e.target.value }))
                }
                placeholder="如：小鹿"
                maxLength={14}
                className="w-full rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-xs text-[#4A3728] placeholder:text-[#B8A899] focus:outline-none focus:border-[#E06D53]"
              />
            </div>
          </div>

          {showSpeakerChip && liveMetrics && (
            <button
              type="button"
              onClick={handleFillSpeakers}
              className="w-full flex items-center justify-between rounded-xl border border-[#2C5E4F]/30 bg-[#EDF4F1] px-3 py-1.5 text-[11px] text-[#2C5E4F] hover:bg-[#E2EFE9] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                识别到发言人「{liveMetrics.speakers.join(' / ')}」
              </span>
              <span className="font-semibold shrink-0 ml-2">一键填入</span>
            </button>
          )}

          <div>
            <label className="block text-[11px] font-medium text-[#8C7362] mb-1">
              纪念标题（可选，留空自动提炼）
            </label>
            <input
              type="text"
              value={draft.customTitle}
              onChange={(e) =>
                onChangeDraft((prev) => ({ ...prev, customTitle: e.target.value }))
              }
              placeholder="如：与你并肩的第 365 天"
              maxLength={28}
              className="w-full rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-xs text-[#4A3728] placeholder:text-[#B8A899] focus:outline-none focus:border-[#E06D53]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <label className="flex items-center gap-1 text-xs font-medium text-[#4A3728] truncate">
                <FileText className="w-3.5 h-3.5 text-[#E06D53] shrink-0" />
                <span className="truncate">粘贴聊天记录 / 亲情卡或小荷包留言</span>
              </label>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={txtInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleTxtUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => txtInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5D8C8] bg-[#FDF8F2] px-2 py-1 text-[11px] text-[#4A3728] hover:border-[#E06D53] transition-colors"
                >
                  <Upload className="w-3 h-3" />
                  导入 .txt
                </button>
                {draft.rawChatText && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft((prev) => ({ ...prev, rawChatText: '' }))
                    }
                    className="inline-flex items-center gap-0.5 text-[11px] text-[#8C7362] hover:text-[#B84A32]"
                  >
                    <Trash2 className="w-3 h-3" />
                    清空
                  </button>
                )}
              </div>
            </div>

            <textarea
              value={draft.rawChatText}
              onChange={(e) => {
                const val = e.target.value;
                onChangeDraft((prev) => ({ ...prev, rawChatText: val }));
                if (errorMsg) setErrorMsg('');
              }}
              rows={6}
              placeholder={`直接粘贴多行聊天记录即可，支持任意格式，例如：\n[2025/12/03 23:41] 阿哲：今晚风有点冷，到家没？\n[2025/12/03 23:43] 小鹿：刚到家！小荷包又攒了一笔跨年基金\n也可以不带时间，每行一句~`}
              className="w-full rounded-2xl border border-[#E5D8C8] bg-[#FDF8F2] p-3 text-xs leading-relaxed text-[#4A3728] placeholder:text-[#B4A394] focus:outline-none focus:border-[#E06D53] resize-y"
            />

            {liveMetrics ? (
              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-[#2C5E4F]/25 bg-[#F4F9F6] px-2.5 py-1.5 text-[11px] text-[#2C5E4F]">
                <span className="flex items-center gap-1.5 min-w-0 truncate">
                  <span className="h-2 w-2 rounded-full bg-[#2C5E4F] animate-pulse shrink-0" />
                  <span className="truncate">
                    本地直算 · 0上传：{liveMetrics.msgCount} 段 · 深夜 {liveMetrics.lateCount} 条 · 暗号「{liveMetrics.topWord}」
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] opacity-80">
                  {charCount}字
                </span>
              </div>
            ) : (
              <div className="mt-1 flex items-center justify-between text-[11px] text-[#8C7362]">
                <span>自动识别发送人、深夜时段与真实高频暗号</span>
                <span>
                  {lineCount} 段 · {charCount} 字
                </span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1 text-xs font-medium text-[#4A3728]">
                <ImagePlus className="w-3.5 h-3.5 text-[#2C5E4F]" />
                选择本地合照（1~4 张，可选）
              </label>
              <span className="text-[11px] text-[#8C7362]">{draft.photos.length}/4 张</span>
            </div>

            <input
              ref={imgInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-2">
              {draft.photos.map((src, idx) => (
                <div
                  key={idx}
                  className="relative h-16 w-16 rounded-xl border border-[#E5D8C8] bg-[#FFFDF9] p-1 shadow-sm"
                >
                  <img
                    src={src}
                    alt={`合照 ${idx + 1}`}
                    className="h-full w-full rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft((prev) => ({
                        ...prev,
                        photos: prev.photos.filter((_, i) => i !== idx),
                      }))
                    }
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#4A3728] text-[#FFFDF9] shadow"
                    aria-label="移除照片"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {draft.photos.length < 4 && (
                <button
                  type="button"
                  onClick={() => imgInputRef.current?.click()}
                  disabled={isReadingImages}
                  className="flex h-16 w-16 flex-col items-center justify-center rounded-xl border border-dashed border-[#CBBBA8] bg-[#FDF8F2] text-[#8C7362] hover:border-[#E06D53] hover:text-[#E06D53] transition-colors"
                >
                  <ImagePlus className="w-4 h-4 mb-0.5" />
                  <span className="text-[10px]">
                    {isReadingImages ? '处理中' : '选照片'}
                  </span>
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-[#8C7362]">
              上传合照后将自动识别照片主色调驱动杂志胶片配色；不选图则匹配语义 SVG 插画。
            </p>
          </div>

          <label className="flex items-center justify-between gap-2 rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 cursor-pointer">
            <span className="flex items-center gap-1.5 text-[11px] text-[#4A3728]">
              <Lock className="w-3.5 h-3.5 text-[#2C5E4F]" />
              <span>自动隐藏手机号 / 身份证 / 银行卡等敏感数字</span>
            </span>
            <input
              type="checkbox"
              checked={draft.maskPii}
              onChange={(e) =>
                onChangeDraft((prev) => ({ ...prev, maskPii: e.target.checked }))
              }
              className="h-4 w-4 accent-[#2C5E4F]"
            />
          </label>

          {errorMsg && (
            <div className="rounded-xl bg-[#FDF2EE] border border-[#E06D53]/40 px-3 py-2 text-xs text-[#B84A32]">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isReadingImages}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E06D53] to-[#C8563D] py-3.5 text-sm font-semibold text-[#FFFDF9] shadow-[0_8px_20px_-6px_rgba(224,109,83,0.65)] hover:brightness-105 active:scale-[0.99] disabled:opacity-60 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isReadingImages ? '正在压缩照片…' : '✨ 织成互动纪念礼盒'}</span>
          </button>
        </form>
      </section>

      <footer className="mt-6 rounded-2xl border border-[#DFD2C2] bg-[#FAF2E6]/90 px-3.5 py-2.5 flex items-start gap-2 text-[11px] leading-relaxed text-[#6E5A4B]">
        <ShieldCheck className="w-4 h-4 text-[#2C5E4F] shrink-0 mt-0.5" />
        <span>
          {aiConfigured
            ? '隐私保护：当前已连入你自配的 AI 润色接口（发送前会自动脱敏手机号/卡号/证件号），你的照片与完整记录不会被本应用存储或转存至第三方服务器。'
            : '隐私保护：支持 100% 本地浏览器解析与生成，你的聊天记录与照片不会被存储或上传至第三方服务器。'}
        </span>
      </footer>

      {passcodeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#4A3728]/45 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setPasscodeOpen(false)}
        >
          <div
            className="w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl border border-[#E5D8C8] bg-[#FFFDF9] p-5 shadow-2xl animate-page-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#E06D53]" />
                <h3 className="font-serif-editorial text-lg font-semibold text-[#4A3728]">
                  凭收礼链接或时光口令拆礼
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPasscodeOpen(false)}
                className="p-1.5 rounded-full text-[#8C7362] hover:bg-[#F5ECE0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#8C7362] mb-3 leading-relaxed">
              粘贴对方发来的完整 <code className="text-[#B84A32]">#gift=...</code> 链接，或包含 <code className="text-[#B84A32]">#SG2:...#</code> 的时光口令文本，即可直接进入火漆拆封体验。
            </p>
            <form onSubmit={handleUnlockByPasscode} className="space-y-3">
              <textarea
                rows={4}
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setPasscodeError('');
                }}
                placeholder="在此粘贴收礼链接或【时光口令】整段文字…"
                className="w-full rounded-2xl border border-[#E5D8C8] bg-[#FDF8F2] p-3 text-xs text-[#4A3728] focus:outline-none focus:border-[#E06D53]"
              />
              {passcodeError && (
                <p className="text-xs text-[#B84A32]">{passcodeError}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#E06D53] py-3 text-sm font-semibold text-[#FFFDF9] hover:bg-[#C9583E] transition-colors"
              >
                立即拆封这份心意
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};