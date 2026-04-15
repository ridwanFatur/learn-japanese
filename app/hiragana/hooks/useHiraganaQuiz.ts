'use client';

import { useCallback, useEffect, useState } from 'react';
import { QuizQuestion, QuizState } from '@/lib/types';

const INITIAL_STATE: QuizState = {
  questions: [],
  currentIndex: 0,
  score: 0,
  selectedAnswer: null,
  isAnswered: false,
  isFinished: false,
};

export function useHiraganaQuiz(questionCount = 10) {
  const [state, setState] = useState<QuizState>(INITIAL_STATE);

  const loadQuestions = useCallback(async () => {
    setState(INITIAL_STATE);
    const res = await fetch(`/api/quiz/hiragana?count=${questionCount}`);
    const { questions }: { questions: QuizQuestion[] } = await res.json();
    setState((prev) => ({ ...prev, questions }));
  }, [questionCount]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const selectAnswer = useCallback((answer: string) => {
    setState((prev) => {
      if (prev.isAnswered) return prev;
      const correct = prev.questions[prev.currentIndex]?.correctAnswer ?? '';
      return {
        ...prev,
        selectedAnswer: answer,
        isAnswered: true,
        score: answer === correct ? prev.score + 1 : prev.score,
      };
    });
  }, []);

  const nextQuestion = useCallback(() => {
    setState((prev) => {
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= prev.questions.length) {
        return { ...prev, isFinished: true };
      }
      return {
        ...prev,
        currentIndex: nextIndex,
        selectedAnswer: null,
        isAnswered: false,
      };
    });
  }, []);

  const restart = useCallback(() => {
    loadQuestions();
  }, [loadQuestions]);

  return { state, selectAnswer, nextQuestion, restart };
}
