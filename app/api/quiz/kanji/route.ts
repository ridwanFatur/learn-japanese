import { NextRequest, NextResponse } from 'next/server';
import { kanjiN5 } from '@/data/kanji-n5';
import { JLPTLevel, KanjiEntry, KanjiQuizQuestion, KanjiQuizType } from '@/lib/types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateKanjiQuiz(
  pool: KanjiEntry[],
  type: KanjiQuizType,
  count: number,
  optionCount: number,
): KanjiQuizQuestion[] {
  if (pool.length < optionCount) return [];

  const getAnswer = (k: KanjiEntry): string => {
    if (type === 'meaning')  return k.indonesian.join(', ');
    if (type === 'onyomi')   return k.onyomi.length  ? k.onyomi.join('、')  : '—';
    return k.kunyomi.length ? k.kunyomi.join('、') : '—';
  };

  const eligible = pool.filter((k) => {
    if (type === 'onyomi')  return k.onyomi.length  > 0;
    if (type === 'kunyomi') return k.kunyomi.length > 0;
    return true;
  });

  if (eligible.length < optionCount) return [];

  const selected = shuffle(eligible).slice(0, Math.min(count, eligible.length));

  return selected.map((kanji) => {
    const correctAnswer = getAnswer(kanji);
    const wrongOptions  = shuffle(
      eligible
        .filter((k) => k.id !== kanji.id)
        .map(getAnswer)
        .filter((a) => a !== correctAnswer),
    ).slice(0, optionCount - 1);

    return {
      kanji,
      type,
      options: shuffle([correctAnswer, ...wrongOptions]),
      correctAnswer,
    };
  });
}

const DATA_BY_LEVEL: Record<JLPTLevel, KanjiEntry[]> = {
  N5: kanjiN5,
  N4: [],
  N3: [],
  N2: [],
  N1: [],
};

export async function GET(req: NextRequest) {
  const level       = (req.nextUrl.searchParams.get('level')   ?? 'N5')       as JLPTLevel;
  const type        = (req.nextUrl.searchParams.get('type')    ?? 'meaning')  as KanjiQuizType;
  const count       = parseInt(req.nextUrl.searchParams.get('count')   ?? '10', 10);
  const optionCount = parseInt(req.nextUrl.searchParams.get('options') ?? '4',  10);

  const pool      = DATA_BY_LEVEL[level] ?? kanjiN5;
  const questions = generateKanjiQuiz(pool, type, count, optionCount);
  return NextResponse.json({ questions });
}
