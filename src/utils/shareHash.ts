import { GiftData } from '../types/gift';

const HASH_V1_PREFIX = '#gift=v1.';
const HASH_V2_PREFIX = '#gift=v2.';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded =
    b64url.replace(/-/g, '+').replace(/_/g, '/') +
    '==='.slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function sanitizeGiftForShare(gift: GiftData): GiftData {
  return {
    ...gift,
    candidateQuotes: undefined,
    moments: gift.moments.map((m) => ({
      id: m.id,
      illustrationId: m.illustrationId,
      captionTag: m.captionTag,
      dateLabel: m.dateLabel,
      title: m.title,
      quote: m.quote,
      speaker: m.speaker,
      commentary: m.commentary,
    })),
  };
}

function isValidGiftData(parsed: unknown): parsed is GiftData {
  if (!parsed || typeof parsed !== 'object') return false;
  const g = parsed as GiftData;
  return Boolean(
    g.magazineTitle &&
      Array.isArray(g.moments) &&
      Array.isArray(g.timeline) &&
      Array.isArray(g.quiz)
  );
}

export function isDecompressionSupported(): boolean {
  return Boolean(
    (globalThis as unknown as { DecompressionStream?: unknown }).DecompressionStream
  );
}

async function compressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const CS = (globalThis as unknown as {
    CompressionStream?: new (format: string) => TransformStream<Uint8Array, Uint8Array>;
  }).CompressionStream;
  if (!CS) throw new Error('CompressionStream unsupported');
  const stream = new Blob([bytes]).stream().pipeThrough(new CS('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const DS = (globalThis as unknown as {
    DecompressionStream?: new (format: string) => TransformStream<Uint8Array, Uint8Array>;
  }).DecompressionStream;
  if (!DS) throw new Error('DecompressionStream unsupported');
  const stream = new Blob([bytes]).stream().pipeThrough(new DS('deflate-raw'));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

export function encodeGiftToHash(gift: GiftData): string {
  const json = JSON.stringify(sanitizeGiftForShare(gift));
  const bytes = new TextEncoder().encode(json);
  return `${HASH_V1_PREFIX}${bytesToBase64Url(bytes)}`;
}

export async function encodeGiftToHashAsync(
  gift: GiftData
): Promise<{ hash: string; version: 'v2' | 'v1' }> {
  const json = JSON.stringify(sanitizeGiftForShare(gift));
  const bytes = new TextEncoder().encode(json);

  try {
    const compressed = await compressDeflateRaw(bytes);
    if (compressed.length < bytes.length) {
      return {
        hash: `${HASH_V2_PREFIX}${bytesToBase64Url(compressed)}`,
        version: 'v2',
      };
    }
  } catch {
    // Graceful fallback to v1 in legacy WebViews
  }

  return {
    hash: `${HASH_V1_PREFIX}${bytesToBase64Url(bytes)}`,
    version: 'v1',
  };
}

export function extractShareTokenInfo(
  rawInput: string
): { version: 'v1' | 'v2'; token: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const v2Match =
    trimmed.match(/gift=v2\.([A-Za-z0-9\-_]+)/) ||
    trimmed.match(/#SG2:([A-Za-z0-9\-_]+)#?/);
  if (v2Match?.[1]) {
    return { version: 'v2', token: v2Match[1] };
  }

  const v1Match =
    trimmed.match(/gift=v1\.([A-Za-z0-9\-_]+)/) ||
    trimmed.match(/#SG1:([A-Za-z0-9\-_]+)#?/);
  if (v1Match?.[1]) {
    return { version: 'v1', token: v1Match[1] };
  }

  return null;
}

export function hasGiftHashAttempt(hash: string): boolean {
  return /gift=|#SG[12]:/.test(hash);
}

export function decodeGiftFromHash(hash: string): GiftData | null {
  try {
    const info = extractShareTokenInfo(hash);
    if (!info || info.version !== 'v1') return null;
    const bytes = base64UrlToBytes(info.token);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    return isValidGiftData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function decodeGiftFromHashAsync(
  hashOrText: string
): Promise<GiftData | null> {
  try {
    const info = extractShareTokenInfo(hashOrText);
    if (!info) return null;
    const rawBytes = base64UrlToBytes(info.token);
    const plainBytes =
      info.version === 'v2' ? await decompressDeflateRaw(rawBytes) : rawBytes;
    const json = new TextDecoder().decode(plainBytes);
    const parsed = JSON.parse(json);
    return isValidGiftData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function buildShareUrlFromHash(hash: string): string {
  const base = window.location.href.split('#')[0];
  return `${base}${hash}`;
}

export function buildShareInviteCopy(gift: GiftData, url: string): string {
  const cleanHint = (gift.lockHint || '专属默契暗号').replace(/^提示[:：]\s*/, '');
  const lockNote = gift.lockAnswer
    ? `（需要答对「${cleanHint}」才能拆封哦）`
    : '';
  return `💌「${gift.senderName}」送给「${gift.receiverName}」一份时光纪念礼${lockNote}，点击拆封珊瑚红火漆印章 👉 ${url}`;
}

export function buildTimePasscode(hash: string): string {
  const info = extractShareTokenInfo(hash);
  if (!info) return '';
  const tag = info.version === 'v2' ? 'SG2' : 'SG1';
  return `【时光口令 #${tag}:${info.token}#】打开「时光织梦机」点击右上角「凭口令拆礼」粘贴即可拆封！`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
