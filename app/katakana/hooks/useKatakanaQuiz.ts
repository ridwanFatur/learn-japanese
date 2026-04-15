'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { QuizQuestion, QuizState } from '@/lib/types';

const QUIZ_DURATION = 60; // seconds

const INITIAL_STATE: QuizState = {
  questions: [],
  currentIndex: 0,
  score: 0,
  selectedAnswer: null,
  isAnswered: false,
  isFinished: false,
};

export function useKatakanaQuiz(questionCount = 20) {
  const [state, setState] = useState<QuizState>(INITIAL_STATE);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeRef = useRef(false);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          stopTimer();
          if (activeRef.current) {
            setState((prev) => ({ ...prev, isFinished: true }));
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, [stopTimer]);

  const loadQuestions = useCallback(async () => {
    stopTimer();
    setState(INITIAL_STATE);
    setTimeLeft(QUIZ_DURATION);
    activeRef.current = false;

    const res = await fetch(`/api/quiz/katakana?count=${questionCount}`);
    const { questions }: { questions: QuizQuestion[] } = await res.json();

    setState((prev) => ({ ...prev, questions }));
    activeRef.current = true;
    startTimer();
  }, [questionCount, startTimer, stopTimer]);

  useEffect(() => {
    loadQuestions();
    return () => stopTimer();
  }, [loadQuestions, stopTimer]);

  // Stop timer when quiz finishes
  useEffect(() => {
    if (state.isFinished) {
      stopTimer();
      activeRef.current = false;
    }
  }, [state.isFinished, stopTimer]);

  const selectAnswer = useCallback((answer: string) => {
    setState((prev) => {
      if (prev.isAnswered) return prev;
      const correct = prev.questions[prev.currentIndex]?.correctAnswer;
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

  return { state, timeLeft, selectAnswer, nextQuestion, restart };
}
