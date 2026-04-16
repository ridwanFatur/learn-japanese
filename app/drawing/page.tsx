'use client';

import { useEffect, useRef, useState } from 'react';
import DrawingCanvas from './components/DrawingCanvas';
import DrawingTestCanvas, { DrawingTestCanvasHandle } from './components/DrawingTestCanvas';
import DrawingTestConfig from './components/DrawingTestConfig';
import { useDrawingTest } from './hooks/useDrawingTest';
import { KanaCharacter, KanaType, DrawingTestConfig as TestConfig } from '@/lib/types';
import { getStrokeData } from '@/data/stroke-order';

type PageMode = 'practice' | 'test';

export default function DrawingPage() {
  const [mode, setMode] = useState<PageMode>('practice');

  // ── Practice mode state ──────────────────────────────────────────────────────
  const [kanaType, setKanaType] = useState<KanaType>('hiragana');
  const [characters, setCharacters] = useState<KanaCharacter[]>([]);
  const [selected, setSelected] = useState<KanaCharacter | null>(null);
  const [canvasKey, setCanvasKey] = useState(0);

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

  // ── Test mode state ──────────────────────────────────────────────────────────
  const [allCharacters, setAllCharacters] = useState<Record<KanaType, KanaCharacter[]>>({
    hiragana: [],
    katakana: [],
  });

  useEffect(() => {
    // Pre-load both character sets for the test
    Promise.all([
      fetch('/api/hiragana').then((r) => r.json()),
      fetch('/api/katakana').then((r) => r.json()),
    ]).then(([h, k]) => {
      setAllCharacters({ hiragana: h.data, katakana: k.data });
    });
  }, []);

  const testHook = useDrawingTest();
  const { autoSubmit, clearAutoSubmit } = testHook;
  const canvasRef = useRef<DrawingTestCanvasHandle>(null);

  // Wire up auto-submit: when timer expires, imperatively trigger the canvas submit
  useEffect(() => {
    if (autoSubmit && canvasRef.current) {
      canvasRef.current.triggerSubmit();
      clearAutoSubmit();
    }
  }, [autoSubmit, clearAutoSubmit]);

  const handleStartTest = (cfg: TestConfig) => {
    testHook.startTest(cfg, allCharacters[cfg.kanaType]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <span className="text-4xl">書</span>
          Drawing
        </h1>
        <p className="mt-1 text-gray-500">
          Practice writing kana freehand or test your stroke knowledge.
        </p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-8">
        {(['practice', 'test'] as PageMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-6 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              mode === m
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {m === 'practice' ? 'Practice Mode' : 'Test Mode'}
          </button>
        ))}
      </div>

      {/* ── PRACTICE MODE ─────────────────────────────────────────────────────── */}
      {mode === 'practice' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left panel — character selector */}
          <div className="space-y-5">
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

            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Select a character
              </p>
              <div className="flex flex-wrap gap-2">
                {characters.map((char) => (
                  <button
                    key={char.id}
                    onClick={() => {
                      setSelected(char);
                      setCanvasKey((k) => k + 1);
                    }}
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
              <DrawingCanvas key={canvasKey} referenceCharacter={selected.character} />
            )}
          </div>
        </div>
      )}

      {/* ── TEST MODE ─────────────────────────────────────────────────────────── */}
      {mode === 'test' && (
        <TestModeContent
          testHook={testHook}
          canvasRef={canvasRef}
          onStartTest={handleStartTest}
        />
      )}
    </div>
  );
}

// ─── Test mode sub-components ─────────────────────────────────────────────────

interface TestModeContentProps {
  testHook: ReturnType<typeof useDrawingTest>;
  canvasRef: React.RefObject<DrawingTestCanvasHandle | null>;
  onStartTest: (cfg: TestConfig) => void;
}

function TestModeContent({ testHook, canvasRef, onStartTest }: TestModeContentProps) {
  const { phase } = testHook;

  if (phase === 'config') {
    return <DrawingTestConfig onStart={onStartTest} />;
  }

  if (phase === 'ready') {
    return <ReadyScreen testHook={testHook} />;
  }

  if (phase === 'drawing') {
    return <DrawingScreen testHook={testHook} canvasRef={canvasRef} />;
  }

  if (phase === 'feedback') {
    return <FeedbackScreen testHook={testHook} />;
  }

  if (phase === 'results') {
    return <ResultsScreen testHook={testHook} />;
  }

  return null;
}

function ReadyScreen({ testHook }: { testHook: ReturnType<typeof useDrawingTest> }) {
  const { currentQuestion, questionIndex, totalQuestions, config, startDrawing, backToConfig } = testHook;
  if (!currentQuestion) return null;

  return (
    <div className="max-w-lg mx-auto text-center space-y-8">
      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-gray-200 rounded-full h-2">
          <div
            className="bg-indigo-500 h-2 rounded-full transition-all"
            style={{ width: `${(questionIndex / totalQuestions) * 100}%` }}
          />
        </div>
        <span className="text-sm text-gray-500 font-medium whitespace-nowrap">
          {questionIndex + 1} / {totalQuestions}
        </span>
      </div>

      {/* Prompt */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-10 space-y-3">
        <p className="text-sm font-semibold text-indigo-400 uppercase tracking-widest">Draw in</p>
        <p className="text-5xl font-bold text-indigo-700 capitalize">{config?.kanaType}</p>
        <div className="w-16 h-0.5 bg-indigo-200 mx-auto" />
        <p className="text-6xl font-bold text-indigo-900 tracking-widest">{currentQuestion.romaji}</p>
        {config?.timePerQuestion && (
          <p className="text-sm text-indigo-400 mt-2">
            You will have {config.timePerQuestion}s once the timer starts
          </p>
        )}
      </div>

      {/* Start button */}
      <button
        onClick={startDrawing}
        className="w-full py-5 rounded-2xl text-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all shadow-lg"
      >
        Start Drawing
      </button>

      <button
        onClick={backToConfig}
        className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
      >
        ← Back to settings
      </button>
    </div>
  );
}

function DrawingScreen({
  testHook,
  canvasRef,
}: {
  testHook: ReturnType<typeof useDrawingTest>;
  canvasRef: React.RefObject<DrawingTestCanvasHandle | null>;
}) {
  const { currentQuestion, questionIndex, totalQuestions, timeLeft, config, autoSubmit, clearAutoSubmit, submitDrawing } = testHook;
  if (!currentQuestion) return null;

  const { character, romaji } = currentQuestion;
  const strokeData = getStrokeData(character);

  const isTimerCritical = timeLeft !== null && timeLeft <= 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      {/* Left — prompt */}
      <div className="space-y-4">
        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all"
              style={{ width: `${(questionIndex / totalQuestions) * 100}%` }}
            />
          </div>
          <span className="text-sm text-gray-500 font-medium">
            {questionIndex + 1} / {totalQuestions}
          </span>
        </div>

        {/* Timer */}
        {timeLeft !== null && (
          <div
            className={`text-center py-3 rounded-xl font-bold text-2xl transition-colors ${
              isTimerCritical ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-700'
            }`}
          >
            {timeLeft}s
          </div>
        )}

        {/* Prompt card */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-8 text-center space-y-2">
          <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
            Draw in {config?.kanaType}
          </p>
          <p className="text-5xl font-bold text-indigo-900 tracking-widest mt-2">{romaji}</p>
        </div>

        {/* Stroke hint */}
        {strokeData && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-2 text-center">
            <p className="text-sm text-amber-700">
              Expected strokes:{' '}
              <span className="font-bold text-amber-800">{strokeData.strokes.length}</span>
            </p>
          </div>
        )}
      </div>

      {/* Right — canvas */}
      <DrawingTestCanvas
        ref={canvasRef}
        key={`${questionIndex}`}
        expectedStrokes={strokeData?.strokes.length}
        onSubmit={submitDrawing}
        autoSubmit={autoSubmit}
        onAutoSubmitHandled={clearAutoSubmit}
      />
    </div>
  );
}

function FeedbackScreen({ testHook }: { testHook: ReturnType<typeof useDrawingTest> }) {
  const { currentEvaluation, questionIndex, totalQuestions, nextQuestion, backToConfig } = testHook;
  if (!currentEvaluation) return null;

  const { character, strokeCountCorrect, strokeOrderScore, shapeSimilarityScore, totalScore, passed } = currentEvaluation;
  const isLast = questionIndex + 1 === totalQuestions;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-gray-200 rounded-full h-2">
          <div
            className="bg-indigo-500 h-2 rounded-full transition-all"
            style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
          />
        </div>
        <span className="text-sm text-gray-500 font-medium">
          {questionIndex + 1} / {totalQuestions}
        </span>
      </div>

      {/* Result banner */}
      <div
        className={`rounded-2xl p-5 flex items-center gap-4 ${
          passed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}
      >
        <span className="text-4xl">{passed ? '✓' : '✗'}</span>
        <div className="flex-1">
          <p className={`font-bold text-lg ${passed ? 'text-green-700' : 'text-red-700'}`}>
            {passed ? 'Correct!' : 'Needs practice'}
          </p>
          <p className="text-sm text-gray-500">Score: {totalScore}/100</p>
        </div>
        {/* Correct character */}
        <div className="text-right">
          <p className="text-xs text-gray-400 mb-1">Correct answer</p>
          <span className="text-5xl font-medium text-gray-800">{character.character}</span>
          <p className="text-sm text-gray-500">{character.romaji}</p>
        </div>
      </div>

      {/* Score breakdown */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Score Breakdown</p>

        {/* Stroke count */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-800">Stroke Count</p>
            <p className="text-xs text-gray-400">Right number of strokes drawn</p>
          </div>
          <span
            className={`text-sm font-bold px-3 py-1 rounded-full ${
              strokeCountCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {strokeCountCorrect ? 'Correct' : 'Wrong'}
          </span>
        </div>

        {/* Stroke order */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-800">Stroke Order</p>
            <p className="text-xs text-gray-400">Sequence & direction of strokes</p>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-gray-700">
              {Math.round(strokeOrderScore * 100)}%
            </span>
            <div className="w-24 bg-gray-100 rounded-full h-1.5 mt-1">
              <div
                className="bg-indigo-500 h-1.5 rounded-full transition-all"
                style={{ width: `${strokeOrderScore * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Shape similarity */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-800">Shape Match</p>
            <p className="text-xs text-gray-400">How closely it resembles the character</p>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-gray-700">
              {Math.round(shapeSimilarityScore * 100)}%
            </span>
            <div className="w-24 bg-gray-100 rounded-full h-1.5 mt-1">
              <div
                className="bg-violet-500 h-1.5 rounded-full transition-all"
                style={{ width: `${shapeSimilarityScore * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Next button */}
      <button
        onClick={nextQuestion}
        className="w-full py-4 rounded-2xl text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all shadow"
      >
        {isLast ? 'See Results' : 'Next Character →'}
      </button>

      <button
        onClick={backToConfig}
        className="w-full text-center text-sm text-gray-400 hover:text-gray-600 transition-colors"
      >
        Quit test
      </button>
    </div>
  );
}

function ResultsScreen({ testHook }: { testHook: ReturnType<typeof useDrawingTest> }) {
  const { results, backToConfig } = testHook;
  if (!results) return null;

  const { evaluations, totalScore } = results;
  const passed = evaluations.filter((e) => e.passed).length;
  const failed = evaluations.length - passed;

  const scoreColor =
    totalScore >= 80 ? 'text-green-600' : totalScore >= 55 ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Score circle */}
      <div className="text-center py-8">
        <div
          className={`text-7xl font-extrabold ${scoreColor}`}
        >
          {totalScore}
        </div>
        <p className="text-gray-500 mt-1">Average score out of 100</p>

        <div className="flex justify-center gap-8 mt-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{passed}</p>
            <p className="text-xs text-gray-400">Passed</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-red-500">{failed}</p>
            <p className="text-xs text-gray-400">Needs work</p>
          </div>
        </div>
      </div>

      {/* Per-question breakdown */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Question Breakdown
          </p>
        </div>
        <div className="divide-y divide-gray-100">
          {evaluations.map((ev, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3">
              <span className="text-2xl w-8 text-center">{ev.character.character}</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700">{ev.character.romaji}</p>
                <p className="text-xs text-gray-400">
                  {ev.strokeCountCorrect ? 'Strokes ✓' : 'Strokes ✗'} •{' '}
                  Order {Math.round(ev.strokeOrderScore * 100)}% •{' '}
                  Shape {Math.round(ev.shapeSimilarityScore * 100)}%
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`font-bold text-sm ${
                    ev.passed ? 'text-green-600' : 'text-red-500'
                  }`}
                >
                  {ev.totalScore}
                </span>
                <span className="text-xs text-gray-400">/100</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={backToConfig}
          className="flex-1 py-3 rounded-xl font-semibold text-indigo-600 border-2 border-indigo-200 hover:border-indigo-400 transition-all"
        >
          Try Again
        </button>
        <button
          onClick={backToConfig}
          className="flex-1 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-all"
        >
          New Test
        </button>
      </div>
    </div>
  );
}
