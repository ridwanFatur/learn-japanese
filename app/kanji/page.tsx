'use client';

import { useEffect, useState } from 'react';
import type { JLPTLevel, KanjiEntry, KanjiQuizConfig } from '@/lib/types';
import KanjiCard from './components/KanjiCard';
import KanjiQuiz from './components/KanjiQuiz';
import KanjiQuizConfigPanel from './components/KanjiQuizConfig';
import { useKanjiQuiz } from './hooks/useKanjiQuiz';

type Tab = 'browse' | 'quiz';

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

const DEFAULT_CONFIG: KanjiQuizConfig = {
  level:         'N5',
  type:          'meaning',
  questionCount: 10,
  optionCount:   4,
};

export default function KanjiPage() {
  const [activeTab,   setActiveTab]   = useState<Tab>('browse');
  const [activeLevel, setActiveLevel] = useState<JLPTLevel>('N5');
  const [kanjiList,   setKanjiList]   = useState<KanjiEntry[]>([]);
  const [search,      setSearch]      = useState('');

  const { phase, quizState, startQuiz, selectAnswer, nextQuestion, backToConfig } =
    useKanjiQuiz(DEFAULT_CONFIG);

  useEffect(() => {
    fetch(`/api/kanji?level=${activeLevel}`)
      .then((r) => r.json())
      .then(({ data }: { data: KanjiEntry[] }) => setKanjiList(data));
  }, [activeLevel]);

  const filteredKanji = search.trim()
    ? kanjiList.filter((k) =>
        k.kanji.includes(search) ||
        k.indonesian.some((m) => m.toLowerCase().includes(search.toLowerCase())) ||
        k.meanings.some((m) => m.toLowerCase().includes(search.toLowerCase())) ||
        k.onyomi.some((r) => r.includes(search)) ||
        k.kunyomi.some((r) => r.includes(search)),
      )
    : kanjiList;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'browse', label: 'Browse' },
    { id: 'quiz',   label: 'Quiz'   },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <span className="text-4xl">漢</span>
          Kanji
        </h1>
        <p className="mt-1 text-gray-500">
          Pelajari kanji beserta cara baca on-yomi, kun-yomi, dan artinya — dikelompokkan per level JLPT.
        </p>
      </div>

      {/* Level selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {LEVELS.map((lv) => (
          <button
            key={lv}
            onClick={() => setActiveLevel(lv)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
              activeLevel === lv
                ? 'bg-orange-600 border-orange-600 text-white'
                : 'border-gray-300 text-gray-500 hover:border-orange-400'
            }`}
          >
            {lv}
          </button>
        ))}
        <span className="ml-auto text-sm text-gray-400 self-center">
          {kanjiList.length} kanji
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-8">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Browse ── */}
      {activeTab === 'browse' && (
        <div className="space-y-4">
          {/* Search */}
          <input
            type="text"
            placeholder="Cari kanji, arti, atau cara baca…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-orange-400"
          />

          {filteredKanji.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              {kanjiList.length === 0
                ? `Belum ada data untuk level ${activeLevel}.`
                : 'Tidak ada kanji yang cocok.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredKanji.map((k) => (
                <KanjiCard key={k.id} kanji={k} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Quiz ── */}
      {activeTab === 'quiz' && (
        <div className="max-w-lg mx-auto">
          {phase === 'config' && (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
              <h2 className="text-lg font-bold text-gray-800 mb-6">Konfigurasi Quiz</h2>
              <KanjiQuizConfigPanel
                defaultConfig={{ ...DEFAULT_CONFIG, level: activeLevel }}
                onStart={startQuiz}
              />
            </div>
          )}

          {phase === 'loading' && (
            <div className="flex items-center justify-center h-64 text-gray-400">
              Menyiapkan soal…
            </div>
          )}

          {(phase === 'playing' || phase === 'finished') && (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
              <KanjiQuiz
                state={quizState}
                onSelectAnswer={selectAnswer}
                onNext={nextQuestion}
                onRestart={() => backToConfig()}
                onBack={backToConfig}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
