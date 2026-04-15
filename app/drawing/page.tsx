'use client';

import { useEffect, useState } from 'react';
import DrawingCanvas from './components/DrawingCanvas';
import { KanaCharacter, KanaType } from '@/lib/types';

export default function DrawingPage() {
  const [kanaType, setKanaType] = useState<KanaType>('hiragana');
  const [characters, setCharacters] = useState<KanaCharacter[]>([]);
  const [selected, setSelected] = useState<KanaCharacter | null>(null);
  const [canvasKey, setCanvasKey] = useState(0); // remount canvas on char change

  useEffect(() => {
    const url = kanaType === 'hiragana' ? '/api/hiragana' : '/api/katakana';
    fetch(url)
      .then((r) => r.json())
      .then(({ data }: { data: KanaCharacter[] }) => {
        setCharacters(data);
        setSelected(data[0] ?? null);
        setCanvasKey((k) => k + 1);
      });
  }, [kanaType]);

  const handleSelect = (char: KanaCharacter) => {
    setSelected(char);
    setCanvasKey((k) => k + 1);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <span className="text-4xl">書</span>
          Drawing Practice
        </h1>
        <p className="mt-1 text-gray-500">
          Practice writing kana characters freehand. Use the guide as a reference.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left panel — character selector */}
        <div className="space-y-5">
          {/* Kana type toggle */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
            {(['hiragana', 'katakana'] as KanaType[]).map((type) => (
              <button
                key={type}
                onClick={() => setKanaType(type)}
                className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                  kanaType === type
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Current character info */}
          {selected && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 flex items-center gap-6">
              <span className="text-7xl font-medium text-indigo-700">{selected.character}</span>
              <div>
                <p className="text-2xl font-bold text-indigo-800">{selected.romaji}</p>
                <p className="text-sm text-indigo-500 mt-1">
                  {kanaType === 'hiragana' ? 'Katakana' : 'Hiragana'}:{' '}
                  <span className="font-semibold text-indigo-700">
                    {kanaType === 'hiragana' ? selected.katakana : selected.hiragana}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Character grid */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
              Select a character
            </p>
            <div className="flex flex-wrap gap-2">
              {characters.map((char) => (
                <button
                  key={char.id}
                  onClick={() => handleSelect(char)}
                  className={`w-10 h-10 rounded-lg text-xl border font-medium transition-all ${
                    selected?.id === char.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50'
                  }`}
                  title={char.romaji}
                >
                  {char.character}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel — drawing canvas */}
        <div>
          {selected && (
            <DrawingCanvas
              key={canvasKey}
              referenceCharacter={selected.character}
            />
          )}
        </div>
      </div>
    </div>
  );
}
