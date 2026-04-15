import { NextRequest, NextResponse } from 'next/server';
import { hiraganaData } from '@/data/hiragana';
import { katakanaData } from '@/data/katakana';
import { generateQuizQuestions } from '@/lib/helpers';
import { KanaCharacter, KanaType } from '@/lib/types';

export async function GET(req: NextRequest) {
  const params           = req.nextUrl.searchParams;
  const kanaTypes        = (params.get('kanaTypes') ?? 'hiragana').split(',') as KanaType[];
  const selectedRows     = (params.get('rows')      ?? '').split(',').filter(Boolean);
  const optionCount      = Math.min(8,   Math.max(2, parseInt(params.get('optionCount')      ?? '4',  10)));
  const questionCount    = Math.min(100, Math.max(1, parseInt(params.get('questionCount')    ?? '5',  10)));
  const charsPerQuestion = Math.min(8,   Math.max(1, parseInt(params.get('charsPerQuestion') ?? '1',  10)));

  let pool: KanaCharacter[] = [];
  if (kanaTypes.includes('hiragana')) pool = [...pool, ...hiraganaData];
  if (kanaTypes.includes('katakana')) pool = [...pool, ...katakanaData];

  // Filter by selected rows (each row implies its own category)
  pool = pool.filter((c) => selectedRows.includes(c.row) && c.quizzable);

  const questions = generateQuizQuestions(pool, questionCount, optionCount, charsPerQuestion);
  return NextResponse.json({ questions });
}
