'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { QuizConfig, QuizQuestion, QuizState } from '@/lib/types';

export type QuizPhase = 'config' | 'loading' | 'playing' | 'finished';

const EMPTY_STATE: QuizState = {
  questions:      [],
  currentIndex:   0,
  score:          0,
  selectedAnswer: null,
  isAnswered:     false,
  isFinished:     false,
};

export function useKanaQuiz(defaultConfig: QuizConfig) {
  const [phase,     setPhase]     = useState<QuizPhase>('config');
  const [config,    setConfig]    = useState<QuizConfig>(defaultConfig);
  const [quizState, setQuizState] = useState<QuizState>(EMPTY_STATE);
  const [timeLeft,  setTimeLeft]  = useState<number | null>(null);

  const timerRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeRef = useRef(false);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // cleanup on unmount
  useEffect(() => () => stopTimer(), [stopTimer]);

  const startQuiz = useCallback(async (cfg: QuizConfig) => {
    stopTimer();
    setConfig(cfg);
    setPhase('loading');
    activeRef.current = false;

    const qs = new URLSearchParams({
      kanaTypes:        cfg.kanaTypes.join(','),
      rows:             cfg.selectedRows.join(','),
      optionCount:      String(cfg.optionCount),
      questionCount:    String(cfg.questionCount),
      charsPerQuestion: String(cfg.charsPerQuestion ?? 1),
    });

    const res = await fetch(`/api/quiz/combined?${qs}`);
    const { questions }: { questions: QuizQuestion[] } = await res.json();

    setQuizState({ ...EMPTY_STATE, questions });
    setPhase('playing');
    activeRef.current = true;

    if (cfg.timeLimit) {
      setTimeLeft(cfg.timeLimit);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t === null || t <= 1) {
            stopTimer();
            if (activeRef.current) {
              activeRef.current = false;
              setQuizState((prev) => ({ ...prev, isFinished: true }));
              setPhase('finished');
            }
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
  }, [stopTimer]);

  // stop timer when quiz naturally finishes (all questions answered)
  useEffect(() => {
    if (phase === 'finished') {
      stopTimer();
      activeRef.current = false;
    }
  }, [phase, stopTimer]);

  const selectAnswer = useCallback((answer: string) => {
    setQuizState((prev) => {
      if (prev.isAnswered) return prev;
      const correct = prev.questions[prev.currentIndex]?.correctAnswer;
      return {
        ...prev,
        selectedAnswer: answer,
        isAnswered:     true,
        score: answer === correct ? prev.score + 1 : prev.score,
      };
    });
  }, []);

  const nextQuestion = useCallback(() => {
    setQuizState((prev) => {
      const nextIdx = prev.currentIndex + 1;
      if (nextIdx >= prev.questions.length) {
        setPhase('finished');
        return { ...prev, isFinished: true };
      }
      return {
        ...prev,
        currentIndex:   nextIdx,
        selectedAnswer: null,
        isAnswered:     false,
      };
    });
  }, []);

  const backToConfig = useCallback(() => {
    stopTimer();
    activeRef.current = false;
    setPhase('config');
    setQuizState(EMPTY_STATE);
    setTimeLeft(null);
  }, [stopTimer]);

  return {
    phase,
    config,
    quizState,
    timeLeft,
    startQuiz,
    selectAnswer,
    nextQuestion,
    backToConfig,
  };
}
