'use client';

import { useState } from 'react';
import type { JLPTLevel, VocabQuizMode, VocabularyQuizConfig } from '@/lib/types';

interface Props {
  defaultConfig: VocabularyQuizConfig;
  onStart: (config: VocabularyQuizConfig) => void;
}

const LEVELS: JLPTLevel[]         = ['N5', 'N4', 'N3', 'N2', 'N1'];
const MODES: { id: VocabQuizMode; label: string; desc: string }[] = [
  { id: 'jp-to-id', label: 'Jepang → Indonesia', desc: 'Lihat kata Jepang, pilih arti Indonesia' },
  { id: 'id-to-jp', label: 'Indonesia → Jepang', desc: 'Lihat arti Indonesia, pilih kata Jepang' },
];

export default function VocabularyQuizConfig({ defaultConfig, onStart }: Props) {
  const [cfg, setCfg] = useState<VocabularyQuizConfig>(defaultConfig);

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
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'border-gray-300 text-gray-600 hover:border-emerald-400'
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Mode Quiz</h3>
        <div className="space-y-2">
          {MODES.map((m) => (
            <label key={m.id} className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="mode"
                value={m.id}
                checked={cfg.mode === m.id}
                onChange={() => setCfg((c) => ({ ...c, mode: m.id }))}
                className="mt-0.5 accent-emerald-600"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">{m.label}</p>
                <p className="text-xs text-gray-500">{m.desc}</p>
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
            type="range" min={5} max={40} step={5}
            value={cfg.questionCount}
            onChange={(e) => setCfg((c) => ({ ...c, questionCount: Number(e.target.value) }))}
            className="w-full accent-emerald-600"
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
            className="w-full accent-emerald-600"
          />
        </div>
      </div>

      <button
        onClick={() => onStart(cfg)}
        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors"
      >
        Mulai Quiz
      </button>
    </div>
  );
}
