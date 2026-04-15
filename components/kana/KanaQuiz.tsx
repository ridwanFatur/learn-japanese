'use client';

import { QuizState } from '@/lib/types';

interface Props {
  state: QuizState;
  timeLeft?: number | null;
  onSelectAnswer: (answer: string) => void;
  onNext: () => void;
  onRestart: () => void;
  onBack?: () => void;
}

export default function KanaQuiz({
  state,
  timeLeft,
  onSelectAnswer,
  onNext,
  onRestart,
  onBack,
}: Props) {
  const { questions, currentIndex, score, selectedAnswer, isAnswered, isFinished } = state;

  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        Loading questions…
      </div>
    );
  }

  // ── Results screen ──────────────────────────────────────────────────────────
  if (isFinished) {
    const pct = Math.round((score / questions.length) * 100);
    const msg =
      pct === 100 ? 'Perfect score!'
      : pct >= 80  ? 'Great job!'
      : pct >= 60  ? 'Keep practicing!'
      :               "Don't give up!";

    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <div className="relative w-28 h-28">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15.9" fill="none"
              stroke={pct >= 80 ? '#22c55e' : pct >= 60 ? '#f59e0b' : '#ef4444'}
              strokeWidth="3"
              strokeDasharray={`${pct} ${100 - pct}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-800">{pct}%</span>
          </div>
        </div>

        <div className="text-center">
          <p className="text-xl font-bold text-gray-800">{score} / {questions.length} correct</p>
          <p className="text-gray-500 mt-1">{msg}</p>
        </div>

        <div className="flex gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="px-6 py-2.5 border-2 border-gray-300 text-gray-600 rounded-xl font-semibold hover:border-gray-400 transition-colors"
            >
              ← Config
            </button>
          )}
          <button
            onClick={onRestart}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ── Quiz in progress ─────────────────────────────────────────────────────────
  const current    = questions[currentIndex];
  const charCount  = current.characters.length;
  const optCount   = current.options.length;
  const gridCols   = optCount <= 4 ? 2 : optCount <= 6 ? 3 : 4;

  // Scale character card size based on how many characters are displayed.
  const cardSize =
    charCount === 1 ? 'w-36 h-36' :
    charCount <= 3  ? 'w-24 h-24' :
    charCount <= 5  ? 'w-20 h-20' : 'w-16 h-16';

  const charTextSize =
    charCount === 1 ? 'text-6xl' :
    charCount <= 3  ? 'text-4xl' :
    charCount <= 5  ? 'text-3xl' : 'text-2xl';

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Header: progress + score + timer */}
      <div className="w-full flex items-center justify-between text-sm text-gray-500">
        <span>
          <span className="font-semibold text-gray-700">{currentIndex + 1}</span>
          <span className="text-gray-400"> / {questions.length}</span>
        </span>
        <span>
          Score <span className="font-semibold text-indigo-600">{score}</span>
        </span>
        {timeLeft != null && (
          <span className={`font-bold ${timeLeft <= 10 ? 'text-red-500' : 'text-gray-600'}`}>
            {timeLeft}s
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-gray-100 rounded-full">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${(currentIndex / questions.length) * 100}%` }}
        />
      </div>

      {/* Character card(s) */}
      <div className="flex items-center gap-2 justify-center flex-wrap">
        {current.characters.map((char, idx) => (
          <div key={idx} className={`flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-indigo-100 shadow-sm gap-1 ${cardSize}`}>
            <span className={`font-medium text-gray-800 leading-none ${charTextSize}`}>
              {char.character}
            </span>
            {charCount === 1 && (
              <span className="text-xs text-gray-300 capitalize">{char.category}</span>
            )}
          </div>
        ))}
      </div>

      {charCount > 1 && (
        <p className="text-xs text-gray-400">
          Choose the romaji that matches all {charCount} characters in order.
        </p>
      )}

      {/* Options grid — adapts to 2–8 choices */}
      <div
        className="grid gap-2.5 w-full"
        style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
      >
        {current.options.map((option) => {
          let cls = 'border-gray-200 bg-white text-gray-700 hover:border-indigo-400 hover:bg-indigo-50';
          if (isAnswered) {
            if (option === current.correctAnswer) {
              cls = 'border-green-500 bg-green-50 text-green-700';
            } else if (option === selectedAnswer) {
              cls = 'border-red-400 bg-red-50 text-red-600';
            } else {
              cls = 'border-gray-200 bg-white text-gray-300';
            }
          }
          return (
            <button
              key={option}
              disabled={isAnswered}
              onClick={() => onSelectAnswer(option)}
              className={`py-3 px-1 rounded-xl border-2 font-semibold transition-all disabled:cursor-default ${cls} ${
                optCount >= 7 ? 'text-sm' : 'text-base'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Feedback + Next */}
      {isAnswered && (
        <div className="flex flex-col items-center gap-3 w-full">
          <div className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium text-center ${
            selectedAnswer === current.correctAnswer
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-600'
          }`}>
            {selectedAnswer === current.correctAnswer
              ? 'Correct!'
              : `Correct answer: ${current.correctAnswer}`}
          </div>
          <button
            onClick={onNext}
            className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
          >
            {currentIndex + 1 < questions.length ? 'Next →' : 'See Results'}
          </button>
        </div>
      )}
    </div>
  );
}
