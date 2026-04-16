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

// ─── Vocabulary types ─────────────────────────────────────────────────────────

export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type VocabQuizMode = 'jp-to-id' | 'id-to-jp';

export interface VocabularyWord {
  id: string;
  japanese: string;        // e.g. "食べる"
  reading: string;         // hiragana reading, e.g. "たべる"
  romaji: string;          // e.g. "taberu"
  indonesian: string;      // e.g. "makan"
  partOfSpeech: string;    // e.g. "verb", "noun", "adjective"
  level: JLPTLevel;
}

export interface VocabularyQuizQuestion {
  word: VocabularyWord;
  mode: VocabQuizMode;
  options: string[];
  correctAnswer: string;
}

export interface VocabularyQuizState {
  questions: VocabularyQuizQuestion[];
  currentIndex: number;
  score: number;
  selectedAnswer: string | null;
  isAnswered: boolean;
  isFinished: boolean;
}

export interface VocabularyQuizConfig {
  level: JLPTLevel;
  mode: VocabQuizMode;
  questionCount: number;
  optionCount: number;
}

// ─── Kanji types ──────────────────────────────────────────────────────────────

export interface KanjiExample {
  word: string;       // e.g. "食べ物"
  reading: string;    // e.g. "たべもの"
  meaning: string;    // e.g. "makanan"
}

export interface KanjiEntry {
  id: string;
  kanji: string;           // e.g. "食"
  onyomi: string[];        // e.g. ["ショク", "ジキ"]
  kunyomi: string[];       // e.g. ["た.べる", "く.う"]
  meanings: string[];      // English meanings, e.g. ["eat", "food"]
  indonesian: string[];    // Indonesian meanings, e.g. ["makan", "makanan"]
  level: JLPTLevel;
  strokeCount: number;
  examples: KanjiExample[];
}

export type KanjiQuizType = 'meaning' | 'onyomi' | 'kunyomi';

export interface KanjiQuizQuestion {
  kanji: KanjiEntry;
  type: KanjiQuizType;
  options: string[];
  correctAnswer: string;
}

export interface KanjiQuizState {
  questions: KanjiQuizQuestion[];
  currentIndex: number;
  score: number;
  selectedAnswer: string | null;
  isAnswered: boolean;
  isFinished: boolean;
}

export interface KanjiQuizConfig {
  level: JLPTLevel;
  type: KanjiQuizType;
  questionCount: number;
  optionCount: number;
}
