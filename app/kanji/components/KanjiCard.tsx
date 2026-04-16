'use client';

import { useState } from 'react';
import { KanjiEntry } from '@/lib/types';

interface Props {
  kanji: KanjiEntry;
}

export default function KanjiCard({ kanji }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="bg-white border-2 border-gray-200 rounded-2xl p-5 cursor-pointer hover:border-orange-300 transition-all shadow-sm"
      onClick={() => setExpanded((e) => !e)}
    >
      {/* Top row: kanji + stroke count + meanings */}
      <div className="flex items-start gap-4">
        <span className="text-5xl font-bold text-orange-600 leading-none">{kanji.kanji}</span>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-900 text-sm leading-snug">
            {kanji.indonesian.join(', ')}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">{kanji.meanings.join(', ')}</p>
          <p className="text-xs text-gray-400 mt-1">{kanji.strokeCount} stroke · {kanji.level}</p>
        </div>
      </div>

      {/* Readings */}
      <div className="mt-3 flex gap-4 text-xs">
        {kanji.onyomi.length > 0 && (
          <div>
            <span className="text-orange-500 font-semibold">音読み </span>
            <span className="text-gray-700">{kanji.onyomi.join('、')}</span>
          </div>
        )}
        {kanji.kunyomi.length > 0 && (
          <div>
            <span className="text-blue-500 font-semibold">訓読み </span>
            <span className="text-gray-700">{kanji.kunyomi.join('、')}</span>
          </div>
        )}
      </div>

      {/* Examples — expanded */}
      {expanded && kanji.examples.length > 0 && (
        <div className="mt-4 border-t border-gray-100 pt-3 space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Contoh</p>
          {kanji.examples.map((ex, i) => (
            <div key={i} className="flex items-baseline gap-2">
              <span className="font-bold text-sm text-gray-800">{ex.word}</span>
              <span className="text-xs text-gray-500">({ex.reading})</span>
              <span className="text-xs text-orange-600 ml-auto">{ex.meaning}</span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-3 text-right">
        {expanded ? 'Klik untuk tutup' : 'Klik untuk lihat contoh'}
      </p>
    </div>
  );
}
