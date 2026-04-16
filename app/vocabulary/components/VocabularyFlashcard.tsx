'use client';

import { useState } from 'react';
import { VocabularyWord } from '@/lib/types';

interface Props {
  word: VocabularyWord;
}

export default function VocabularyFlashcard({ word }: Props) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className="relative w-44 h-32 cursor-pointer select-none"
      style={{ perspective: '1000px' }}
      onClick={() => setFlipped((f) => !f)}
    >
      <div
        className="w-full h-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front — Japanese + reading */}
        <div
          className="absolute inset-0 bg-white border-2 border-emerald-200 rounded-2xl flex flex-col items-center justify-center gap-1 shadow-sm hover:border-emerald-400 transition-colors"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <span className="text-3xl font-bold text-emerald-700">{word.japanese}</span>
          <span className="text-sm text-emerald-500">{word.reading}</span>
          <span className="text-xs text-gray-400 capitalize">{word.partOfSpeech}</span>
        </div>

        {/* Back — Indonesian meaning */}
        <div
          className="absolute inset-0 bg-emerald-600 border-2 border-emerald-600 rounded-2xl flex flex-col items-center justify-center gap-1 shadow-sm"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <span className="text-lg font-bold text-white text-center px-3 leading-tight">
            {word.indonesian}
          </span>
          <span className="text-xs text-emerald-200">{word.romaji}</span>
        </div>
      </div>
    </div>
  );
}
