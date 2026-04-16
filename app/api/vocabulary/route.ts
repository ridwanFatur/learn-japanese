import { NextRequest, NextResponse } from 'next/server';
import { vocabularyN5 } from '@/data/vocabulary-n5';
import { JLPTLevel } from '@/lib/types';

const DATA_BY_LEVEL: Record<JLPTLevel, typeof vocabularyN5> = {
  N5: vocabularyN5,
  N4: [],
  N3: [],
  N2: [],
  N1: [],
};

export async function GET(req: NextRequest) {
  const level = (req.nextUrl.searchParams.get('level') ?? 'N5') as JLPTLevel;
  const data = DATA_BY_LEVEL[level] ?? vocabularyN5;
  return NextResponse.json({ data, level });
}
