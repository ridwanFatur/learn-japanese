'use client';

import { useEffect, useState } from 'react';
import CharacterChart from '@/components/kana/CharacterChart';
import CharacterCard from '@/components/kana/CharacterCard';
import KanaQuiz from '@/components/kana/KanaQuiz';
import QuizConfig from '@/components/kana/QuizConfig';
import ComparisonView from './components/ComparisonView';
import { useKanaQuiz } from '@/lib/hooks/useKanaQuiz';
import { KanaCharacter, QuizConfig as QuizConfigType } from '@/lib/types';

type Tab = 'chart' | 'cards' | 'comparison' | 'quiz';

const DEFAULT_CONFIG: QuizConfigType = {
  kanaTypes:        ['katakana'],
  selectedRows:     ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa', 'n'],
  optionCount:      4,
  questionCount:    5,
  charsPerQuestion: 1,
  timeLimit:        null,
};

export default function KatakanaPage() {
  const [activeTab,    setActiveTab]    = useState<Tab>('chart');
  const [characters,   setCharacters]   = useState<KanaCharacter[]>([]);
  const [hiraganaChars, setHiraganaChars] = useState<KanaCharacter[]>([]);
  const [selectedChar, setSelectedChar] = useState<KanaCharacter | null>(null);

  const { phase, quizState, timeLeft, startQuiz, selectAnswer, nextQuestion, backToConfig } =
    useKanaQuiz(DEFAULT_CONFIG);

  useEffect(() => {
    fetch('/api/katakana')
      .then((r) => r.json())
      .then(({ data }: { data: KanaCharacter[] }) => setCharacters(data));

    fetch('/api/hiragana')
      .then((r) => r.json())
      .then(({ data }: { data: KanaCharacter[] }) => setHiraganaChars(data));
  }, []);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'chart',      label: 'Chart'       },
    { id: 'cards',      label: 'Flashcards'  },
    { id: 'comparison', label: 'vs Hiragana' },
    { id: 'quiz',       label: 'Quiz'        },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <span className="text-4xl">ア</span>
          Katakana
        </h1>
        <p className="mt-1 text-gray-500">
          Used for foreign loanwords — 46 core characters plus voiced, semi-voiced, and combination sounds.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-8">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-white text-violet-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Chart ── */}
      {activeTab === 'chart' && (
        <div className="space-y-6">
          <CharacterChart
            characters={characters}
            kanaType="katakana"
            onSelect={setSelectedChar}
            highlightedId={selectedChar?.id}
          />

          {selectedChar && (
            <div className="bg-violet-50 border border-violet-100 rounded-2xl p-6 flex items-center gap-8">
              <span className="text-7xl font-medium text-violet-700">{selectedChar.character}</span>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-violet-800">{selectedChar.romaji}</p>
                <p className="text-sm text-violet-500">
                  Hiragana: <span className="font-semibold text-violet-700">{selectedChar.hiragana}</span>
                </p>
                <p className="text-xs text-violet-400 capitalize">
                  Category: {selectedChar.category} · Row: {selectedChar.row.toUpperCase()}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Flashcards ── */}
      {activeTab === 'cards' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Click any card to reveal its reading.</p>
          <div className="flex flex-wrap gap-4">
            {characters.filter((c) => c.quizzable).map((char) => (
              <CharacterCard key={char.id} character={char} showEquivalent />
            ))}
          </div>
        </div>
      )}

      {/* ── Comparison ── */}
      {activeTab === 'comparison' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <p className="text-sm text-gray-500 mb-6">
            Every katakana character shares the same pronunciation as its hiragana counterpart.
          </p>
          <ComparisonView hiraganaChars={hiraganaChars} katakanaChars={characters} />
        </div>
      )}

      {/* ── Quiz ── */}
      {activeTab === 'quiz' && (
        <div className="max-w-lg mx-auto">
          {phase === 'config' && (
            <QuizConfig
              defaultConfig={DEFAULT_CONFIG}
              storageKey="learn-japanese:quiz-katakana"
              onStart={startQuiz}
            />
          )}

          {phase === 'loading' && (
            <div className="flex items-center justify-center h-64 text-gray-400">
              Building your quiz…
            </div>
          )}

          {(phase === 'playing' || phase === 'finished') && (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
              <KanaQuiz
                state={quizState}
                timeLeft={timeLeft}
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
