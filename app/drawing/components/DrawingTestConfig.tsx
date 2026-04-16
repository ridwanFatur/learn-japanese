'use client';

import { useState } from 'react';
import type { DrawingTestConfig, KanaType } from '@/lib/types';
import { ALL_ROWS_META, CATEGORY_META } from '@/lib/helpers';

interface Props {
  onStart: (config: DrawingTestConfig) => void;
}

const QUESTION_COUNTS: Array<5 | 10 | 20> = [5, 10, 20];
const TIME_OPTIONS: Array<null | 15 | 30 | 60> = [null, 15, 30, 60];
const NON_YOUON_CATEGORIES = ['gojuuon', 'dakuon', 'handakuon'] as const;

export default function DrawingTestConfig({ onStart }: Props) {
  const [kanaType, setKanaType] = useState<KanaType>('hiragana');
  const [selectedRows, setSelectedRows] = useState<string[]>(['a', 'ka', 'sa', 'ta', 'na']);
  const [questionCount, setQuestionCount] = useState<5 | 10 | 20>(10);
  const [timePerQuestion, setTimePerQuestion] = useState<null | 15 | 30 | 60>(30);

  const filteredRows = ALL_ROWS_META.filter((r) =>
    NON_YOUON_CATEGORIES.includes(r.category as (typeof NON_YOUON_CATEGORIES)[number])
  );

  const rowsByCategory = NON_YOUON_CATEGORIES.map((cat) => ({
    category: cat,
    meta: CATEGORY_META[cat],
    rows: filteredRows.filter((r) => r.category === cat),
  }));

  const toggleRow = (row: string) => {
    setSelectedRows((prev) =>
      prev.includes(row) ? prev.filter((r) => r !== row) : [...prev, row]
    );
  };

  const allSelected = (rows: typeof filteredRows) => rows.every((r) => selectedRows.includes(r.row));
  const toggleAll = (rows: typeof filteredRows) => {
    const rowKeys = rows.map((r) => r.row);
    if (allSelected(rows)) {
      setSelectedRows((prev) => prev.filter((r) => !rowKeys.includes(r)));
    } else {
      setSelectedRows((prev) => [...new Set([...prev, ...rowKeys])]);
    }
  };

  const canStart = selectedRows.length > 0;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Kana type */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Script
        </h2>
        <div className="flex gap-2">
          {(['hiragana', 'katakana'] as KanaType[]).map((type) => (
            <button
              key={type}
              onClick={() => setKanaType(type)}
              className={`px-6 py-2.5 rounded-xl font-medium capitalize transition-all border-2 ${
                kanaType === type
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {/* Row selection */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Character Rows
        </h2>
        <div className="space-y-4">
          {rowsByCategory.map(({ category, meta, rows }) => (
            <div key={category} className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-medium text-gray-800">{meta.label}</span>
                  <span className="text-xs text-gray-400 ml-2">{meta.desc}</span>
                </div>
                <button
                  onClick={() => toggleAll(rows)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {allSelected(rows) ? 'Deselect all' : 'Select all'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {rows.map((rm) => (
                  <button
                    key={rm.row}
                    onClick={() => toggleRow(rm.row)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                      selectedRows.includes(rm.row)
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {rm.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {selectedRows.length === 0 && (
          <p className="text-sm text-red-500 mt-2">Select at least one row to continue.</p>
        )}
      </section>

      {/* Question count */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Questions
        </h2>
        <div className="flex gap-2">
          {QUESTION_COUNTS.map((count) => (
            <button
              key={count}
              onClick={() => setQuestionCount(count)}
              className={`px-6 py-2.5 rounded-xl font-medium transition-all border-2 ${
                questionCount === count
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
              }`}
            >
              {count}
            </button>
          ))}
        </div>
      </section>

      {/* Time per question */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Time Per Question
        </h2>
        <div className="flex gap-2">
          {TIME_OPTIONS.map((opt) => (
            <button
              key={String(opt)}
              onClick={() => setTimePerQuestion(opt)}
              className={`px-5 py-2.5 rounded-xl font-medium transition-all border-2 ${
                timePerQuestion === opt
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
              }`}
            >
              {opt === null ? 'No limit' : `${opt}s`}
            </button>
          ))}
        </div>
      </section>

      {/* Start button */}
      <button
        disabled={!canStart}
        onClick={() =>
          onStart({ kanaType, selectedRows, questionCount, timePerQuestion })
        }
        className="w-full py-4 rounded-2xl text-lg font-bold text-white transition-all shadow-lg disabled:opacity-40 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700 active:scale-98"
      >
        Begin Drawing Test
      </button>
    </div>
  );
}
