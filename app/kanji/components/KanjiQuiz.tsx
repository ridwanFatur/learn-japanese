'use client';

import { KanjiQuizState } from '@/lib/types';

interface Props {
  state:          KanjiQuizState;
  onSelectAnswer: (answer: string) => void;
  onNext:         () => void;
  onRestart:      () => void;
  onBack:         () => void;
}

const TYPE_LABELS: Record<string, string> = {
  meaning: 'Apa artinya?',
  onyomi:  'Apa bacaan on-yomi-nya?',
  kunyomi: 'Apa bacaan kun-yomi-nya?',
};

export default function KanjiQuiz({ state, onSelectAnswer, onNext, onRestart, onBack }: Props) {
  const { questions, currentIndex, score, selectedAnswer, isAnswered, isFinished } = state;

  // ── Finished screen ──────────────────────────────────────────────────────────
  if (isFinished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center space-y-6">
        <div className="text-6xl">
          {pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'}
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">
            {score} / {questions.length}
          </p>
          <p className="text-gray-500 mt-1">{pct}% correct</p>
        </div>
        <div className="flex justify-center gap-3">
          <button
            onClick={onRestart}
            className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={onBack}
            className="px-5 py-2.5 border border-gray-300 text-gray-600 hover:border-gray-400 rounded-xl text-sm font-semibold transition-colors"
          >
            Change Settings
          </button>
        </div>
      </div>
    );
  }

  if (!questions.length) return null;

  const question = questions[currentIndex];
  const { kanji, type, options, correctAnswer } = question;

  // ── Playing screen ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{currentIndex + 1} / {questions.length}</span>
        <span className="font-medium text-orange-600">{score} correct</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1.5">
        <div
          className="bg-orange-500 h-1.5 rounded-full transition-all"
          style={{ width: `${(currentIndex / questions.length) * 100}%` }}
        />
      </div>

      {/* Kanji prompt */}
      <div className="text-center py-6 space-y-2">
        <p className="text-7xl font-bold text-orange-600">{kanji.kanji}</p>
        <p className="text-xs text-gray-400">{kanji.strokeCount} stroke · {kanji.level}</p>
        <p className="text-sm text-gray-500 mt-3">{TYPE_LABELS[type]}</p>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3">
        {options.map((option) => {
          let style = 'border-gray-200 bg-white text-gray-700 hover:border-orange-400';
          if (isAnswered) {
            if (option === correctAnswer) {
              style = 'border-orange-500 bg-orange-50 text-orange-800';
            } else if (option === selectedAnswer) {
              style = 'border-red-400 bg-red-50 text-red-700';
            } else {
              style = 'border-gray-200 bg-white text-gray-400 opacity-60';
            }
          }
          return (
            <button
              key={option}
              disabled={isAnswered}
              onClick={() => onSelectAnswer(option)}
              className={`w-full px-4 py-3 rounded-xl border-2 text-left font-medium transition-all ${style}`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Feedback + Next */}
      {isAnswered && (
        <div className="flex items-center justify-between pt-2">
          <span className={`text-sm font-semibold ${selectedAnswer === correctAnswer ? 'text-orange-600' : 'text-red-500'}`}>
            {selectedAnswer === correctAnswer ? 'Benar!' : `Salah — ${correctAnswer}`}
          </span>
          <button
            onClick={onNext}
            className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            {currentIndex + 1 < questions.length ? 'Lanjut →' : 'Selesai'}
          </button>
        </div>
      )}
    </div>
  );
}
