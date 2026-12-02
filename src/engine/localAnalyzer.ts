import {
  CandidateQuote,
  GiftCoupon,
  GiftData,
  GiftThemePalette,
  IllustrationId,
  InteractionInsight,
  KeywordTag,
  ParsedMessage,
  PhotoTrait,
  PolaroidMoment,
  QuizQuestion,
  RelationType,
  TimelineNode,
  ToneStyle,
} from '../types/gift';
import { getDefaultPaletteForRelation } from '../utils/colorTheme';

const STOPWORDS = new Set<string>([
  '这个', '那个', '什么', '怎么', '为什么', '没有', '不是', '就是', '可以', '真的',
  '觉得', '今天', '明天', '昨天', '后天', '现在', '已经', '还是', '或者', '但是',
  '因为', '所以', '如果', '虽然', '然后', '接着', '我们', '你们', '他们', '她们',
  '自己', '大家', '东西', '地方', '时候', '时间', '一点', '一下', '一些', '一样',
  '一直', '一起', '一边', '一定', '一般', '这么', '那么', '怎样', '这里', '那里',
  '哈哈', '哈哈哈', '哈哈哈哈', '呵呵', '嘻嘻', '好的', '好吧', '好呀', '好哒',
  '嗯嗯', '嗯呐', '哦哦', '啊啊', '呜呜', '知道', '不知道', '不要', '不用', '不能',
  '不会', '不想', '应该', '可能', '大概', '好像', '感觉', '其实', '不过', '而且',
  '并且', '以及', '还有', '也是', '都是', '只是', '只有', '只要', '才能',
  '起来', '出来', '进来', '回来', '回去', '过来', '过去', '下去', '上来', '看看',
  '说说', '想想', '问问', '听听', '有点', '有些', '很多', '非常', '特别', '比较',
  '太好', '太棒', '真的吗', '行吧', '没事', '没啥', '算了', '那样', '这样', '如何',
  '图片', '表情', '语音', '视频', '通话', '撤回', '了一条', '消息', '微信', '转账',
  '晚上', '早上', '中午', '下午', '刚才', '刚刚', '马上', '立刻', '突然', '终于',
  '一个', '两个', '三个', '几个', '多少', '全部', '所有', '每天', '天天', '每次',
  '今年', '去年', '明年', '这周', '下周', '本月', '上个月', '下个月', '星期', '周末',
  '是不是', '有没有', '能不能', '要不要', '好不好', '行不行', '对不对', '对吧',
  '的话', '来说', '而言', '于是', '结果', '后来', '之前', '之后', '以后', '以前',
  '别人', '人家', '它们', '咱们', '咱俩', '俩人', '一个人', '有点累', '怎么了',
  '收到', '好的吧', '好滴', '分钟', '小时', '居然',
]);

const ENGLISH_STOPWORDS = new Set<string>([
  'the', 'and', 'you', 'for', 'that', 'this', 'with', 'have', 'not', 'are', 'was',
  'but', 'from', 'they', 'your', 'just', 'like', 'what', 'when', 'will', 'can',
  'all', 'one', 'out', 'about', 'very', 'good', 'yes', 'yeah', 'hey', 'lol',
  'haha', 'hahaha', 'okay', 'she', 'him', 'her', 'his', 'our', 'their', 'too',
  'got', 'get', 'now', 'how', 'why', 'did', 'does', 'had', 'has', 'been', 'were',
  'more', 'some', 'time', 'know', 'want', 'think', 'really', 'then', 'than',
]);

const PROSE_COLON_PREFIXES = new Set<string>([
  '注意', '提示', '例如', '比如', '备注', '说明', '刚刚', '刚才', '因为', '所以',
  '结果', '总结', '重点', '提醒', '补充', '原因', '方案', '计划', '清单',
]);

const SYSTEM_NOISE_RE =
  /^(\[(图片|表情|动画表情|语音|视频|文件|位置|名片|链接|通话|系统消息|撤回了一条消息)\]|撤回了一条消息|对方已成功接收|你已添加了.+现在可以开始聊天了)$/i;

const LATE_NIGHT_TEXT_RE =
  /(凌晨|半夜|深夜|两点|三点|一点多|十二点|睡不着|失眠|熬夜|23:|00:|01:|02:|03:)/;

const RELATION_ILLUSTRATIONS: Record<RelationType, IllustrationId[]> = {
  lover: ['lover-midnight', 'lover-station', 'lover-cat', 'lover-fireworks'],
  friend: ['friend-ddl', 'friend-canteen', 'friend-campus', 'friend-sea'],
  family: ['family-coat', 'family-parcel', 'family-kitchen', 'family-envelope'],
};

const RELATION_BADGES: Record<RelationType, string[]> = {
  lover: ['细水长流', '双向奔赴', '深夜心安'],
  friend: ['头号损友', '青春同路', '彼此托底'],
  family: ['烟火牵挂', '嘴硬心软', '温暖港湾'],
};

const POSITIVE_WARMTH_CUES = [
  '想你', '爱你', '喜欢', '抱抱', '开心', '快乐', '感动', '晚安', '早安', '到家',
  '小心', '照顾', '陪你', '一起', '约定', '永远', '谢谢', '幸好', '温柔', '期待',
  '想念', '加油', '吃饱', '加衣', '平安', '回家', '见面', '拥抱', '心跳', '哈哈',
  '放心', '别慌', '火锅', '蛋糕', '日出', '小荷包', '亲情卡', '小米粥', '腊肉',
  '太棒', '真好', '惊喜', '回头', '身边', '牵着', '好吃', '好甜', '温暖', '暖心',
];

const TENSION_DIP_CUES = [
  '吵架', '生气', '算了', '崩溃', '委屈', '难过', '冷战', '后悔', '焦虑', '好累',
  '抽干', '没回音', '好废', '对不起', '错了', '舍不得', '打回', '不说话', '孤单',
  '加班', '踩雷', '熬夜', '差点哭', '好烦',
];

function normalizeDateString(raw: string): string {
  return raw
    .replace(/[年月/-]/g, '.')
    .replace(/日/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

export function stripSystemTags(text: string): string {
  return text
    .replace(/\[(图片|表情|动画表情|语音|视频|文件|转账|微信转账|支付宝转账|支付宝亲情卡|红包)\]/g, '')
    .trim();
}

export function maskSensitiveText(text: string): string {
  return text
    .replace(/(?<!\d)(1[3-9]\d)\d{4}(\d{4})(?!\d)/g, '$1****$2')
    .replace(
      /(?<!\d)[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx](?!\d)/g,
      '[已脱敏证件号]'
    )
    .replace(/(?<!\d)\d{16,19}(?!\d)/g, '[已脱敏银行卡]')
    .replace(
      /([a-zA-Z0-9._%+-]{2})[a-zA-Z0-9._%+-]*(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
      '$1***$2'
    );
}

export function extractAlipayLifeClues(rawTexts: string[]): string[] {
  const joined = rawTexts.join('\n');
  const clues: string[] = [];
  if (/亲情卡/.test(joined)) clues.push('💳 支付宝亲情卡守护');
  if (/小荷包/.test(joined)) clues.push('🐷 情侣/好友小荷包');
  if (/(菜鸟|包裹|快递单号)/.test(joined)) clues.push('📦 菜鸟暖心包裹');
  if (/蚂蚁森林|合种/.test(joined)) clues.push('🌱 蚂蚁森林能量回忆');
  if (/(转账|红包|生活费|补贴)/.test(joined)) clues.push('💌 温暖资金留言');
  return clues.slice(0, 3);
}

function parseHourFromTime(timeStr?: string): number | undefined {
  if (!timeStr) return undefined;
  const m = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!m) return undefined;
  const h = Number(m[1]);
  return Number.isFinite(h) && h >= 0 && h <= 23 ? h : undefined;
}

function isLateHour(hour?: number, content?: string): boolean {
  if (typeof hour === 'number') {
    return hour === 23 || (hour >= 0 && hour <= 3);
  }
  return Boolean(content && LATE_NIGHT_TEXT_RE.test(content));
}

export function parseChatLog(
  rawText: string,
  defaultSender: string,
  defaultReceiver: string
): ParsedMessage[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const messages: ParsedMessage[] = [];
  let activeDate: string | undefined;
  let activeTime: string | undefined;
  let pcSender: string | undefined;
  let inPcBlock = false;
  let pendingHeader: { sender: string; dateStr?: string; timeStr?: string } | null = null;
  let toggleIdx = 0;

  const pushMsg = (
    sender: string,
    content: string,
    dateStr?: string,
    timeStr?: string
  ) => {
    const clean = content.trim();
    if (!clean || SYSTEM_NOISE_RE.test(clean)) return;
    const resolvedTime = timeStr || activeTime;
    const hour = parseHourFromTime(resolvedTime);
    messages.push({
      sender: sender.trim() || defaultSender,
      content: clean,
      dateStr: dateStr || activeDate,
      timeStr: resolvedTime,
      hour,
      isLateNight: isLateHour(hour, clean),
    });
  };

  for (const line of lines) {
    const dateTimeSepMatch = line.match(
      /^[-—\s]*(?:((?:20\d{2}[-/.年])?\d{1,2}[-/.月]\d{1,2}日?|昨天|前天|今天)\s*)?((?:上午|下午|凌晨|晚上|早上)?\s*\d{1,2}:\d{2}(?::\d{2})?)?[-—\s]*$/
    );
    if (
      dateTimeSepMatch &&
      (dateTimeSepMatch[1] || dateTimeSepMatch[2]) &&
      line.length <= 28 &&
      !/[:：]\s*\S/.test(line.replace(/\d{1,2}:\d{2}(:\d{2})?/, ''))
    ) {
      if (dateTimeSepMatch[1]) {
        activeDate = normalizeDateString(dateTimeSepMatch[1]);
      }
      if (dateTimeSepMatch[2]) {
        const tm = dateTimeSepMatch[2].match(/\d{1,2}:\d{2}/);
        if (tm) {
          let h = Number(tm[0].split(':')[0]);
          const min = tm[0].split(':')[1];
          if (/下午|晚上/.test(dateTimeSepMatch[2]) && h < 12) h += 12;
          if (/凌晨/.test(dateTimeSepMatch[2]) && h === 12) h = 0;
          activeTime = `${String(h).padStart(2, '0')}:${min}`;
        }
      }
      pendingHeader = null;
      inPcBlock = false;
      continue;
    }

    const pcHeaderMatch = line.match(
      /^(.{1,24}?)(?:\(([\d*]+)\))?\s+(?:(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})\s+)?(\d{1,2}:\d{2}(?::\d{2})?)$/
    );
    const headerSpeaker = pcHeaderMatch?.[1]?.trim() || '';
    const hasExplicitDateOrQq = Boolean(pcHeaderMatch?.[3] || pcHeaderMatch?.[2]);
    const looksLikeProseWithTime =
      !hasExplicitDateOrQq &&
      (/[，,。！？!?到在去和与跟给把被想说]/.test(headerSpeaker) ||
        headerSpeaker.length > 10);
    if (
      pcHeaderMatch &&
      !/[。！？!?]$/.test(headerSpeaker) &&
      !looksLikeProseWithTime
    ) {
      pendingHeader = {
        sender: headerSpeaker,
        dateStr: pcHeaderMatch[3] ? normalizeDateString(pcHeaderMatch[3]) : undefined,
        timeStr: pcHeaderMatch[4].slice(0, 5),
      };
      pcSender = pendingHeader.sender;
      inPcBlock = true;
      if (pendingHeader.dateStr) activeDate = pendingHeader.dateStr;
      activeTime = pendingHeader.timeStr;
      continue;
    }

    const inlineTsMatch = line.match(
      /^[\[\(【]?((?:20\d{2}[-/.年])?\d{1,2}[-/.月]\d{1,2}日?)?\s*(\d{1,2}:\d{2})(?::\d{2})?[\]\)】]?\s+([^:：]{1,20})[:：]\s*(.+)$/
    );
    if (inlineTsMatch) {
      pendingHeader = null;
      inPcBlock = false;
      const dateNormalized = inlineTsMatch[1]
        ? normalizeDateString(inlineTsMatch[1])
        : undefined;
      const spk = inlineTsMatch[3].trim();
      if (dateNormalized) activeDate = dateNormalized;
      activeTime = inlineTsMatch[2];
      pushMsg(spk, inlineTsMatch[4], dateNormalized, inlineTsMatch[2]);
      continue;
    }

    const tsOnlyMatch = line.match(/^[\[\(【]?(\d{1,2}:\d{2})(?::\d{2})?[\]\)】]?\s+(.+)$/);
    if (tsOnlyMatch) {
      pendingHeader = null;
      inPcBlock = false;
      const speaker = toggleIdx % 2 === 0 ? defaultSender : defaultReceiver;
      toggleIdx += 1;
      activeTime = tsOnlyMatch[1];
      pushMsg(speaker, tsOnlyMatch[2], activeDate, tsOnlyMatch[1]);
      continue;
    }

    const speakerMatch = line.match(/^([^:：\s]{1,12})[:：]\s*(.+)$/);
    if (
      speakerMatch &&
      !/^https?$/i.test(speakerMatch[1]) &&
      !PROSE_COLON_PREFIXES.has(speakerMatch[1]) &&
      !(inPcBlock && speakerMatch[1].length > 8)
    ) {
      pendingHeader = null;
      inPcBlock = false;
      pushMsg(speakerMatch[1].trim(), speakerMatch[2], activeDate, activeTime);
      continue;
    }

    if (pendingHeader) {
      pushMsg(pendingHeader.sender, line, pendingHeader.dateStr, pendingHeader.timeStr);
      pendingHeader = null;
      continue;
    }

    if (inPcBlock && pcSender && messages.length > 0) {
      const last = messages[messages.length - 1];
      if (last.sender === pcSender && last.content.length < 240) {
        last.content = `${last.content}\n${line}`;
        continue;
      }
    }

    inPcBlock = false;
    const speaker = toggleIdx % 2 === 0 ? defaultSender : defaultReceiver;
    toggleIdx += 1;
    pushMsg(speaker, line, activeDate, activeTime);
  }

  return messages;
}

function isValidKeyword(word: string): boolean {
  if (STOPWORDS.has(word)) return false;
  if (/^\d+$/.test(word)) return false;
  if (/^(.)\1+$/.test(word)) return false;
  if (/^[的了在是我有和就都也还把被让给对向从跟与着过吗呢吧啊呀哦嗯]/.test(word)) return false;
  if (/[的了呢吧啊呀哦嗯吗]$/.test(word) && word.length <= 2) return false;
  return true;
}

export function extractTopKeywords(
  messages: ParsedMessage[],
  senderName: string,
  receiverName: string
): KeywordTag[] {
  const counts = new Map<string, number>();
  const sampleQuoteMap = new Map<string, string>();
  const names = new Set([senderName, receiverName].filter(Boolean));

  for (const msg of messages) {
    const text = stripSystemTags(msg.content);
    const seenInMsg = new Set<string>();

    const cnChunks = text.match(/[\u4e00-\u9fa5]{2,}/g) || [];
    for (const chunk of cnChunks) {
      for (let len = 2; len <= Math.min(4, chunk.length); len++) {
        for (let i = 0; i <= chunk.length - len; i++) {
          const gram = chunk.slice(i, i + len);
          if (!isValidKeyword(gram)) continue;
          counts.set(gram, (counts.get(gram) || 0) + 1);
          if (!seenInMsg.has(gram)) {
            seenInMsg.add(gram);
            if (!sampleQuoteMap.has(gram)) {
              sampleQuoteMap.set(gram, text);
            }
          }
        }
      }
    }

    const enTokens = text.match(/[A-Za-z]{3,12}/g) || [];
    for (const tok of enTokens) {
      const lower = tok.toLowerCase();
      if (ENGLISH_STOPWORDS.has(lower)) continue;
      const display = tok.length <= 4 ? tok.toUpperCase() : tok;
      counts.set(display, (counts.get(display) || 0) + 1);
      if (!sampleQuoteMap.has(display)) sampleQuoteMap.set(display, text);
    }
  }

  const candidates = Array.from(counts.entries())
    .map(([word, count]) => {
      const lenWeight =
        count >= 2
          ? word.length === 2
            ? 1.05
            : word.length === 3
              ? 1.12
              : 1.16
          : word.length === 2
            ? 0.95
            : word.length === 3
              ? 0.9
              : 0.72;
      return {
        word,
        count,
        score: count * lenWeight * (names.has(word) ? 0.92 : 1.0),
      };
    })
    .sort((a, b) => b.score - a.score || b.count - a.count || b.word.length - a.word.length);

  const picked: Array<{ word: string; count: number }> = [];
  for (const item of candidates) {
    if (picked.length >= 8) break;
    if (item.count < 2 && picked.length >= 4) continue;
    const overlaps = picked.some(
      (p) =>
        (p.word.includes(item.word) && item.count <= p.count + 1) ||
        (item.word.includes(p.word) && p.count >= item.count)
    );
    if (overlaps) continue;
    picked.push({ word: item.word, count: item.count });
  }

  if (picked.length === 0) {
    for (const item of candidates.slice(0, 4)) {
      picked.push({ word: item.word, count: item.count });
    }
  }
  if (picked.length === 0) {
    picked.push({ word: '陪伴', count: 1 });
  }

  return picked.map(({ word, count }) => {
    const sample = sampleQuoteMap.get(word);
    const shortSample = sample
      ? sample.length > 26
        ? `${sample.slice(0, 26)}…`
        : sample
      : '';
    return {
      word,
      count,
      note: shortSample
        ? `在记录里出现了 ${count} 次，比如那句：“${shortSample}”`
        : `属于你们的专属高频暗号，一共出现 ${count} 次。`,
    };
  });
}

function scoreQuoteMessage(msg: ParsedMessage): number {
  const clean = stripSystemTags(msg.content);
  const len = clean.length;
  if (len < 4) return -10;
  let score = 0;
  if (len >= 12 && len <= 56) score += 12;
  else if (len <= 85) score += 7;
  else score += 3;

  if (msg.isLateNight) score += 6;
  if (/[！？!?…]/.test(clean)) score += 3;
  for (const cue of POSITIVE_WARMTH_CUES) {
    if (clean.includes(cue)) score += 4;
  }
  return score;
}

export function pickCandidateQuotes(messages: ParsedMessage[]): CandidateQuote[] {
  const scored = messages
    .map((m, idx) => ({
      m,
      idx,
      clean: stripSystemTags(m.content) || m.content,
      score: scoreQuoteMessage(m),
    }))
    .filter((item) => item.clean.length >= 6)
    .sort((a, b) => b.score - a.score || a.idx - b.idx);

  const seen = new Set<string>();
  const list: CandidateQuote[] = [];
  for (const item of scored) {
    if (seen.has(item.clean)) continue;
    seen.add(item.clean);
    list.push({
      dateLabel:
        [item.m.dateStr, item.m.timeStr].filter(Boolean).join(' · ') ||
        `片段 0${list.length + 1}`,
      speaker: item.m.sender,
      quote: item.clean,
    });
    if (list.length >= 10) break;
  }
  return list;
}

function pickIllustrationByQuote(
  quote: string,
  relationType: RelationType,
  used: Set<IllustrationId>,
  fallbackIdx: number
): IllustrationId {
  const rules: Array<[RegExp, IllustrationId]> = [
    [/(猫|狗|宠|锅巴|毛茸茸)/, 'lover-cat'],
    [/(高铁|火车|站|机场|飞机|检票|送别)/, 'lover-station'],
    [/(跨年|烟花|零点|新年|倒计时)/, 'lover-fireworks'],
    [/(海边|看海|日出|沙滩|海风)/, 'friend-sea'],
    [/(酸菜鱼|食堂|火锅|烤冷面|涮肉|奶茶|芋泥|外卖|年糕|烧烤)/, 'friend-canteen'],
    [/(DDL|ddl|高数|PPT|ppt|加班|作业|考试|简历|开题)/, 'friend-ddl'],
    [/(操场|宿舍|毕业|同学|学校)/, 'friend-campus'],
    [/(秋裤|羽绒服|降温|天冷|棉被|太阳味|围巾)/, 'family-coat'],
    [/(快递|包裹|菜鸟|单号|寄)/, 'family-parcel'],
    [/(小米粥|腊肉|做饭|灶台|汤|锅里)/, 'family-kitchen'],
    [/(亲情卡|小荷包|转账|生活费|红包|补贴)/, 'family-envelope'],
    [/(晚安|凌晨|半夜|深夜|熬夜|到家)/, 'lover-midnight'],
  ];

  for (const [re, id] of rules) {
    if (re.test(quote) && !used.has(id)) {
      used.add(id);
      return id;
    }
  }

  const pool = RELATION_ILLUSTRATIONS[relationType];
  const candidate =
    pool.find((id) => !used.has(id)) || pool[fallbackIdx % pool.length];
  used.add(candidate);
  return candidate;
}

function generateMomentTitle(quote: string, relationType: RelationType, idx: number): string {
  if (/晚安|熬夜|加班|凌晨|睡|夜/.test(quote)) return '深夜未眠的温柔连线';
  if (/猫|狗|宠物|锅巴/.test(quote)) return '毛茸茸的小确幸';
  if (/吃|饭|面|奶茶|火锅|蛋糕|外卖|腊肉|粥|年糕/.test(quote)) return '烟火气里的偏爱';
  if (/车|站|机场|路|到家|回来|去/.test(quote)) return '跨越距离的奔赴';
  if (/对不起|错了|投降|原谅|生气/.test(quote)) return '嘴硬不过三分钟的和解';
  if (/DDL|考试|作业|工作|加班|简历/.test(quote)) return '并肩扛过的难关时刻';
  if (/亲情卡|小荷包|转账|红包/.test(quote)) return '藏在数字里的惦念';
  const defaults: Record<RelationType, string[]> = {
    lover: ['心动频率同步瞬间', '被偏爱的小细节', '悄悄藏好的温柔', '只属于我们的日常'],
    friend: ['青春热烈的注脚', '随时接住你的瞬间', '并肩大笑的证据', '损友专属默契时刻'],
    family: ['藏在叮嘱里的爱意', '热气腾腾的牵挂', '永远亮灯的家门口', '平凡日子里的暖意'],
  };
  return defaults[relationType][idx % 4];
}

function generateMomentCommentary(
  quote: string,
  speaker: string,
  relationType: RelationType
): string {
  if (/到家|路上|慢点|定位/.test(quote)) {
    return `${speaker}把最朴素的牵挂写进了“安全到家”里，比起华丽词藻更让人心安。`;
  }
  if (/吃|饿|喝|奶茶|火锅|饭|粥|腊肉|年糕/.test(quote)) {
    return `烟火气从来不是琐碎，而是${speaker}记得你喜欢什么口味、怕你饿着肚子的本能。`;
  }
  if (/睡|晚安|凌晨|熬夜|加班/.test(quote)) {
    return `夜色越深，屏幕那头的回响越显珍贵。感谢这句回复接住了当时的所有疲惫。`;
  }
  if (/生气|算了|难过|委屈|吵|对不起/.test(quote)) {
    return `哪怕当时有一点小情绪或低气压，愿意在对话框里摊开说话，本身就是彼此信任的证明。`;
  }
  const templates: Record<RelationType, string> = {
    lover: `翻到这句时还是会嘴角上扬，原来爱意就藏在${speaker}脱口而出的细碎日常里。`,
    friend: `真正铁的关系就是这样，不用客套铺垫，${speaker}一句话就能把气氛瞬间点亮。`,
    family: `当时或许只是随手回复的一句话，隔着时光重读，才看清里面满得快溢出来的爱。`,
  };
  return templates[relationType];
}

export function refreshMomentMetadata(
  quote: string,
  speaker: string,
  relationType: RelationType,
  idx: number,
  excludeIllustration?: IllustrationId
): { title: string; commentary: string; illustrationId: IllustrationId } {
  const used = new Set<IllustrationId>(excludeIllustration ? [excludeIllustration] : []);
  return {
    title: generateMomentTitle(quote, relationType, idx),
    commentary: generateMomentCommentary(quote, speaker, relationType),
    illustrationId: pickIllustrationByQuote(quote, relationType, used, idx),
  };
}

function buildMoments(
  messages: ParsedMessage[],
  relationType: RelationType,
  photos: string[],
  photoTraits: PhotoTrait[]
): PolaroidMoment[] {
  const targetCount = Math.min(4, Math.max(photos.length, Math.min(4, messages.length)));
  const selected: ParsedMessage[] = [];
  const usedIndices = new Set<number>();

  for (let seg = 0; seg < targetCount; seg++) {
    const start = Math.floor((seg * messages.length) / targetCount);
    const end = Math.max(start + 1, Math.floor(((seg + 1) * messages.length) / targetCount));
    const trait = photoTraits[seg];

    let bestIdx = Math.min(start, messages.length - 1);
    let bestScore = -Infinity;
    for (let i = start; i < end && i < messages.length; i++) {
      if (usedIndices.has(i)) continue;
      let sc = scoreQuoteMessage(messages[i]);
      if (trait?.isDark && messages[i].isLateNight) sc += 8;
      if (trait?.isWarm && POSITIVE_WARMTH_CUES.some((c) => messages[i].content.includes(c))) {
        sc += 5;
      }
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = i;
      }
    }
    usedIndices.add(bestIdx);
    if (messages[bestIdx]) selected.push(messages[bestIdx]);
  }

  while (selected.length < targetCount && messages.length > 0) {
    selected.push(messages[selected.length % messages.length]);
  }

  const usedIllustrations = new Set<IllustrationId>();

  return selected.map((msg, idx) => {
    const cleanQuote = stripSystemTags(msg.content) || msg.content;
    const dateLabel =
      [msg.dateStr, msg.timeStr].filter(Boolean).join(' · ') || `记忆片段 0${idx + 1}`;
    const illustrationId = pickIllustrationByQuote(
      cleanQuote,
      relationType,
      usedIllustrations,
      idx
    );
    const trait = photoTraits[idx];
    const visualMatchLabel = photos[idx]
      ? trait?.isDark
        ? '视觉识图 · 夜景深夜配对'
        : trait?.isWarm
          ? '视觉识图 · 暖光氛围配对'
          : '视觉识图 · 清新胶片配对'
      : undefined;

    return {
      id: `moment-${idx + 1}`,
      photoDataUrl: photos[idx],
      illustrationId,
      visualMatchLabel,
      dateLabel,
      title: generateMomentTitle(cleanQuote, relationType, idx),
      quote: cleanQuote,
      speaker: msg.sender,
      commentary: generateMomentCommentary(cleanQuote, msg.sender, relationType),
    };
  });
}

function computeSegmentSentiment(segMsgs: ParsedMessage[]): {
  temperature: number;
  warmHits: number;
  dipHits: number;
  warmCues: string[];
  dipCues: string[];
  latePct: number;
} {
  let warmHits = 0;
  let dipHits = 0;
  let lateCount = 0;
  let exclaimCount = 0;
  const warmSet = new Set<string>();
  const dipSet = new Set<string>();

  for (const m of segMsgs) {
    const txt = stripSystemTags(m.content);
    if (m.isLateNight) lateCount += 1;
    if (/[！!]/.test(txt)) exclaimCount += 1;
    for (const cue of POSITIVE_WARMTH_CUES) {
      if (txt.includes(cue)) {
        warmHits += 1;
        warmSet.add(cue);
      }
    }
    for (const cue of TENSION_DIP_CUES) {
      if (txt.includes(cue)) {
        dipHits += 1;
        dipSet.add(cue);
      }
    }
  }

  const count = Math.max(1, segMsgs.length);
  const warmRate = warmHits / count;
  const dipRate = dipHits / count;
  const lateRatio = lateCount / count;
  const exclaimRate = exclaimCount / count;

  const rawTemp =
    66 +
    Math.min(23, warmRate * 18) -
    Math.min(22, dipRate * 21) +
    lateRatio * 10 +
    Math.min(5, exclaimRate * 6);
  const temperature = Math.round(Math.max(48, Math.min(98, rawTemp)));

  return {
    temperature,
    warmHits,
    dipHits,
    warmCues: Array.from(warmSet).slice(0, 4),
    dipCues: Array.from(dipSet).slice(0, 4),
    latePct: Math.round(lateRatio * 100),
  };
}

function buildTimeline(
  messages: ParsedMessage[],
  relationType: RelationType
): TimelineNode[] {
  const nodeCount = Math.min(4, Math.max(1, messages.length));

  return Array.from({ length: nodeCount }, (_, idx) => {
    const start = Math.floor((idx * messages.length) / nodeCount);
    const end = Math.max(start + 1, Math.floor(((idx + 1) * messages.length) / nodeCount));
    const segMsgs = messages.slice(start, Math.min(end, messages.length));
    const fallbackMsg = messages[Math.min(start, messages.length - 1)];
    const pool = segMsgs.length > 0 ? segMsgs : [fallbackMsg];

    let best = pool[0];
    let bestScore = -Infinity;
    for (const m of pool) {
      const sc = scoreQuoteMessage(m);
      if (sc > bestScore) {
        bestScore = sc;
        best = m;
      }
    }

    const sentiment = computeSegmentSentiment(pool);
    const clean = stripSystemTags(best?.content || '每一次对话都算数');
    const shortQuote = clean.length > 52 ? `${clean.slice(0, 52)}…` : clean;

    let stageTitle = '日常微光';
    if (sentiment.dipHits > sentiment.warmHits) {
      stageTitle = '情绪低谷';
    } else if (sentiment.dipHits > 0 && sentiment.warmHits >= sentiment.dipHits) {
      stageTitle = '磨合升温';
    } else if (sentiment.temperature >= 88) {
      stageTitle = idx === nodeCount - 1 ? '高光奔赴' : '心意满格';
    } else if (sentiment.latePct >= 50) {
      stageTitle = '深夜倾诉';
    } else if (relationType === 'friend') {
      stageTitle = idx === 0 ? '并肩上场' : '互为底气';
    } else if (relationType === 'family') {
      stageTitle = idx === 0 ? '日常惦念' : '烟火牵挂';
    }

    const summary =
      sentiment.dipHits > sentiment.warmHits
        ? `这一幕出现了短暂的情绪低气压（温度回落至 ${sentiment.temperature}°C），好在依然留在了同一个对话框里。`
        : sentiment.latePct >= 50
          ? `本阶段有 ${sentiment.latePct}% 的消息写在深夜，情绪温度自然攀升到 ${sentiment.temperature}°C。`
          : `捕获到 ${sentiment.warmHits} 处暖意表达，对话情绪稳步走向 ${sentiment.temperature}°C。`;

    return {
      id: `tl-${idx + 1}`,
      dateLabel: best?.dateStr || `第 ${idx + 1} 幕`,
      stageTitle,
      temperature: sentiment.temperature,
      summary,
      quote: shortQuote,
      speaker: best?.sender || 'TA',
      evidence: {
        warmCues: sentiment.warmCues,
        dipCues: sentiment.dipCues,
        latePct: sentiment.latePct,
      },
    };
  });
}

function buildInteractionInsight(
  messages: ParsedMessage[],
  senderName: string,
  receiverName: string,
  lateNightRatio: number
): InteractionInsight {
  const counts = new Map<string, number>();
  const lateCounts = new Map<string, number>();

  for (const m of messages) {
    counts.set(m.sender, (counts.get(m.sender) || 0) + 1);
    if (m.isLateNight) {
      lateCounts.set(m.sender, (lateCounts.get(m.sender) || 0) + 1);
    }
  }

  const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  const topSpeaker = sorted[0]?.[0] || senderName;
  const topCount = sorted[0]?.[1] || messages.length;
  const avgLen = Math.round(
    messages.reduce((s, m) => s + stripSystemTags(m.content).length, 0) /
      Math.max(1, messages.length)
  );

  const styleTag =
    lateNightRatio >= 45
      ? '深夜高频电台型'
      : avgLen >= 26
        ? '走心小作文型'
        : '烟火碎碎念型';

  const lateKing = Array.from(lateCounts.entries()).sort((a, b) => b[1] - a[1])[0];
  const summary = lateKing
    ? `${topSpeaker} 发出了 ${topCount}/${messages.length} 条对话，而「${lateKing[0]}」更习惯在深夜开启树洞，平均每句 ${avgLen} 字。`
    : `${topSpeaker} 发出了 ${topCount}/${messages.length} 条对话，平均每条 ${avgLen} 字，字里行间透着熟稔默契。`;

  return {
    initiator: `${senderName} & ${receiverName}`,
    styleTag,
    summary,
  };
}

function buildCoupon(
  relationType: RelationType,
  topKeyword: string
): GiftCoupon {
  if (relationType === 'lover') {
    return {
      title: '无条件顺毛 & 奔赴兑现券',
      promise: `凭此券可随时向对方兑换一次关于「${topKeyword}」的专属偏爱或深夜抱抱`,
      validNote: '限本人亲自兑现 · 永久有效',
    };
  }
  if (relationType === 'friend') {
    return {
      title: '头号损友请客 & 救场券',
      promise: `凭此券随时召唤对方陪聊、约一顿包含「${topKeyword}」回忆的夜宵`,
      validNote: '谁先放鸽子谁请喝奶茶 · 永久有效',
    };
  }
  return {
    title: '回家吃顿热饭陪伴券',
    promise: `凭此券随时约定下一次通话或回家吃饭，少点外卖多保重身体`,
    validNote: '来自牵挂你的家人 · 永久有效',
  };
}

function buildDistractorOptions(
  correct: string,
  pool: string[]
): { options: [string, string, string, string]; correctIndex: number } {
  const uniqueDistractors: string[] = [];
  for (const item of pool) {
    if (
      item &&
      item !== correct &&
      !item.includes(correct) &&
      !correct.includes(item) &&
      !uniqueDistractors.includes(item)
    ) {
      uniqueDistractors.push(item);
    }
    if (uniqueDistractors.length === 3) break;
  }

  const fallbackPool = ['早点休息', '奶茶三分糖', '周末去散步', '今天真开心', '路上小心', '回头见'];
  for (const fb of fallbackPool) {
    if (uniqueDistractors.length === 3) break;
    if (fb !== correct && !uniqueDistractors.includes(fb)) {
      uniqueDistractors.push(fb);
    }
  }

  const hash = Array.from(correct).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const correctIndex = hash % 4;
  const result = [...uniqueDistractors];
  result.splice(correctIndex, 0, correct);
  return {
    options: [result[0], result[1], result[2], result[3]],
    correctIndex,
  };
}

function buildDynamicQuiz(
  messages: ParsedMessage[],
  keywords: KeywordTag[],
  relationType: RelationType
): QuizQuestion[] {
  const topWord = keywords[0]?.word || '陪伴';
  const keywordDistractorPool = [
    ...keywords.slice(3).map((k) => k.word),
    ...(relationType === 'lover'
      ? ['冰美式', '晴天娃娃', '电影票', '星期五']
      : relationType === 'friend'
        ? ['图书馆', '烤冷面', '运动会', '奶茶店']
        : ['红烧肉', '晴雨伞', '火车票', '桂花糕']),
  ];

  const q1Sample =
    messages.find((m) =>
      m.content.toLowerCase().includes(topWord.toLowerCase())
    ) || messages[0];
  const q1Built = buildDistractorOptions(topWord, keywordDistractorPool);
  const q1: QuizQuestion = {
    id: 'dyn-q1',
    question: '在咱们的这些对话回忆里，出现频率最高的专属高频暗号是哪一个？',
    options: q1Built.options,
    correctIndex: q1Built.correctIndex,
    sourceQuote: `${q1Sample.sender}：“${stripSystemTags(q1Sample.content) || q1Sample.content}”`,
    rightFeedback: `精准命中！你们一共提到了 ${keywords[0]?.count || 1} 次「${topWord}」，默契拉满！`,
    wrongFeedback: `差一点点！其实记录里反复出现最多的是「${topWord}」哦～`,
  };

  let clozeMsg: ParsedMessage | undefined;
  let clozeWord = '';
  for (const kw of keywords.slice(1)) {
    if (kw.word.length >= 2 && kw.word !== topWord) {
      const re = new RegExp(kw.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const found = messages.find((m) => {
        const clean = stripSystemTags(m.content);
        return re.test(clean) && clean.length >= 10 && clean.length <= 64;
      });
      if (found) {
        clozeMsg = found;
        const match = stripSystemTags(found.content).match(re);
        clozeWord = match ? match[0] : kw.word;
        break;
      }
    }
  }

  let q2: QuizQuestion;
  if (clozeMsg && clozeWord) {
    const rawQ = stripSystemTags(clozeMsg.content);
    const masked = rawQ.replace(clozeWord, '「____」');
    const q2Built = buildDistractorOptions(clozeWord, [
      ...keywords
        .filter((k) => k.word.toLowerCase() !== clozeWord.toLowerCase())
        .map((k) => k.word),
      ...keywordDistractorPool,
    ]);
    q2 = {
      id: 'dyn-q2',
      question: `还记得这句原话吗？${clozeMsg.sender} 当时说：“${masked}”，横线处原本写的是？`,
      options: q2Built.options,
      correctIndex: q2Built.correctIndex,
      sourceQuote: `${clozeMsg.sender}：“${rawQ}”`,
      rightFeedback: '这都能一秒填空成功，看来每句话你都认真读进了心里！',
      wrongFeedback: `原文写的是「${clozeWord}」呀，罚你再重温一遍这页画报～`,
    };
  } else {
    const targetMsg = messages[Math.floor(messages.length / 2)] || messages[0];
    const cleanTarget = stripSystemTags(targetMsg.content) || targetMsg.content;
    const otherSenders = Array.from(new Set(messages.map((m) => m.sender))).filter(
      (s) => s !== targetMsg.sender
    );
    const q2Built = buildDistractorOptions(targetMsg.sender, [
      ...otherSenders,
      '楼下外卖员',
      '路过的橘猫',
      'AI 织梦机',
    ]);
    q2 = {
      id: 'dyn-q2',
      question: `以下这句原话：“${cleanTarget.slice(0, 38)}${
        cleanTarget.length > 38 ? '…' : ''
      }”，出自哪一位的手笔？`,
      options: q2Built.options,
      correctIndex: q2Built.correctIndex,
      sourceQuote: `${targetMsg.sender}：“${cleanTarget}”`,
      rightFeedback: '一眼认出说话的人，语气熟到骨子里啦！',
      wrongFeedback: `其实是 ${targetMsg.sender} 说的这句哦～`,
    };
  }

  const lateMsg =
    messages.find((m) => m.isLateNight && stripSystemTags(m.content).length >= 8) ||
    messages.reduce((best, cur) =>
      scoreQuoteMessage(cur) > scoreQuoteMessage(best) ? cur : best
    );
  const realSnippet = (() => {
    const clean = stripSystemTags(lateMsg.content) || lateMsg.content;
    if (clean.length <= 28) return clean;
    const clauses = clean
      .split(/[，,。！？!?\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 6);
    const bestClause = clauses.reduce(
      (a, b) => (b.length <= 26 && b.length > a.length ? b : a),
      ''
    );
    return bestClause || clean.slice(0, 26);
  })();

  const decoyQuotes =
    relationType === 'lover'
      ? [
          '今晚月色真美，但不如你发来的晚安更甜',
          '我刚刚把明天早上的闹钟调成了你的语音',
          '等下次见了面，先把欠下的十个拥抱补齐',
        ]
      : relationType === 'friend'
        ? [
            '明天早八点名千万帮我喊一声到，请你喝一周奶茶',
            '其实我偷偷把咱俩的黑历史照片存成了壁纸',
            '不管以后去哪个城市，过年必须先约一顿火锅',
          ]
        : [
            '外头风大记得戴帽子，我明天再去菜市场买点水果',
            '家里新晒了芝麻糖，周末给你顺丰寄过去尝尝',
            '别老熬夜玩手机了，早点睡比吃什么补品都强',
          ];

  const q3Built = buildDistractorOptions(realSnippet, decoyQuotes);
  const q3: QuizQuestion = {
    id: 'dyn-q3',
    question: lateMsg.isLateNight
      ? '下面哪一句是真实出现在你们深夜聊天记录里的原话？'
      : '考考你的记忆力：下面哪一句真实出现在你们这段对话里？',
    options: q3Built.options,
    correctIndex: q3Built.correctIndex,
    sourceQuote: `${lateMsg.sender}${lateMsg.timeStr ? ` (${lateMsg.timeStr})` : ''}：“${
      stripSystemTags(lateMsg.content) || lateMsg.content
    }”`,
    rightFeedback: '火眼金睛！假句子完全骗不过你的直觉～',
    wrongFeedback: `差点被文艺假选项骗到！真原话是那句“${realSnippet}”哦！`,
  };

  return [q1, q2, q3];
}

export function applyToneStyle(gift: GiftData, style: ToneStyle): GiftData {
  const r = gift.receiverName;
  const s = gift.senderName;
  const kw = gift.stats.topKeyword;

  const closingByTone: Record<ToneStyle, string> = {
    editorial: `${r}，翻完这 ${gift.stats.totalChars} 个字才发现，最动人的叙事从不在远方，而在每次脱口而出的「${kw}」与深夜未眠的回应里。`,
    warm: `${r}，谢谢你陪我把普通日子熬成甜。以后无论多忙，记得好好吃饭、早点睡，我们的故事还要一起写很长很长。`,
    playful: `报告 ${r}！经本机连夜排查，你们对「${kw}」执念过深，默契超标无法撤回！请立刻收下来自 ${s} 的这份专属偏爱！`,
  };

  return {
    ...gift,
    toneStyle: style,
    closingMessage: closingByTone[style],
  };
}

function buildTitleAndSubtitle(
  relationType: RelationType,
  senderName: string,
  receiverName: string,
  customTitle: string,
  topKeyword: string,
  totalChars: number
): { magazineTitle: string; subtitle: string; envelopeSubtitle: string; closingMessage: string } {
  const defaultTitles: Record<RelationType, string> = {
    lover: `与 ${receiverName} 同频心动的时光纪`,
    friend: `${senderName} 与 ${receiverName} 的热忱合订本`,
    family: `写给 ${receiverName} 的烟火与牵挂集`,
  };

  const magazineTitle = customTitle.trim() || defaultTitles[relationType];

  const subtitleMap: Record<RelationType, string> = {
    lover: `把这 ${totalChars} 个字里的细碎惦念与“${topKeyword}”，织成一封能拆开的时光情书`,
    friend: `在这 ${totalChars} 字的嬉笑怒骂与“${topKeyword}”里，藏着谁也拆不散的底气`,
    family: `翻开这 ${totalChars} 字的日常叮嘱，每一句“${topKeyword}”背后都是说不出口的偏爱`,
  };

  const envelopeMap: Record<RelationType, string> = {
    lover: '一封藏在聊天记录里的时光情书',
    friend: '一份写满青春暗号的挚友纪念函',
    family: '一封裹着生活烟火气的温暖回信',
  };

  const closingMap: Record<RelationType, string> = {
    lover: `${receiverName}，谢谢你把最寻常的晚安与日常，都变成了我手机里舍不得删掉的宝藏。往后余生，继续多多指教。`,
    friend: `${receiverName}，不管生活把我们推去哪个城市，记得你的身后永远有我接住。祝我们永远热烈，永远是彼此的头号损友！`,
    family: `${receiverName}，千言万语都比不上每天平平安安、吃饱穿暖。以后换我多听你碎碎念，也要常回家喝一碗热粥。`,
  };

  return {
    magazineTitle,
    subtitle: subtitleMap[relationType],
    envelopeSubtitle: envelopeMap[relationType],
    closingMessage: closingMap[relationType],
  };
}

export interface AnalyzeInput {
  rawChatText: string;
  relationType: RelationType;
  senderName: string;
  receiverName: string;
  customTitle?: string;
  photos?: string[];
  photoTraits?: PhotoTrait[];
  themePalette?: GiftThemePalette;
  maskPii?: boolean;
}

export function analyzeChatLocally(input: AnalyzeInput): GiftData {
  const sender = input.senderName.trim() || '我';
  const receiver = input.receiverName.trim() || 'TA';

  const rawMessages = parseChatLog(input.rawChatText, sender, receiver);
  const lifeClues = extractAlipayLifeClues([
    input.rawChatText,
    ...rawMessages.map((m) => m.content),
  ]);

  const messages: ParsedMessage[] = rawMessages.map((m) => ({
    ...m,
    content: input.maskPii ? maskSensitiveText(m.content) : m.content,
  }));

  const safeFallbackText =
    stripSystemTags(
      input.maskPii ? maskSensitiveText(input.rawChatText) : input.rawChatText
    ) || '很高兴在时光里遇见你，留下这段只属于我们的纪念。';

  const safeMessages: ParsedMessage[] =
    messages.length > 0
      ? messages
      : [
          {
            sender,
            content: safeFallbackText,
            isLateNight: LATE_NIGHT_TEXT_RE.test(safeFallbackText),
          },
        ];

  const totalChars = safeMessages.reduce(
    (sum, m) => sum + (stripSystemTags(m.content) || m.content).replace(/\s+/g, '').length,
    0
  );
  const lateCount = safeMessages.filter((m) => m.isLateNight).length;
  const lateNightRatio = Math.round((lateCount / safeMessages.length) * 100);

  const keywords = extractTopKeywords(safeMessages, sender, receiver);
  const topKeyword = keywords[0]?.word || '陪伴';
  const moments = buildMoments(
    safeMessages,
    input.relationType,
    input.photos || [],
    input.photoTraits || []
  );
  const timeline = buildTimeline(safeMessages, input.relationType);
  const quiz = buildDynamicQuiz(safeMessages, keywords, input.relationType);
  const interactionInsight = buildInteractionInsight(
    safeMessages,
    sender,
    receiver,
    lateNightRatio
  );
  const coupon = buildCoupon(input.relationType, topKeyword);
  const candidateQuotes = pickCandidateQuotes(safeMessages);

  const copy = buildTitleAndSubtitle(
    input.relationType,
    sender,
    receiver,
    input.customTitle || '',
    topKeyword,
    totalChars
  );

  const now = new Date();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  const serial = `NO.${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}${String(now.getDate()).padStart(2, '0')}-${suffix}`;

  return {
    id: serial,
    relationType: input.relationType,
    senderName: sender,
    receiverName: receiver,
    magazineTitle: copy.magazineTitle,
    subtitle: copy.subtitle,
    envelopeSubtitle: copy.envelopeSubtitle,
    badges: [
      ...RELATION_BADGES[input.relationType].slice(0, 2),
      `暗号：${topKeyword}`,
    ],
    stats: {
      totalChars,
      totalMessages: safeMessages.length,
      lateNightRatio,
      topKeyword,
    },
    keywords,
    moments,
    timeline,
    quiz,
    closingMessage: copy.closingMessage,
    createdAt: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`,
    interactionInsight,
    coupon,
    toneStyle: 'editorial',
    themePalette: input.themePalette || getDefaultPaletteForRelation(input.relationType),
    lifeClues,
    candidateQuotes,
  };
}
