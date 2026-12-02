import { useEffect, useState } from 'react';
import { CreatorDraft, CreatorStudio } from './components/CreatorStudio';
import { GiftExperience } from './components/gift/GiftExperience';
import { SettingsDrawer } from './components/SettingsDrawer';
import { WeavingLoader } from './components/WeavingLoader';
import { enhanceGiftWithAI, hasAiConfig } from './engine/aiEnhancer';
import { analyzeChatLocally } from './engine/localAnalyzer';
import { GiftData, PresetStory } from './types/gift';
import { extractThemeFromPhotoDataUrls } from './utils/colorTheme';
import {
  decodeGiftFromHash,
  decodeGiftFromHashAsync,
  hasGiftHashAttempt,
  isDecompressionSupported,
} from './utils/shareHash';

const INITIAL_DRAFT: CreatorDraft = {
  relationType: 'lover',
  senderName: '',
  receiverName: '',
  customTitle: '',
  rawChatText: '',
  photos: [],
  maskPii: true,
};

export function App() {
  const [draft, setDraft] = useState<CreatorDraft>(INITIAL_DRAFT);
  const [activeGift, setActiveGift] = useState<GiftData | null>(() => {
    if (typeof window !== 'undefined') {
      return decodeGiftFromHash(window.location.hash);
    }
    return null;
  });
  const [isRecipientMode, setIsRecipientMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return Boolean(decodeGiftFromHash(window.location.hash));
    }
    return false;
  });
  // Eliminates CreatorStudio flash when opening #gift=v2. links cold
  const [isResolvingHash, setIsResolvingHash] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash;
      return hasGiftHashAttempt(h) && !decodeGiftFromHash(h);
    }
    return false;
  });
  const [isWeaving, setIsWeaving] = useState(false);
  const [weavingReceiver, setWeavingReceiver] = useState('TA');
  const [weavingEvidence, setWeavingEvidence] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(() => hasAiConfig());
  const [toast, setToast] = useState<string>('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? '' : cur));
    }, 3400);
  };

  useEffect(() => {
    const resolveHash = async (rawHash: string) => {
      if (!hasGiftHashAttempt(rawHash)) {
        setIsResolvingHash(false);
        return;
      }
      const decoded = await decodeGiftFromHashAsync(rawHash);
      setIsResolvingHash(false);
      if (decoded) {
        setActiveGift(decoded);
        setIsRecipientMode(true);
      } else {
        const msg =
          rawHash.includes('v2.') && !isDecompressionSupported()
            ? '当前浏览器内核版本较旧，无法解压 v2 短链，建议复制链接至系统浏览器打开'
            : '收礼链接似乎在转发中被截断或损坏了，可向好友索取【时光口令】拆封';
        showToast(msg);
      }
    };

    resolveHash(window.location.hash);

    const onHashChange = () => {
      if (hasGiftHashAttempt(window.location.hash)) {
        setIsResolvingHash(true);
      }
      resolveHash(window.location.hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenPreset = (preset: PresetStory) => {
    setIsRecipientMode(false);
    setActiveGift(preset.gift);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGiftDirect = (gift: GiftData) => {
    setIsRecipientMode(true);
    setActiveGift(gift);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateCustom = async (payload: CreatorDraft) => {
    setWeavingReceiver(payload.receiverName);
    setIsWeaving(true);

    const { palette, photoTraits } = await extractThemeFromPhotoDataUrls(
      payload.photos,
      payload.relationType
    );

    const localGift = analyzeChatLocally({
      rawChatText: payload.rawChatText,
      relationType: payload.relationType,
      senderName: payload.senderName,
      receiverName: payload.receiverName,
      customTitle: payload.customTitle,
      photos: payload.photos,
      photoTraits,
      themePalette: palette,
      maskPii: payload.maskPii,
    });

    const photoNote =
      payload.photos.length > 0
        ? `识别合照「${palette.moodLabel}」色调并匹配 ${payload.photos.length} 张瞬间`
        : `匹配胶片插画与「${palette.moodLabel}」出版色谱`;
    setWeavingEvidence(
      `已解析 ${localGift.stats.totalMessages} 段对话 · 深夜 ${localGift.stats.lateNightRatio}% · ${photoNote}`
    );

    const minDelay = new Promise((resolve) => window.setTimeout(resolve, 1800));
    const [aiResult] = await Promise.all([
      enhanceGiftWithAI(localGift, payload.rawChatText),
      minDelay,
    ]);

    setIsWeaving(false);
    setIsRecipientMode(false);
    setActiveGift(aiResult.gift);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (aiResult.usedAI) {
      showToast('AI 润色与本地真文本分析已完成，请轻触火漆拆封！');
    } else if (aiResult.fallbackReason) {
      showToast(aiResult.fallbackReason);
    }
  };

  const handlePreviewAsRecipient = (sharedGift: GiftData) => {
    const recipientCopy: GiftData = {
      ...sharedGift,
      moments: sharedGift.moments.map((m) => ({
        ...m,
        photoDataUrl: undefined,
        visualMatchLabel: undefined,
      })),
    };
    setIsRecipientMode(true);
    setActiveGift(recipientCopy);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('已切换为好友收礼视角，请轻触火漆拆封！');
  };

  const handleBackToStudio = () => {
    if (window.location.hash.includes('gift=')) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
    setActiveGift(null);
    setIsRecipientMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#ECE3D6] flex justify-center">
      <div className="relative min-h-[100dvh] w-full max-w-[430px] paper-grain shadow-[0_0_60px_-15px_rgba(74,55,40,0.22)] sm:border-x sm:border-[#DFD2C2] overflow-x-hidden">
        {isResolvingHash ? (
          <div className="min-h-[100dvh] flex flex-col items-center justify-center px-6 text-center animate-page-in">
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-[#E06D53] to-[#B84A32] animate-seal-pulse shadow-lg mb-4" />
            <p className="font-serif-editorial text-base font-semibold text-[#4A3728]">
              正在为你拆封远方寄来的时光信封…
            </p>
          </div>
        ) : activeGift ? (
          <GiftExperience
            key={`${activeGift.id}-${activeGift.receiverName}-${isRecipientMode ? 'r' : 'c'}`}
            gift={activeGift}
            isRecipientMode={isRecipientMode}
            onUpdateGift={setActiveGift}
            onPreviewAsRecipient={handlePreviewAsRecipient}
            onBackToStudio={handleBackToStudio}
            onNotify={showToast}
          />
        ) : (
          <CreatorStudio
            draft={draft}
            onChangeDraft={setDraft}
            onOpenPreset={handleOpenPreset}
            onGenerateCustom={handleGenerateCustom}
            onOpenGiftDirect={handleOpenGiftDirect}
            onOpenSettings={() => setSettingsOpen(true)}
            onNotify={showToast}
            aiConfigured={aiConfigured}
          />
        )}

        {isWeaving && (
          <WeavingLoader
            receiverName={weavingReceiver}
            evidenceSummary={weavingEvidence}
          />
        )}

        <SettingsDrawer
          open={settingsOpen}
          onClose={() => {
            setSettingsOpen(false);
            setAiConfigured(hasAiConfig());
          }}
          onNotify={showToast}
        />

        {toast && (
          <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 w-[90%] max-w-[380px] rounded-2xl bg-[#4A3728] px-4 py-2.5 text-center text-xs font-medium text-[#FFFDF9] shadow-xl animate-page-in">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
