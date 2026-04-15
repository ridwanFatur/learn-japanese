import { KanaCharacter, KanaCategory, QuizQuestion } from './types';

// ─── Gojuuon constants ────────────────────────────────────────────────────────

export const GOJUUON_ROW_ORDER = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa', 'n'];
export const GOJUUON_COLUMNS   = ['a', 'i', 'u', 'e', 'o'];

export const GOJUUON_ROW_LABELS: Record<string, string> = {
  a: 'A', ka: 'KA', sa: 'SA', ta: 'TA', na: 'NA',
  ha: 'HA', ma: 'MA', ya: 'YA', ra: 'RA', wa: 'WA', n: 'N',
};

// ─── Dakuon constants ─────────────────────────────────────────────────────────

export const DAKUON_ROW_ORDER  = ['ga', 'za', 'da', 'ba'];
export const DAKUON_ROW_LABELS: Record<string, string> = {
  ga: 'GA', za: 'ZA', da: 'DA', ba: 'BA',
};

// ─── Handakuon constants ──────────────────────────────────────────────────────

export const HANDAKUON_ROW_ORDER  = ['pa'];
export const HANDAKUON_ROW_LABELS: Record<string, string> = { pa: 'PA' };

// ─── Yōon constants ───────────────────────────────────────────────────────────

export const YOUON_ROW_ORDER = [
  'ki', 'shi', 'chi', 'ni', 'hi', 'mi', 'ri',   // gojuuon base
  'gi', 'ji', 'bi', 'pi',                         // dakuon/handakuon base
];
export const YOUON_COLUMNS = ['ya', 'yu', 'yo'];

/** Base character info for each yōon row, shown as the row header */
export const YOUON_ROW_META: Record<string, { hiragana: string; katakana: string; romaji: string }> = {
  ki:  { hiragana: 'き', katakana: 'キ', romaji: 'ki'  },
  shi: { hiragana: 'し', katakana: 'シ', romaji: 'shi' },
  chi: { hiragana: 'ち', katakana: 'チ', romaji: 'chi' },
  ni:  { hiragana: 'に', katakana: 'ニ', romaji: 'ni'  },
  hi:  { hiragana: 'ひ', katakana: 'ヒ', romaji: 'hi'  },
  mi:  { hiragana: 'み', katakana: 'ミ', romaji: 'mi'  },
  ri:  { hiragana: 'り', katakana: 'リ', romaji: 'ri'  },
  gi:  { hiragana: 'ぎ', katakana: 'ギ', romaji: 'gi'  },
  ji:  { hiragana: 'じ', katakana: 'ジ', romaji: 'ji'  },
  bi:  { hiragana: 'び', katakana: 'ビ', romaji: 'bi'  },
  pi:  { hiragana: 'ぴ', katakana: 'ピ', romaji: 'pi'  },
};

// ─── Row metadata (used by QuizConfig row-selection UI) ──────────────────────

export interface RowMeta {
  row: string;
  label: string;
  category: KanaCategory;
}

/** Ordered list of every quizzable row across all categories. */
export const ALL_ROWS_META: RowMeta[] = [
  // Gojuuon
  { row: 'a',   label: 'A',   category: 'gojuuon'   },
  { row: 'ka',  label: 'KA',  category: 'gojuuon'   },
  { row: 'sa',  label: 'SA',  category: 'gojuuon'   },
  { row: 'ta',  label: 'TA',  category: 'gojuuon'   },
  { row: 'na',  label: 'NA',  category: 'gojuuon'   },
  { row: 'ha',  label: 'HA',  category: 'gojuuon'   },
  { row: 'ma',  label: 'MA',  category: 'gojuuon'   },
  { row: 'ya',  label: 'YA',  category: 'gojuuon'   },
  { row: 'ra',  label: 'RA',  category: 'gojuuon'   },
  { row: 'wa',  label: 'WA',  category: 'gojuuon'   },
  { row: 'n',   label: 'N',   category: 'gojuuon'   },
  // Dakuon
  { row: 'ga',  label: 'GA',  category: 'dakuon'    },
  { row: 'za',  label: 'ZA',  category: 'dakuon'    },
  { row: 'da',  label: 'DA',  category: 'dakuon'    },
  { row: 'ba',  label: 'BA',  category: 'dakuon'    },
  // Handakuon
  { row: 'pa',  label: 'PA',  category: 'handakuon' },
  // Yōon
  { row: 'ki',  label: 'KI',  category: 'youon'     },
  { row: 'shi', label: 'SHI', category: 'youon'     },
  { row: 'chi', label: 'CHI', category: 'youon'     },
  { row: 'ni',  label: 'NI',  category: 'youon'     },
  { row: 'hi',  label: 'HI',  category: 'youon'     },
  { row: 'mi',  label: 'MI',  category: 'youon'     },
  { row: 'ri',  label: 'RI',  category: 'youon'     },
  { row: 'gi',  label: 'GI',  category: 'youon'     },
  { row: 'ji',  label: 'JI',  category: 'youon'     },
  { row: 'bi',  label: 'BI',  category: 'youon'     },
  { row: 'pi',  label: 'PI',  category: 'youon'     },
];

// ─── Category metadata (used by QuizConfig UI) ───────────────────────────────

export const CATEGORY_META: Record<KanaCategory, { label: string; desc: string; example: string }> = {
  gojuuon:   { label: 'Gojuuon',   desc: 'Basic 46 characters',      example: 'あ か さ た な' },
  dakuon:    { label: 'Dakuon',    desc: 'Voiced consonants',         example: 'が ざ だ ば' },
  handakuon: { label: 'Handakuon', desc: 'Semi-voiced (P-row)',       example: 'ぱ ぴ ぷ ぺ ぽ' },
  youon:     { label: 'Yōon',      desc: 'Combination sounds',        example: 'きゃ しゅ ちょ' },
  sokuon:    { label: 'Sokuon',    desc: 'Double-consonant marker',   example: 'っ / ッ' },
};

// ─── Utilities ────────────────────────────────────────────────────────────────

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getCharacterAtPosition(
  characters: KanaCharacter[],
  row: string,
  column: string,
): KanaCharacter | undefined {
  return characters.find((c) => c.row === row && c.column === column);
}

/** Separator used between romaji values in multi-character answer options. */
export const MULTI_CHAR_SEP = ' · ';

/**
 * Generate quiz questions from a pool of characters.
 *
 * @param pool            Characters to draw questions from.
 * @param count           Number of questions to generate.
 * @param optionCount     Number of answer choices per question (2–8).
 * @param charsPerQuestion Characters displayed per question (1–8).
 */
export function generateQuizQuestions(
  pool: KanaCharacter[],
  count: number,
  optionCount = 4,
  charsPerQuestion = 1,
): QuizQuestion[] {
  const quizzable = pool.filter((c) => c.quizzable);
  if (quizzable.length === 0 || quizzable.length < charsPerQuestion) return [];

  // ── Single-character questions (original behaviour) ───────────────────────
  if (charsPerQuestion === 1) {
    const allRomaji      = [...new Set(quizzable.map((c) => c.romaji))];
    const selected       = shuffle([...quizzable]).slice(0, Math.min(count, quizzable.length));
    const clampedOptions = Math.min(optionCount, allRomaji.length);

    return selected.map((char) => {
      const wrongOptions = shuffle(
        allRomaji.filter((r) => r !== char.romaji),
      ).slice(0, clampedOptions - 1);

      return {
        characters: [char],
        options: shuffle([char.romaji, ...wrongOptions]),
        correctAnswer: char.romaji,
      };
    });
  }

  // ── Multi-character questions ─────────────────────────────────────────────
  const questions: QuizQuestion[] = [];

  for (let q = 0; q < count; q++) {
    const correctChars  = shuffle([...quizzable]).slice(0, charsPerQuestion);
    const correctAnswer = correctChars.map((c) => c.romaji).join(MULTI_CHAR_SEP);

    // Generate distinct wrong options (best-effort with a safety cap on attempts).
    const wrongSet  = new Set<string>();
    let   attempts  = 0;
    const maxTries  = 300;

    while (wrongSet.size < optionCount - 1 && attempts < maxTries) {
      attempts++;
      const wrongChars = shuffle([...quizzable]).slice(0, charsPerQuestion);
      const wrongCombo = wrongChars.map((c) => c.romaji).join(MULTI_CHAR_SEP);
      if (wrongCombo !== correctAnswer) wrongSet.add(wrongCombo);
    }

    questions.push({
      characters:    correctChars,
      options:       shuffle([correctAnswer, ...Array.from(wrongSet)]),
      correctAnswer,
    });
  }

  return questions;
}
