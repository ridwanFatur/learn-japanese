export type KanaCategory = 'gojuuon' | 'dakuon' | 'handakuon' | 'youon' | 'sokuon';
export type KanaType = 'hiragana' | 'katakana';

export interface KanaCharacter {
  id: string;
  character: string;
  romaji: string;
  category: KanaCategory;
  /** Row key — meaning depends on category (e.g. 'ka', 'ga', 'ki' for yōon, 'sokuon') */
  row: string;
  /** Column key — 'a'|'i'|'u'|'e'|'o' for gojuuon/dakuon/handakuon, 'ya'|'yu'|'yo' for yōon, null for ん/ン/っ/ッ */
  column: string | null;
  hiragana: string;
  katakana: string;
  quizzable: boolean;
}

export interface QuizQuestion {
  /** One or more characters shown in this question (multi-char mode shows all). */
  characters: KanaCharacter[];
  options: string[];
  /** Romaji for a single char, or "a · ka · sa" joined string for multi-char. */
  correctAnswer: string;
}

export interface QuizState {
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  selectedAnswer: string | null;
  isAnswered: boolean;
  isFinished: boolean;
}

export interface QuizConfig {
  kanaTypes: KanaType[];
  /** Which kana rows (e.g. 'ka', 'ga', 'ki') to draw quiz questions from */
  selectedRows: string[];
  optionCount: number;         // 2–8: number of answer choices shown
  questionCount: number;       // 1–100
  charsPerQuestion: number;    // 1–8: characters shown per question
  timeLimit: number | null;    // seconds; null = no limit (max 3600)
}

// ─── Drawing Test types ───────────────────────────────────────────────────────

export interface StrokeAngle {
  /** 0–359 degrees, clockwise from right (0=→, 90=↓, 135=↙, 45=↘) */
  angle: number;
  /** Tolerance in degrees. Default 60. */
  tolerance: number;
}

export interface CharStrokeData {
  character: string;
  strokes: StrokeAngle[];
}

export interface DrawingTestConfig {
  kanaType: KanaType;
  selectedRows: string[];
  questionCount: 5 | 10 | 20;
  timePerQuestion: null | 15 | 30 | 60;
}

export type StrokePoint = { x: number; y: number };
export type RawStroke = StrokePoint[];

export interface QuestionEvaluation {
  character: KanaCharacter;
  userStrokes: RawStroke[];
  strokeCountCorrect: boolean;
  strokeOrderScore: number;       // 0–1
  shapeSimilarityScore: number;   // 0–1
  totalScore: number;             // 0–100
  passed: boolean;
}

export interface DrawingTestResults {
  config: DrawingTestConfig;
  evaluations: QuestionEvaluation[];
  totalScore: number;
}
