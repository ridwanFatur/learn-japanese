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
  character: KanaCharacter;
  options: string[];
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
  optionCount: number;    // 2–8
  questionCount: number;  // 1–7
  timeLimit: number | null; // seconds; null = no limit
}
