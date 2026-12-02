import { buildPolaroidSvgString } from '../components/PolaroidIllustration';
import { GiftData } from '../types/gift';

function fitWithEllipsis(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number
): string {
  let s = line;
  while (s.length > 0 && ctx.measureText(`${s}…`).width > maxWidth) {
    s = s.slice(0, -1);
  }
  return `${s}…`;
}

function wrapTextCJK(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 6,
  addEllipsis = false
): string[] {
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\n') {
      if (lines.length + 1 >= maxLines) {
        lines.push(addEllipsis && i < text.length - 1 ? fitWithEllipsis(ctx, current, maxWidth) : current);
        current = '';
        break;
      }
      lines.push(current);
      current = '';
      continue;
    }

    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      if (lines.length + 1 >= maxLines) {
        lines.push(addEllipsis ? fitWithEllipsis(ctx, current, maxWidth) : current);
        current = '';
        break;
      }
      lines.push(current);
      current = ch;
    } else {
      current = test;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load error'));
    img.src = src;
  });
}

function drawAirmailStripe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const colors = [accent, '#FFFDF9', '#2C5E4F', '#FFFDF9'];
  for (let i = -h; i < w + h; i += 22) {
    const idx = Math.abs(Math.floor(i / 22)) % colors.length;
    ctx.fillStyle = colors[idx];
    ctx.beginPath();
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i + 16, y);
    ctx.lineTo(x + i + 16 - h, y + h);
    ctx.lineTo(x + i - h, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export interface PostcardExportOptions {
  momentIndex?: number;
  quizCompleted: boolean;
  quizScore: number;
  quizRank: string;
}

async function renderPostcardInternal(
  gift: GiftData,
  options: PostcardExportOptions,
  useFallbackArtOnly: boolean
): Promise<string> {
  const { momentIndex = 0, quizCompleted, quizScore, quizRank } = options;
  const W = 1080;
  const serifFont = '"Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
  const sansFont = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
  const yearLabel = gift.createdAt?.slice(0, 4) || String(new Date().getFullYear());
  const accent = gift.themePalette?.accent || '#E06D53';
  const accentDeep = gift.themePalette?.accentDeep || '#B84A32';

  // Measure dynamic vertical layout first so 1-line vs 2-line title never leaves a vertical void
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;
  mctx.font = `bold 46px ${serifFont}`;
  const titleLines = wrapTextCJK(mctx, gift.magazineTitle, W - 192, 2, true);

  const badgeY = titleLines.length > 1 ? 414 : 364;
  const statsY = badgeY + 62;
  const cardY = statsY + 136;
  const cardW = W - 192;
  const cardH = 428;
  const closeY = cardY + cardH + 46;

  mctx.font = `500 23px ${serifFont}`;
  const closeLines = wrapTextCJK(mctx, gift.closingMessage, 560, 3, true);
  const closeBottom = closeY + 46 + closeLines.length * 36;
  const stampBottom = closeY + 194;

  const sparkY = Math.max(closeBottom + 44, stampBottom + 20);
  const hasBottomMetrics = gift.timeline.length >= 2 || Boolean(gift.themePalette);
  const afterSparkY = hasBottomMetrics ? sparkY + 66 : Math.max(closeBottom, stampBottom) + 28;
  const stubY = gift.coupon ? afterSparkY + 12 : afterSparkY;
  const footerLineY = gift.coupon ? stubY + 72 : stubY + 10;
  const H = footerLineY + 110;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // 1. Warm ivory paper background + cotton grain
  ctx.fillStyle = '#FDF8F2';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(74, 55, 40, 0.03)';
  for (let i = 0; i < 650; i++) {
    ctx.fillRect((i * 197) % W, (i * 313) % H, 2, 2);
  }

  // 2. Editorial double border + airmail stripes
  ctx.strokeStyle = '#DFD1C0';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  ctx.strokeStyle = '#4A3728';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  drawAirmailStripe(ctx, 58, 58, W - 116, 7, accent);
  drawAirmailStripe(ctx, 58, H - 65, W - 116, 7, accent);

  // 3. Top Masthead
  ctx.fillStyle = '#8C7362';
  ctx.font = `600 21px ${sansFont}`;
  ctx.fillText('TIME WEAVER PRESS · 时光织梦机纪念明信片', 96, 118);

  ctx.fillStyle = accentDeep;
  ctx.font = `600 21px ${sansFont}`;
  ctx.fillText(`${gift.id}  |  ${gift.createdAt}`, 96, 152);

  // 4. Perforated Postage Stamp + Circular Postmark
  ctx.save();
  ctx.translate(888, 134);
  const sw = 104;
  const sh = 122;
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
  ctx.fillStyle = '#FDF8F2';
  for (let px = -sw / 2 + 10; px < sw / 2; px += 14) {
    ctx.beginPath();
    ctx.arc(px, -sh / 2, 3.5, 0, Math.PI * 2);
    ctx.arc(px, sh / 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let py = -sh / 2 + 10; py < sh / 2; py += 14) {
    ctx.beginPath();
    ctx.arc(-sw / 2, py, 3.5, 0, Math.PI * 2);
    ctx.arc(sw / 2, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = accent;
  ctx.fillRect(-38, -42, 76, 68);
  ctx.fillStyle = '#FFFDF9';
  ctx.font = `bold 23px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.fillText('时光', 0, -10);
  ctx.fillText('邮票', 0, 18);
  ctx.fillStyle = '#8C7362';
  ctx.font = `600 13px ${sansFont}`;
  ctx.fillText(`${yearLabel} POST`, 0, 48);

  ctx.strokeStyle = 'rgba(74, 55, 40, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-72, 6, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `600 10px ${sansFont}`;
  ctx.fillStyle = 'rgba(74, 55, 40, 0.45)';
  ctx.fillText('TIME WEAVER', -72, 3);
  ctx.fillText(yearLabel, -72, 17);
  ctx.restore();

  ctx.strokeStyle = '#E5D8C8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, 214);
  ctx.lineTo(W - 96, 214);
  ctx.stroke();

  // 5. Recipient & Dynamic Title
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = `600 25px ${sansFont}`;
  const headerPair = `致 ${gift.receiverName}  ·  来自 ${gift.senderName} 的专属时光礼`;
  const pairLines = wrapTextCJK(ctx, headerPair, W - 300, 1, true);
  ctx.fillText(pairLines[0] || headerPair, 96, 264);

  ctx.fillStyle = '#4A3728';
  ctx.font = `bold 46px ${serifFont}`;
  titleLines.forEach((line, i) => {
    ctx.fillText(line, 96, 326 + i * 58);
  });

  // Badges
  let badgeX = 96;
  ctx.font = `500 20px ${sansFont}`;
  for (const rawBadge of gift.badges.slice(0, 3)) {
    const badge = rawBadge.length > 10 ? `${rawBadge.slice(0, 10)}…` : rawBadge;
    const bw = ctx.measureText(badge).width + 36;
    if (badgeX + bw > W - 96) break;
    ctx.fillStyle = '#F6ECE0';
    drawRoundedRect(ctx, badgeX, badgeY, bw, 40, 20);
    ctx.fill();
    ctx.strokeStyle = '#E5D8C8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#4A3728';
    ctx.fillText(badge, badgeX + 18, badgeY + 27);
    badgeX += bw + 12;
  }

  // 6. 3 Stat Capsules
  const pillW = 280;
  const statItems = [
    { label: '对话总字数', value: `${gift.stats.totalChars} 字` },
    { label: '深夜谈心占比', value: `${gift.stats.lateNightRatio}%` },
    { label: '高频专属暗号', value: gift.stats.topKeyword },
  ];

  statItems.forEach((item, idx) => {
    const px = 96 + idx * (pillW + 24);
    ctx.fillStyle = '#FFFDF9';
    drawRoundedRect(ctx, px, statsY, pillW, 106, 16);
    ctx.fill();
    ctx.strokeStyle = '#E5D8C8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#8C7362';
    ctx.font = `500 19px ${sansFont}`;
    ctx.fillText(item.label, px + 22, statsY + 38);

    ctx.fillStyle = idx === 2 ? accent : '#4A3728';
    let fontSize = 31;
    ctx.font = `bold ${fontSize}px ${serifFont}`;
    while (ctx.measureText(item.value).width > pillW - 44 && fontSize > 22) {
      fontSize -= 2;
      ctx.font = `bold ${fontSize}px ${serifFont}`;
    }
    ctx.fillText(item.value, px + 22, statsY + 82);
  });

  // 7. Featured Tilted Polaroid Card
  ctx.save();
  ctx.shadowColor = 'rgba(74, 55, 40, 0.12)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFDF9';
  drawRoundedRect(ctx, 96, cardY, cardW, cardH, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#E5D8C8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const chosenMoment = gift.moments[momentIndex] || gift.moments[0];
  const frameX = 128;
  const frameY = cardY + 32;
  const frameW = 304;
  const frameH = 266;

  ctx.save();
  ctx.translate(frameX + frameW / 2, frameY + frameH / 2);
  ctx.rotate(-0.025);
  ctx.shadowColor = 'rgba(74, 55, 40, 0.16)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-frameW / 2 - 10, -frameH / 2 - 10, frameW + 20, frameH + 34);
  ctx.restore();

  ctx.save();
  ctx.translate(frameX + frameW / 2, frameY + frameH / 2);
  ctx.rotate(-0.025);
  const ix = -frameW / 2;
  const iy = -frameH / 2;

  try {
    if (!useFallbackArtOnly && chosenMoment?.photoDataUrl) {
      const img = await loadImage(chosenMoment.photoDataUrl);
      drawRoundedRect(ctx, ix, iy, frameW, frameH - 16, 6);
      ctx.clip();
      const ratio = Math.max(frameW / img.width, (frameH - 16) / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, ix + (frameW - dw) / 2, iy + (frameH - 16 - dh) / 2, dw, dh);
    } else if (!useFallbackArtOnly) {
      const svgXml = buildPolaroidSvgString(
        chosenMoment?.illustrationId || 'lover-midnight',
        chosenMoment?.captionTag
      );
      const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgXml)}`;
      const svgImg = await loadImage(svgUrl);
      drawRoundedRect(ctx, ix, iy, frameW, frameH - 16, 6);
      ctx.clip();
      ctx.drawImage(svgImg, ix, iy, frameW, frameH - 16);
    } else {
      drawCanvasFilmFallback(ctx, ix, iy, frameW, frameH - 16, yearLabel, accent);
    }
  } catch {
    drawCanvasFilmFallback(ctx, ix, iy, frameW, frameH - 16, yearLabel, accent);
  }

  ctx.fillStyle = '#F8C471';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`'${yearLabel.slice(2)} FILM`, ix + 12, iy + frameH - 28);
  ctx.restore();

  // Washi tape
  ctx.save();
  ctx.translate(frameX + frameW / 2, frameY - 6);
  ctx.rotate(0.03);
  ctx.fillStyle = 'rgba(232, 213, 183, 0.85)';
  ctx.fillRect(-46, -10, 92, 20);
  ctx.restore();

  const qX = 468;
  const qMaxW = cardW - 400;
  ctx.fillStyle = '#8C7362';
  ctx.font = `600 19px ${sansFont}`;
  ctx.fillText(chosenMoment?.dateLabel || '珍藏瞬间', qX, frameY + 20);

  ctx.fillStyle = '#4A3728';
  ctx.font = `bold 26px ${serifFont}`;
  const mTitleLines = wrapTextCJK(ctx, chosenMoment?.title || '时光定格', qMaxW, 2, true);
  mTitleLines.forEach((line, i) => {
    ctx.fillText(line, qX, frameY + 58 + i * 33);
  });

  const quoteStartY = frameY + (mTitleLines.length > 1 ? 130 : 104);
  ctx.fillStyle = '#4A3728';
  ctx.font = `500 22px ${sansFont}`;
  const quoteLines = wrapTextCJK(
    ctx,
    `“${chosenMoment?.quote || gift.closingMessage}”`,
    qMaxW,
    4,
    true
  );
  quoteLines.forEach((line, i) => {
    ctx.fillText(line, qX, quoteStartY + i * 34);
  });

  ctx.fillStyle = '#8C7362';
  ctx.font = `500 20px ${sansFont}`;
  const commLines = wrapTextCJK(ctx, chosenMoment?.commentary || '', cardW - 64, 2, true);
  commLines.forEach((line, i) => {
    ctx.fillText(line, 128, cardY + 354 + i * 32);
  });

  // 8. Closing Message
  ctx.fillStyle = '#2C5E4F';
  ctx.font = `600 21px ${sansFont}`;
  ctx.fillText('✦ 纪念寄语 · CERTIFICATE OF MEMORY', 96, closeY);

  ctx.fillStyle = '#4A3728';
  ctx.font = `500 23px ${serifFont}`;
  closeLines.forEach((line, i) => {
    ctx.fillText(line, 96, closeY + 46 + i * 36);
  });

  // Mini Emotion Sparkline
  if (gift.timeline.length >= 2) {
    const sx = 96;
    const sw = 280;
    const sh = 42;
    ctx.fillStyle = '#8C7362';
    ctx.font = `500 16px ${sansFont}`;
    ctx.fillText('情绪温度轨迹', sx, sparkY - 14);

    const pts = gift.timeline.slice(0, 4).map((t, i, arr) => ({
      x: sx + (i * sw) / Math.max(1, arr.length - 1),
      y: sparkY + sh - ((Math.max(45, Math.min(100, t.temperature)) - 45) / 55) * sh,
    }));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else {
        const prev = pts[i - 1];
        const mid = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(mid, prev.y, mid, p.y, p.x, p.y);
      }
    });
    ctx.stroke();
    pts.forEach((p) => {
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Pantone color swatches
  if (gift.themePalette) {
    const px = 420;
    ctx.fillStyle = '#8C7362';
    ctx.font = `500 16px ${sansFont}`;
    ctx.fillText(`PALETTE · ${gift.themePalette.moodLabel}`, px, sparkY - 14);
    gift.themePalette.swatches.forEach((hex, idx) => {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(px + 14 + idx * 36, sparkY + 18, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#DFD1C0';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  // Rotated compatibility stamp
  ctx.save();
  ctx.translate(862, closeY + 102);
  ctx.rotate(-0.14);
  ctx.strokeStyle = '#2C5E4F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  if (quizCompleted) {
    ctx.fillStyle = '#2C5E4F';
    ctx.font = `600 17px ${sansFont}`;
    ctx.fillText('默契大考验认证', 0, -32);
    ctx.fillStyle = accent;
    ctx.font = `bold 42px ${serifFont}`;
    ctx.fillText(`${quizScore}%`, 0, 18);
    ctx.fillStyle = '#2C5E4F';
    ctx.font = `600 19px ${sansFont}`;
    ctx.fillText(quizRank, 0, 50);
  } else {
    ctx.fillStyle = '#2C5E4F';
    ctx.font = `600 17px ${sansFont}`;
    ctx.fillText('TIME WEAVER', 0, -30);
    ctx.fillStyle = accent;
    ctx.font = `bold 30px ${serifFont}`;
    ctx.fillText('时光珍藏', 0, 14);
    ctx.fillStyle = '#2C5E4F';
    ctx.font = `600 17px ${sansFont}`;
    ctx.fillText(`${yearLabel} 封存`, 0, 48);
  }
  ctx.restore();

  // Coupon micro-stub
  if (gift.coupon) {
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#D7C5B0';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 96, stubY, W - 192, 46, 10);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = accentDeep;
    ctx.font = `600 19px ${sansFont}`;
    const stubText = `✦ 附赠心意券：${gift.coupon.title}（${gift.coupon.validNote}）`;
    const stubLines = wrapTextCJK(ctx, stubText, W - 230, 1, true);
    ctx.fillText(stubLines[0] || stubText, 114, stubY + 30);
  }

  // 9. Footer
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#E5D8C8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, footerLineY);
  ctx.lineTo(W - 96, footerLineY);
  ctx.stroke();

  ctx.fillStyle = '#8C7362';
  ctx.font = `500 19px ${sansFont}`;
  ctx.fillText('时光织梦机 · 把聊天记录与照片变成能拆开的互动纪念礼', 96, footerLineY + 34);

  return canvas.toDataURL('image/png');
}

export async function renderPostcardDataUrl(
  gift: GiftData,
  options: PostcardExportOptions
): Promise<string> {
  try {
    return await renderPostcardInternal(gift, options, false);
  } catch {
    // Build a completely fresh untainted canvas if legacy WKWebView tainted SVG drawImage
    return renderPostcardInternal(gift, options, true);
  }
}

export function triggerDownloadPng(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function drawCanvasFilmFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  yearLabel: string,
  accent: string
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 8);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#F5DEC9');
  grad.addColorStop(0.55, accent);
  grad.addColorStop(1, '#4A3728');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.arc(x + w * 0.68, y + h * 0.34, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 253, 249, 0.85)';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`FILM · ${yearLabel}`, x + 16, y + h - 18);
  ctx.restore();
}