import { NextRequest, NextResponse } from 'next/server';
import { vocabularyN5 } from '@/data/vocabulary-n5';
import { JLPTLevel, VocabQuizMode, VocabularyQuizQuestion, VocabularyWord } from '@/lib/types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateVocabQuiz(
  pool: VocabularyWord[],
  mode: VocabQuizMode,
  count: number,
  optionCount: number,
): VocabularyQuizQuestion[] {
  if (pool.length < optionCount) return [];

  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));

  return selected.map((word) => {
    const correctAnswer = mode === 'jp-to-id' ? word.indonesian : word.japanese;
    const allOptions = pool
      .filter((w) => w.id !== word.id)
      .map((w) => (mode === 'jp-to-id' ? w.indonesian : w.japanese));

    const wrongOptions = shuffle(allOptions).slice(0, optionCount - 1);

    return {
      word,
      mode,
      options: shuffle([correctAnswer, ...wrongOptions]),
      correctAnswer,
    };
  });
}

const DATA_BY_LEVEL: Record<JLPTLevel, VocabularyWord[]> = {
  N5: vocabularyN5,
  N4: [],
  N3: [],
  N2: [],
  N1: [],
};

export async function GET(req: NextRequest) {
  const level      = (req.nextUrl.searchParams.get('level')       ?? 'N5')      as JLPTLevel;
  const mode       = (req.nextUrl.searchParams.get('mode')        ?? 'jp-to-id') as VocabQuizMode;
  const count      = parseInt(req.nextUrl.searchParams.get('count')       ?? '10', 10);
  const optionCount = parseInt(req.nextUrl.searchParams.get('options')    ?? '4',  10);

  const pool      = DATA_BY_LEVEL[level] ?? vocabularyN5;
  const questions = generateVocabQuiz(pool, mode, count, optionCount);
  return NextResponse.json({ questions });
}
