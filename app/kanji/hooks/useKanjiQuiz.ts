'use client';

import { useState, useCallback } from 'react';
import {
  KanjiQuizConfig,
  KanjiQuizQuestion,
  KanjiQuizState,
} from '@/lib/types';

type Phase = 'config' | 'loading' | 'playing' | 'finished';

const EMPTY_STATE: KanjiQuizState = {
  questions:       [],
  currentIndex:    0,
  score:           0,
  selectedAnswer:  null,
  isAnswered:      false,
  isFinished:      false,
};

export function useKanjiQuiz(defaultConfig: KanjiQuizConfig) {
  const [phase,     setPhase]     = useState<Phase>('config');
  const [quizState, setQuizState] = useState<KanjiQuizState>(EMPTY_STATE);

  const startQuiz = useCallback(async (cfg: KanjiQuizConfig) => {
    setPhase('loading');

    const params = new URLSearchParams({
      level:   cfg.level,
      type:    cfg.type,
      count:   String(cfg.questionCount),
      options: String(cfg.optionCount),
    });

    const res       = await fetch(`/api/quiz/kanji?${params}`);
    const { questions }: { questions: KanjiQuizQuestion[] } = await res.json();

    setQuizState({ ...EMPTY_STATE, questions });
    setPhase('playing');
  }, []);

  const selectAnswer = useCallback((answer: string) => {
    setQuizState((prev) => {
      if (prev.isAnswered) return prev;
      const correct = answer === prev.questions[prev.currentIndex].correctAnswer;
      return {
        ...prev,
        selectedAnswer: answer,
        isAnswered:     true,
        score:          correct ? prev.score + 1 : prev.score,
      };
    });
  }, []);

  const nextQuestion = useCallback(() => {
    setQuizState((prev) => {
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= prev.questions.length) {
        return { ...prev, isFinished: true };
      }
      return {
        ...prev,
        currentIndex:   nextIndex,
        selectedAnswer: null,
        isAnswered:     false,
      };
    });
  }, []);

  const backToConfig = useCallback(() => {
    setQuizState(EMPTY_STATE);
    setPhase('config');
  }, []);

  return { phase, quizState, startQuiz, selectAnswer, nextQuestion, backToConfig };
}
