'use client';

import { useEffect, useState } from 'react';
import type { JLPTLevel, VocabularyQuizConfig, VocabularyWord } from '@/lib/types';
import VocabularyFlashcard from './components/VocabularyFlashcard';
import VocabularyQuiz from './components/VocabularyQuiz';
import VocabularyQuizConfigPanel from './components/VocabularyQuizConfig';
import { useVocabularyQuiz } from './hooks/useVocabularyQuiz';

type Tab = 'flashcards' | 'quiz';

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

const DEFAULT_CONFIG: VocabularyQuizConfig = {
  level:         'N5',
  mode:          'jp-to-id',
  questionCount: 10,
  optionCount:   4,
};

export default function VocabularyPage() {
  const [activeTab,  setActiveTab]  = useState<Tab>('flashcards');
  const [activeLevel, setActiveLevel] = useState<JLPTLevel>('N5');
  const [words,      setWords]      = useState<VocabularyWord[]>([]);
  const [filter,     setFilter]     = useState<string>('all');

  const { phase, quizState, startQuiz, selectAnswer, nextQuestion, backToConfig } =
    useVocabularyQuiz(DEFAULT_CONFIG);

  useEffect(() => {
    fetch(`/api/vocabulary?level=${activeLevel}`)
      .then((r) => r.json())
      .then(({ data }: { data: VocabularyWord[] }) => setWords(data));
  }, [activeLevel]);

  const partOfSpeechOptions = ['all', ...Array.from(new Set(words.map((w) => w.partOfSpeech)))];
  const filteredWords = filter === 'all' ? words : words.filter((w) => w.partOfSpeech === filter);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'quiz',       label: 'Quiz'        },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <span className="text-4xl">語</span>
          Kosakata
        </h1>
        <p className="mt-1 text-gray-500">
          Pelajari kosakata bahasa Jepang berdasarkan level JLPT — N5 hingga N1.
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
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-gray-300 text-gray-500 hover:border-emerald-400'
            }`}
          >
            {lv}
          </button>
        ))}
        <span className="ml-auto text-sm text-gray-400 self-center">
          {words.length} kata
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
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Flashcards ── */}
      {activeTab === 'flashcards' && (
        <div className="space-y-4">
          {/* Part-of-speech filter */}
          <div className="flex gap-2 flex-wrap">
            {partOfSpeechOptions.map((pos) => (
              <button
                key={pos}
                onClick={() => setFilter(pos)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all capitalize ${
                  filter === pos
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            Klik kartu untuk melihat artinya. Menampilkan {filteredWords.length} kata.
          </p>

          {filteredWords.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              Belum ada data untuk level {activeLevel}.
            </div>
          ) : (
            <div className="flex flex-wrap gap-4">
              {filteredWords.map((word) => (
                <VocabularyFlashcard key={word.id} word={word} />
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
              <VocabularyQuizConfigPanel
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
              <VocabularyQuiz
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
