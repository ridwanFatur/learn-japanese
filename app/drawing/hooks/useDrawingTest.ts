'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { KanaCharacter, DrawingTestConfig, DrawingTestResults, QuestionEvaluation, RawStroke } from '@/lib/types';
import { evaluateDrawing } from '@/lib/utils/strokeValidation';
import { getStrokeData } from '@/data/stroke-order';
import { shuffle } from '@/lib/helpers';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type TestPhase = 'config' | 'ready' | 'drawing' | 'feedback' | 'results';

export interface UseDrawingTestReturn {
  phase: TestPhase;
  config: DrawingTestConfig | null;
  currentQuestion: KanaCharacter | null;
  questionIndex: number;
  totalQuestions: number;
  timeLeft: number | null;
  autoSubmit: boolean;
  currentEvaluation: QuestionEvaluation | null;
  results: DrawingTestResults | null;

  startTest: (cfg: DrawingTestConfig, allCharacters: KanaCharacter[]) => void;
  startDrawing: () => void;
  submitDrawing: (strokes: RawStroke[]) => void;
  clearAutoSubmit: () => void;
  nextQuestion: () => void;
  backToConfig: () => void;
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useDrawingTest(): UseDrawingTestReturn {
  const [phase, setPhase] = useState<TestPhase>('config');
  const [config, setConfig] = useState<DrawingTestConfig | null>(null);
  const [questions, setQuestions] = useState<KanaCharacter[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [autoSubmit, setAutoSubmit] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState<QuestionEvaluation | null>(null);
  const [evaluations, setEvaluations] = useState<QuestionEvaluation[]>([]);
  const [results, setResults] = useState<DrawingTestResults | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Clean up timer on unmount
  useEffect(() => () => stopTimer(), [stopTimer]);

  const startTest = useCallback(
    (cfg: DrawingTestConfig, allCharacters: KanaCharacter[]) => {
      // Filter to selected rows and quizzable, then shuffle and slice
      const pool = allCharacters.filter(
        (c) => c.quizzable && cfg.selectedRows.includes(c.row)
      );
      const picked = shuffle(pool).slice(0, cfg.questionCount);
      setConfig(cfg);
      setQuestions(picked);
      setQuestionIndex(0);
      setEvaluations([]);
      setResults(null);
      setCurrentEvaluation(null);
      setAutoSubmit(false);
      setPhase('ready');
    },
    []
  );

  const startDrawing = useCallback(() => {
    setPhase('drawing');
    if (config?.timePerQuestion) {
      setTimeLeft(config.timePerQuestion);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t === null) return null;
          if (t <= 1) {
            stopTimer();
            setAutoSubmit(true);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      setTimeLeft(null);
    }
  }, [config, stopTimer]);

  const submitDrawing = useCallback(
    (strokes: RawStroke[]) => {
      stopTimer();
      setAutoSubmit(false);
      const question = questions[questionIndex];
      if (!question) return;
      const strokeData = getStrokeData(question.character);
      const evaluation = evaluateDrawing(strokes, question, strokeData);
      setCurrentEvaluation(evaluation);
      setEvaluations((prev) => [...prev, evaluation]);
      setPhase('feedback');
    },
    [questions, questionIndex, stopTimer]
  );

  const clearAutoSubmit = useCallback(() => setAutoSubmit(false), []);

  const nextQuestion = useCallback(() => {
    const nextIdx = questionIndex + 1;
    if (nextIdx < questions.length) {
      setQuestionIndex(nextIdx);
      setCurrentEvaluation(null);
      setAutoSubmit(false);
      setPhase('ready');
    } else {
      // Build results
      const allEvals = evaluations; // already includes the last one
      const avgScore =
        allEvals.length > 0
          ? Math.round(allEvals.reduce((s, e) => s + e.totalScore, 0) / allEvals.length)
          : 0;
      setResults({
        config: config!,
        evaluations: allEvals,
        totalScore: avgScore,
      });
      setPhase('results');
    }
  }, [questionIndex, questions.length, evaluations, config]);

  const backToConfig = useCallback(() => {
    stopTimer();
    setPhase('config');
    setConfig(null);
    setQuestions([]);
    setQuestionIndex(0);
    setTimeLeft(null);
    setAutoSubmit(false);
    setCurrentEvaluation(null);
    setEvaluations([]);
    setResults(null);
  }, [stopTimer]);

  return {
    phase,
    config,
    currentQuestion: questions[questionIndex] ?? null,
    questionIndex,
    totalQuestions: questions.length,
    timeLeft,
    autoSubmit,
    currentEvaluation,
    results,
    startTest,
    startDrawing,
    submitDrawing,
    clearAutoSubmit,
    nextQuestion,
    backToConfig,
  };
}
