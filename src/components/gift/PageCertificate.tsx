import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Download,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Lock,
  MailOpen,
  RotateCcw,
  Stamp,
  Ticket,
  X,
} from 'lucide-react';
import { GiftData } from '../../types/gift';
import { renderPostcardDataUrl, triggerDownloadPng } from '../../utils/postcardCanvas';
import {
  buildShareInviteCopy,
  buildShareUrlFromHash,
  buildTimePasscode,
  copyTextToClipboard,
  encodeGiftToHashAsync,
} from '../../utils/shareHash';
import { playStampThud } from '../../utils/soundFoley';

export interface CertificateUiState {
  activeTab: 'share' | 'postcard';
  enableLock: boolean;
  customLockAnswer: string;
  couponClaimed: boolean;
  shareUrl: string;
  sharePasscode: string;
}

interface Props {
  gift: GiftData;
  certState: CertificateUiState;
  onChangeCertState: (updater: (prev: CertificateUiState) => CertificateUiState) => void;
  onUpdateGift: (next: GiftData) => void;
  onPreviewAsRecipient: (sharedGift: GiftData) => void;
  quizCompleted: boolean;
  quizScore: number;
  quizRank: string;
  isRecipientMode: boolean;
  onPrev: () => void;
  onGoToQuiz: () => void;
  onReplayEnvelope: () => void;
  onBackToStudio: () => void;
  onNotify: (msg: string) => void;
}

export const PageCertificate: React.FC<Props> = ({
  gift,
  certState,
  onChangeCertState,
  onUpdateGift,
  onPreviewAsRecipient,
  quizCompleted,
  quizScore,
  quizRank,
  isRecipientMode,
  onPrev,
  onGoToQuiz,
  onReplayEnvelope,
  onBackToStudio,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [switchingMoment, setSwitchingMoment] = useState(false);
  const [previewPng, setPreviewPng] = useState<string>('');
  const [featuredMomentIdx, setFeaturedMomentIdx] = useState(0);

  const hasUploadedPhotos = gift.moments.some((m) => Boolean(m.photoDataUrl));
  const accent = gift.themePalette?.accent || '#E06D53';
  const accentDeep = gift.themePalette?.accentDeep || '#B84A32';
  const tint = gift.themePalette?.tint || '#FDF2EE';

  const handleCreateShareLink = async () => {
    const cleanAns = certState.customLockAnswer.trim();
    if (certState.enableLock && !cleanAns) {
      onNotify('请先输入拆封暗号，或取消勾选「拆封暗号锁」');
      return;
    }

    const giftToShare: GiftData =
      certState.enableLock && cleanAns
        ? {
            ...gift,
            lockAnswer: cleanAns,
            lockHint: `共 ${cleanAns.length} 个字，属于你们的专属暗号`,
          }
        : { ...gift, lockAnswer: undefined, lockHint: undefined };

    // Sync lockAnswer/lockHint to active gift so local replay tests the exact same lock
    onUpdateGift(giftToShare);

    const { hash, version } = await encodeGiftToHashAsync(giftToShare);
    const url = buildShareUrlFromHash(hash);
    const inviteCopy = buildShareInviteCopy(giftToShare, url);
    const passcode = buildTimePasscode(hash);

    onChangeCertState((prev) => ({
      ...prev,
      shareUrl: url,
      sharePasscode: passcode,
    }));

    const ok = await copyTextToClipboard(inviteCopy);
    if (ok) {
      setCopied(true);
      onNotify(
        `已复制温暖邀约 + ${version === 'v2' ? '压缩短链' : '收礼链接'}！发给 TA 即可拆封`
      );
      window.setTimeout(() => setCopied(false), 2600);
    } else {
      onNotify('收礼链接已生成，可复制下方链接或时光口令');
    }
  };

  const handleCopyPasscode = async () => {
    if (!certState.sharePasscode) return;
    const ok = await copyTextToClipboard(certState.sharePasscode);
    onNotify(ok ? '已复制【时光口令】，可在任意聊天窗口发送' : '请手动全选下方口令复制');
  };

  const handleOpenPostcardModal = async (momentIdx = featuredMomentIdx) => {
    if (exporting) return;
    setExporting(true);
    try {
      const dataUrl = await renderPostcardDataUrl(gift, {
        momentIndex: momentIdx,
        quizCompleted,
        quizScore,
        quizRank,
      });
      setPreviewPng(dataUrl);
    } catch {
      onNotify('明信片绘制遇到一点小问题，请重试');
    } finally {
      setExporting(false);
    }
  };

  const handleSwitchModalMoment = async (i: number) => {
    if (switchingMoment) return;
    setSwitchingMoment(true);
    setFeaturedMomentIdx(i);
    try {
      const nextUrl = await renderPostcardDataUrl(gift, {
        momentIndex: i,
        quizCompleted,
        quizScore,
        quizRank,
      });
      setPreviewPng(nextUrl);
    } catch {
      onNotify('切换封面图失败，请重试');
    } finally {
      setSwitchingMoment(false);
    }
  };

  return (
    <div className="px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-2">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#8C7362]">
            CHAPTER 05 · CERTIFICATE
          </span>
          <h2 className="font-serif-editorial text-xl font-bold text-[#4A3728]">
            封底纪念证书 & 送礼闭环
          </h2>
        </div>
        <Award className="w-5 h-5 text-[#C9924A]" />
      </div>

      {/* Vintage Certificate Card */}
      <div className="relative overflow-hidden rounded-[24px] border-2 border-[#DFCFC0] bg-[#FFFDF9] p-5 shadow-[0_14px_38px_-14px_rgba(74,55,40,0.2)]">
        <div className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-[#E5D8C8]" />

        <div className="relative z-10">
          <div className="flex items-center justify-between text-[10px] tracking-[0.18em] text-[#8C7362] uppercase">
            <span>MEMORY CERTIFICATE</span>
            <span className="font-semibold" style={{ color: accentDeep }}>
              {gift.id}
            </span>
          </div>

          <h3 className="mt-3 font-serif-editorial text-xl font-bold text-[#4A3728]">
            致 {gift.receiverName}：
          </h3>

          <p className="mt-2.5 text-[13px] leading-7 text-[#5A4535] font-serif-editorial">
            {gift.closingMessage}
          </p>

          <div className="mt-5 flex items-end justify-between gap-3 border-t border-dashed border-[#DFCFC0] pt-4">
            <div className="space-y-1 text-xs text-[#8C7362]">
              <div>
                核心暗号：
                <span className="font-semibold" style={{ color: accent }}>
                  #{gift.stats.topKeyword}
                </span>
              </div>
              <div>
                留存字数：<span className="font-semibold text-[#4A3728]">{gift.stats.totalChars} 字</span>
              </div>
              <div className="pt-1 font-serif-editorial text-sm font-semibold text-[#4A3728]">
                FROM {gift.senderName} · {gift.createdAt}
              </div>
            </div>

            {quizCompleted ? (
              <div className="shrink-0 flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-[#2C5E4F] bg-[#EDF4F1]/80 text-center shadow-xs animate-stamp-slam">
                <span className="text-[9px] font-semibold text-[#2C5E4F]">默契认证</span>
                <span
                  className="font-serif-editorial text-lg font-bold leading-tight"
                  style={{ color: accent }}
                >
                  {quizScore}%
                </span>
                <span className="text-[10px] font-semibold text-[#2C5E4F] leading-none">
                  {quizRank}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onGoToQuiz}
                style={{
                  borderColor: accent,
                  backgroundColor: tint,
                }}
                className="shrink-0 -rotate-6 flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-dashed text-center hover:scale-105 transition-transform"
              >
                <span className="text-[9px] font-semibold" style={{ color: accentDeep }}>
                  尚未挑战
                </span>
                <span
                  className="font-serif-editorial text-xs font-bold mt-0.5"
                  style={{ color: accent }}
                >
                  去答题解锁
                </span>
                <span className="text-[9px] text-[#8C7362] mt-0.5">印章 →</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Emotional Offline Redeemable Voucher */}
      {gift.coupon && (
        <div className="mt-4 relative overflow-hidden rounded-2xl border border-[#DFC7AC] bg-gradient-to-r from-[#FFFDF9] to-[#FBF3E8] p-3.5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div
                className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase"
                style={{ color: accentDeep }}
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>附赠 · 可兑现时光心意券</span>
              </div>
              <h4 className="mt-1 font-serif-editorial text-sm font-bold text-[#4A3728]">
                {gift.coupon.title}
              </h4>
              <p className="mt-1 text-[11px] leading-relaxed text-[#6E5A4B]">
                {gift.coupon.promise}
              </p>
              <p className="mt-1 text-[10px] text-[#8C7362]">{gift.coupon.validNote}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!certState.couponClaimed) {
                  playStampThud();
                  onChangeCertState((prev) => ({ ...prev, couponClaimed: true }));
                  onNotify('已盖章签收心意券！记得凭截图找对方兑现哦～');
                }
              }}
              style={
                !certState.couponClaimed
                  ? { borderColor: accent, backgroundColor: accent }
                  : undefined
              }
              className={`shrink-0 flex flex-col items-center justify-center rounded-xl border px-3 py-2 text-[11px] font-semibold transition-all ${
                certState.couponClaimed
                  ? 'border-[#2C5E4F] bg-[#EDF4F1] text-[#2C5E4F] -rotate-6'
                  : 'text-[#FFFDF9] hover:brightness-105'
              }`}
            >
              <Stamp className="w-3.5 h-3.5 mb-0.5" />
              <span>{certState.couponClaimed ? '已签收' : '盖章签收'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Dual-Tab Action Panel */}
      <div className="mt-4 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-3.5">
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#FDF8F2] p-1 border border-[#E5D8C8] mb-3.5">
          <button
            type="button"
            onClick={() => onChangeCertState((prev) => ({ ...prev, activeTab: 'share' }))}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              certState.activeTab === 'share'
                ? 'bg-[#4A3728] text-[#FFFDF9] shadow-xs'
                : 'text-[#8C7362] hover:text-[#4A3728]'
            }`}
          >
            💌 发给 TA 拆封
          </button>
          <button
            type="button"
            onClick={() => onChangeCertState((prev) => ({ ...prev, activeTab: 'postcard' }))}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              certState.activeTab === 'postcard'
                ? 'bg-[#4A3728] text-[#FFFDF9] shadow-xs'
                : 'text-[#8C7362] hover:text-[#4A3728]'
            }`}
          >
            🖼️ 保存纪念明信片
          </button>
        </div>

        {certState.activeTab === 'share' ? (
          <div className="space-y-3">
            {!isRecipientMode && (
              <div className="rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] p-2.5">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A3728]">
                    <Lock className="w-3.5 h-3.5" style={{ color: accent }} />
                    <span>为分享链接设置「拆封暗号锁」</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={certState.enableLock}
                    onChange={(e) =>
                      onChangeCertState((prev) => ({
                        ...prev,
                        enableLock: e.target.checked,
                        shareUrl: '',
                        sharePasscode: '',
                      }))
                    }
                    style={{ accentColor: accent }}
                    className="h-4 w-4"
                  />
                </label>
                {certState.enableLock && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11px] text-[#8C7362] shrink-0">拆封暗号：</span>
                    <input
                      type="text"
                      value={certState.customLockAnswer}
                      onChange={(e) =>
                        onChangeCertState((prev) => ({
                          ...prev,
                          customLockAnswer: e.target.value,
                          shareUrl: '',
                          sharePasscode: '',
                        }))
                      }
                      maxLength={12}
                      placeholder="如：锅巴"
                      className="flex-1 rounded-lg border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-1 text-xs text-[#4A3728] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            {hasUploadedPhotos && (
              <div className="rounded-xl border border-[#C9924A]/35 bg-[#FDF7ED] px-3 py-2 text-[11px] leading-relaxed text-[#7A5932]">
                📸 为保护原图隐私与防链接截断：「分享链接」将搭配胶片插画；若需把<strong>真实合照</strong>发给 TA，请切到右侧「保存纪念明信片」。
              </div>
            )}

            <button
              type="button"
              onClick={handleCreateShareLink}
              style={{
                background: `linear-gradient(to right, ${accent}, ${accentDeep})`,
              }}
              className="w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-[#FFFDF9] shadow-md hover:brightness-105 active:scale-[0.99] transition-all"
            >
              {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
              <span>{copied ? '已复制收礼邀约链接！发给 TA 拆封' : '🔗 生成可分享收礼链接'}</span>
            </button>

            {certState.shareUrl && (
              <div className="rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] p-3 text-xs space-y-2 animate-page-in">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#2C5E4F]">
                    压缩短链就绪（{certState.shareUrl.length} 字符）
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onPreviewAsRecipient(gift)}
                      className="inline-flex items-center gap-1 font-semibold hover:underline"
                      style={{ color: accent }}
                    >
                      <Eye className="w-3 h-3" />
                      <span>当前页试拆</span>
                    </button>
                    <a
                      href={certState.shareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#6E5A4B] hover:underline"
                    >
                      <span>新标签页</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
                <input
                  type="text"
                  readOnly
                  value={certState.shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full rounded-lg border border-[#E5D8C8] bg-[#FFFDF9] px-2.5 py-1.5 text-[11px] font-mono text-[#6E5A4B] focus:outline-none"
                />
                {certState.sharePasscode && (
                  <button
                    type="button"
                    onClick={handleCopyPasscode}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#E5D8C8] bg-[#FFFDF9] py-2 text-[11px] font-medium text-[#4A3728]"
                  >
                    <KeyRound className="w-3.5 h-3.5" style={{ color: accent }} />
                    <span>复制【时光口令】（防链接在聊天框截断）</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {gift.moments.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[11px] text-[#8C7362] shrink-0">明信片主图：</span>
                {gift.moments.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFeaturedMomentIdx(i)}
                    style={
                      i === featuredMomentIdx
                        ? { backgroundColor: accent, borderColor: accent }
                        : undefined
                    }
                    className={`rounded-full px-2.5 py-1 text-[11px] shrink-0 transition-colors ${
                      i === featuredMomentIdx
                        ? 'text-[#FFFDF9] font-medium'
                        : 'bg-[#FDF8F2] border border-[#E5D8C8] text-[#8C7362]'
                    }`}
                  >
                    第 {i + 1} 张
                  </button>
                ))}
              </div>
            )}

            <p className="text-[11px] leading-relaxed text-[#8C7362]">
              将实时把你的合照（或胶片插画）、齿孔邮票、Pantone 色谱与情绪轨迹绘制成高清出版级明信片，支持移动端长按保存。
            </p>

            <button
              type="button"
              onClick={() => handleOpenPostcardModal(featuredMomentIdx)}
              disabled={exporting}
              className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#4A3728] bg-[#4A3728] py-3.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#3A2B1F] active:scale-[0.99] transition-all"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{exporting ? '正在绘制高清明信片…' : '🖼️ 生成高清纪念明信片预览'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Secondary Controls */}
      <div className="mt-5 flex items-center justify-between gap-2 text-[11px] text-[#8C7362]">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-1 hover:text-[#4A3728] py-1 whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          回看默契题
        </button>

        <button
          type="button"
          onClick={onReplayEnvelope}
          className="inline-flex items-center gap-1 hover:text-[#4A3728] py-1 whitespace-nowrap"
        >
          <MailOpen className="w-3.5 h-3.5" />
          重新火漆拆封
        </button>

        <button
          type="button"
          onClick={onBackToStudio}
          style={{ color: accent }}
          className="inline-flex items-center gap-1 font-medium hover:underline py-1 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {isRecipientMode ? '我也要制作' : '返回编辑'}
        </button>
      </div>

      {/* WebView-Proof Postcard Preview Modal */}
      {previewPng && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3728]/60 backdrop-blur-xs p-4"
          onClick={() => setPreviewPng('')}
        >
          <div
            className="w-full max-w-[380px] rounded-3xl border border-[#E5D8C8] bg-[#FFFDF9] p-4 shadow-2xl animate-page-in max-h-[90dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-serif-editorial text-sm font-bold text-[#4A3728]">
                长按图片即可保存或转发给 TA
              </span>
              <button
                type="button"
                onClick={() => setPreviewPng('')}
                className="p-1 rounded-full text-[#8C7362] hover:bg-[#F5ECE0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {gift.moments.length > 1 && (
              <div className="mb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[10px] text-[#8C7362] shrink-0">切换封面拍立得：</span>
                {gift.moments.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={switchingMoment}
                    onClick={() => handleSwitchModalMoment(i)}
                    style={
                      i === featuredMomentIdx
                        ? { backgroundColor: accent, borderColor: accent }
                        : undefined
                    }
                    className={`rounded-full px-2 py-0.5 text-[10px] shrink-0 transition-colors ${
                      i === featuredMomentIdx
                        ? 'text-[#FFFDF9]'
                        : 'bg-[#FDF8F2] border border-[#E5D8C8] text-[#8C7362]'
                    }`}
                  >
                    第{i + 1}张
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 overflow-y-auto rounded-2xl border border-[#E5D8C8] bg-[#FDF8F2] p-1.5">
              <img
                src={previewPng}
                alt="纪念明信片预览"
                className={`w-full h-auto rounded-xl block transition-opacity ${
                  switchingMoment ? 'opacity-60' : 'opacity-100'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                triggerDownloadPng(
                  previewPng,
                  `时光织梦机-${gift.receiverName}-纪念明信片.png`
                );
                onNotify('已触发 PNG 下载！如端内拦截请长按上方图片保存');
              }}
              className="mt-3 w-full flex items-center justify-center gap-1.5 rounded-2xl bg-[#4A3728] py-2.5 text-xs font-medium text-[#FFFDF9]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>下载高清 PNG 文件</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};