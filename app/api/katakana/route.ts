import { NextResponse } from 'next/server';
import { katakanaData } from '@/data/katakana';

export async function GET() {
  return NextResponse.json({ data: katakanaData });
}
