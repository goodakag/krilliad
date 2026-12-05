export type TierId =
  | 'plankton'
  | 'tooclever'
  | 'schooler'
  | 'rare'
  | 'deepcut'
  | 'krillion';

export type GamePolarity = 'krilliad' | 'daillirk';

export type GameMode = 'endless' | 'blitz' | 'marathon' | 'daily';

export type GamePhase = 'intro' | 'preview' | 'answering' | 'feedback' | 'done';

export interface AnswerEntry {
  display: string;
  tier: TierId;
  aliases?: string[];
  quip?: string;
}

export interface PromptItem {
  id: string;
  text: string;
  category: string;
  answers: AnswerEntry[];
  source: 'curated' | 'procedural';
}

export interface RoundResult {
  promptId: string;
  promptText: string;
  rawAnswer: string;
  answer: string | null;
  displayAnswer: string | null;
  tier: TierId | null;
  score: number;
  quip?: string;
  elapsedMs?: number;
  wikiVerified?: boolean;
}

export type MatchOutcome =
  | { kind: 'match'; entry: AnswerEntry; correctedFrom?: string }
  | { kind: 'correction'; from: string; to: string; entry: AnswerEntry }
  | { kind: 'reject'; reason: string };

export type MascotId =
  | 'krill'
  | 'schooler'
  | 'rare'
  | 'deepcut'
  | 'mantis-shrimp'
  | 'fossil-krill'
  | 'leviathan';

export type PokeAnimation = 'roll' | 'dart' | 'jet' | 'chomp' | 'punch';

export interface MascotCharacter {
  id: MascotId;
  name: string;
  alt: string;
  color: string;
  blub: string;
  poke: PokeAnimation;
  pokeMs: number;
  unlockDesc: string;
  unlockDives: number;
}

export interface UserPreferences {
  colorblindMode: boolean;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  clearRejectedEntry: boolean;
  answerCorrections: boolean;
  liveEncyclopedia: boolean;
  shareLink: boolean;
  muted: boolean;
  character: MascotId;
  unlockAllBuddies: boolean;
  /** Optional Advanced: AI / Kev decision model (OpenRouter/OpenAI/Gemini key or Kev server) */
  kevEnabled: boolean;
  kevEndpoint: string;
  kevApiKey: string;
  kevModel: string;
}

export interface CompletedDive {
  id: string;
  polarity?: GamePolarity;
  mode: GameMode;
  gameNumber: number;
  dateStr?: string;
  score: number;
  depth: number;
  rounds: number;
  results: RoundResult[];
  completedAt: number;
}

export interface PlungePayload {
  answerText: string;
  tier: TierId | null;
  points: number;
  newScore: number;
  sub: string;
  polarity?: GamePolarity;
}
