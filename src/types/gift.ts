export type RelationType = 'lover' | 'friend' | 'family';

export type ToneStyle = 'editorial' | 'warm' | 'playful';

export type IllustrationId =
  | 'lover-midnight'
  | 'lover-station'
  | 'lover-cat'
  | 'lover-fireworks'
  | 'friend-ddl'
  | 'friend-canteen'
  | 'friend-campus'
  | 'friend-sea'
  | 'family-coat'
  | 'family-parcel'
  | 'family-kitchen'
  | 'family-envelope';

export interface GiftThemePalette {
  accent: string;
  accentDeep: string;
  tint: string;
  moodLabel: string;
  swatches: [string, string, string];
  source: 'photo' | 'story';
}

export interface PhotoTrait {
  isDark: boolean;
  isWarm: boolean;
}

export interface CandidateQuote {
  dateLabel: string;
  speaker: string;
  quote: string;
}

export interface ParsedMessage {
  sender: string;
  content: string;
  dateStr?: string;
  timeStr?: string;
  hour?: number;
  isLateNight: boolean;
}

export interface PolaroidMoment {
  id: string;
  photoDataUrl?: string;
  illustrationId: IllustrationId;
  captionTag?: string;
  visualMatchLabel?: string;
  dateLabel: string;
  title: string;
  quote: string;
  speaker: string;
  commentary: string;
}

export interface TimelineNode {
  id: string;
  dateLabel: string;
  stageTitle: string;
  temperature: number; // 48 ~ 98
  summary: string;
  quote: string;
  speaker: string;
  evidence?: {
    warmCues: string[];
    dipCues: string[];
    latePct: number;
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  sourceQuote: string;
  rightFeedback: string;
  wrongFeedback: string;
}

export interface GiftStats {
  totalChars: number;
  totalMessages: number;
  lateNightRatio: number; // 0 ~ 100
  topKeyword: string;
}

export interface KeywordTag {
  word: string;
  count: number;
  note: string;
}

export interface InteractionInsight {
  initiator: string;
  styleTag: string;
  summary: string;
}

export interface GiftCoupon {
  title: string;
  promise: string;
  validNote: string;
}

export interface GiftData {
  id: string;
  relationType: RelationType;
  senderName: string;
  receiverName: string;
  magazineTitle: string;
  subtitle: string;
  envelopeSubtitle: string;
  badges: string[];
  stats: GiftStats;
  keywords: KeywordTag[];
  moments: PolaroidMoment[];
  timeline: TimelineNode[];
  quiz: QuizQuestion[];
  closingMessage: string;
  createdAt: string;
  interactionInsight?: InteractionInsight;
  coupon?: GiftCoupon;
  lockHint?: string;
  lockAnswer?: string;
  toneStyle?: ToneStyle;
  themePalette?: GiftThemePalette;
  lifeClues?: string[];
  candidateQuotes?: CandidateQuote[];
}

export interface PresetStory {
  id: string;
  emoji: string;
  cardTitle: string;
  pairLabel: string;
  relationLabel: string;
  teaser: string;
  rawChatText: string;
  gift: GiftData;
}

export interface AiConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}
