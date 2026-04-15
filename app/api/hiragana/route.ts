import { NextResponse } from 'next/server';
import { hiraganaData } from '@/data/hiragana';

export async function GET() {
  return NextResponse.json({ data: hiraganaData });
}
