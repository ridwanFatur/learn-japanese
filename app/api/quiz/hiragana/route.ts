import { NextRequest, NextResponse } from 'next/server';
import { hiraganaData } from '@/data/hiragana';
import { generateQuizQuestions } from '@/lib/helpers';

export async function GET(req: NextRequest) {
  const count = parseInt(req.nextUrl.searchParams.get('count') ?? '10', 10);
  const questions = generateQuizQuestions(hiraganaData, count);
  return NextResponse.json({ questions });
}
