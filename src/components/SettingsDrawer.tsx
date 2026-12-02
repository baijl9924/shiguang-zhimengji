import React, { useEffect, useState } from 'react';
import { X, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import { clearAiConfig, hasAiConfig, loadAiConfig, saveAiConfig } from '../engine/aiEnhancer';
import { AiConfig } from '../types/gift';

interface Props {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const SettingsDrawer: React.FC<Props> = ({ open, onClose, onNotify }) => {
  const [config, setConfig] = useState<AiConfig>(() => loadAiConfig());

  useEffect(() => {
    if (open) {
      setConfig(loadAiConfig());
    }
  }, [open]);

  if (!open) return null;

  const isConfigured = hasAiConfig(config);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAiConfig(config);
    onNotify(
      config.baseUrl.trim() && config.apiKey.trim()
        ? '已保存可选 AI 润色配置'
        : '已切换为 100% 本地真文本解析引擎'
    );
    onClose();
  };

  const handleReset = () => {
    clearAiConfig();
    const fresh = loadAiConfig();
    setConfig({ baseUrl: '', apiKey: '', model: fresh.model || 'gpt-4o-mini' });
    onNotify('已清除自定义 Key，当前使用本地零 Key 引擎');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#4A3728]/40 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-[#FFFDF9] border border-[#E5D8C8] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl animate-page-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E06D53]" />
            <h3 className="font-serif-editorial text-lg font-semibold text-[#4A3728]">
              双引擎配置（完全可选）
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8C7362] hover:bg-[#F5ECE0] transition-colors"
            aria-label="关闭设置"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-[#FDF8F2] border border-[#E5D8C8] p-3 text-xs leading-relaxed text-[#8C7362]">
          <div className="flex items-center gap-1.5 font-medium text-[#2C5E4F] mb-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {isConfigured
                ? '已配置 AI 润色增强（失败时自动回退本地引擎）'
                : '当前状态：零 Key · 100% 本地真文本解析引擎'}
            </span>
          </div>
          <p>
            不填任何 Key 也能完整解析你粘贴的聊天记录、统计深夜占比与高频暗号并生成 5 页互动礼盒；若填写 OpenAI 兼容接口，可额外润色杂志标题与旁白。
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#4A3728] mb-1">
              Base URL（OpenAI 兼容地址）
            </label>
            <input
              type="url"
              value={config.baseUrl}
              onChange={(e) => setConfig((prev) => ({ ...prev, baseUrl: e.target.value }))}
              placeholder="例如 https://api.openai.com/v1"
              className="w-full rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-xs text-[#4A3728] placeholder:text-[#B6A596] focus:outline-none focus:border-[#E06D53]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A3728] mb-1">
              API Key（仅存放在你的浏览器本地）
            </label>
            <input
              type="password"
              value={config.apiKey}
              onChange={(e) => setConfig((prev) => ({ ...prev, apiKey: e.target.value }))}
              placeholder="sk-..."
              className="w-full rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-xs text-[#4A3728] placeholder:text-[#B6A596] focus:outline-none focus:border-[#E06D53]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A3728] mb-1">
              Model 名称
            </label>
            <input
              type="text"
              value={config.model}
              onChange={(e) => setConfig((prev) => ({ ...prev, model: e.target.value }))}
              placeholder="gpt-4o-mini / deepseek-chat"
              className="w-full rounded-xl border border-[#E5D8C8] bg-[#FDF8F2] px-3 py-2 text-xs text-[#4A3728] placeholder:text-[#B6A596] focus:outline-none focus:border-[#E06D53]"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-1 rounded-xl border border-[#E5D8C8] px-3 py-2.5 text-xs font-medium text-[#8C7362] hover:bg-[#F5ECE0] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              清空恢复默认
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#4A3728] py-2.5 text-xs font-medium text-[#FFFDF9] hover:bg-[#3A2B1F] transition-colors"
            >
              保存配置
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
