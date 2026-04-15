'use client';

import { useState } from 'react';
import { KanaCharacter } from '@/lib/types';

interface Props {
  character: KanaCharacter;
  showEquivalent?: boolean; // show hiragana↔katakana equivalent on back
}

export default function CharacterCard({ character, showEquivalent = false }: Props) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className="w-28 h-36 cursor-pointer"
      style={{ perspective: '800px' }}
      onClick={() => setFlipped((f) => !f)}
    >
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-200 shadow-sm"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <span className="text-5xl font-medium text-gray-800">{character.character}</span>
          <span className="mt-2 text-xs text-gray-400">tap to reveal</span>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-600 rounded-2xl shadow-sm gap-1"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <span className="text-3xl font-bold text-white">{character.romaji}</span>
          {showEquivalent && (
            <span className="text-lg text-indigo-200">
              {character.hiragana !== character.character
                ? character.hiragana
                : character.katakana}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
