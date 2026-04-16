'use client';

import { useState } from 'react';
import type { JLPTLevel, KanjiQuizConfig, KanjiQuizType } from '@/lib/types';

interface Props {
  defaultConfig: KanjiQuizConfig;
  onStart: (config: KanjiQuizConfig) => void;
}

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
const QUIZ_TYPES: { id: KanjiQuizType; label: string; desc: string }[] = [
  { id: 'meaning', label: 'Arti',    desc: 'Lihat kanji, tebak artinya dalam bahasa Indonesia' },
  { id: 'onyomi',  label: 'On-yomi', desc: 'Lihat kanji, tebak bacaan on-yomi (Cina)' },
  { id: 'kunyomi', label: 'Kun-yomi',desc: 'Lihat kanji, tebak bacaan kun-yomi (Jepang asli)' },
];

export default function KanjiQuizConfig({ defaultConfig, onStart }: Props) {
  const [cfg, setCfg] = useState<KanjiQuizConfig>(defaultConfig);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Level JLPT</h3>
        <div className="flex gap-2 flex-wrap">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              onClick={() => setCfg((c) => ({ ...c, level: lv }))}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                cfg.level === lv
                  ? 'bg-orange-600 border-orange-600 text-white'
                  : 'border-gray-300 text-gray-600 hover:border-orange-400'
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Tipe Quiz</h3>
        <div className="space-y-2">
          {QUIZ_TYPES.map((qt) => (
            <label key={qt.id} className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="quizType"
                value={qt.id}
                checked={cfg.type === qt.id}
                onChange={() => setCfg((c) => ({ ...c, type: qt.id }))}
                className="mt-0.5 accent-orange-600"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">{qt.label}</p>
                <p className="text-xs text-gray-500">{qt.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1 block">
            Jumlah Soal: {cfg.questionCount}
          </label>
          <input
            type="range" min={5} max={25} step={5}
            value={cfg.questionCount}
            onChange={(e) => setCfg((c) => ({ ...c, questionCount: Number(e.target.value) }))}
            className="w-full accent-orange-600"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1 block">
            Pilihan: {cfg.optionCount}
          </label>
          <input
            type="range" min={2} max={6} step={1}
            value={cfg.optionCount}
            onChange={(e) => setCfg((c) => ({ ...c, optionCount: Number(e.target.value) }))}
            className="w-full accent-orange-600"
          />
        </div>
      </div>

      <button
        onClick={() => onStart(cfg)}
        className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl transition-colors"
      >
        Mulai Quiz
      </button>
    </div>
  );
}
