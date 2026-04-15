'use client';

import { useCallback, useState } from 'react';
import { hiraganaData } from '@/data/hiragana';
import { katakanaData } from '@/data/katakana';
import { ALL_ROWS_META, CATEGORY_META } from '@/lib/helpers';
import type { RowMeta } from '@/lib/helpers';
import type { KanaCategory, KanaType, QuizConfig } from '@/lib/types';

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_QUESTIONS = 100;

const TIME_OPTIONS: { value: number | null; label: string }[] = [
  { value: null,  label: 'No limit'  },
  { value: 30,    label: '30 s'      },
  { value: 60,    label: '1 min'     },
  { value: 120,   label: '2 min'     },
  { value: 300,   label: '5 min'     },
  { value: 600,   label: '10 min'    },
  { value: 900,   label: '15 min'    },
  { value: 1800,  label: '30 min'    },
  { value: 3600,  label: '60 min'    },
];

/** Groups for the row-selection panel, in display order. */
const ROW_GROUPS: { category: KanaCategory; rows: RowMeta[] }[] = (
  ['gojuuon', 'dakuon', 'handakuon', 'youon'] as KanaCategory[]
).map((cat) => ({
  category: cat,
  rows: ALL_ROWS_META.filter((r) => r.category === cat),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Returns compact hiragana examples for a row (used as chip subtitle). */
function rowExamples(row: string): string {
  return hiraganaData
    .filter((c) => c.row === row && c.quizzable)
    .map((c) => c.hiragana)
    .join('');
}

function getPoolSize(cfg: QuizConfig): number {
  const pool = [
    ...(cfg.kanaTypes.includes('hiragana') ? hiraganaData : []),
    ...(cfg.kanaTypes.includes('katakana') ? katakanaData : []),
  ].filter((c) => cfg.selectedRows.includes(c.row) && c.quizzable);
  return pool.length;
}

function toggle<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

// ─── localStorage persistence hook ───────────────────────────────────────────

function useStoredConfig(
  storageKey: string,
  defaultConfig: QuizConfig,
): [QuizConfig, (c: QuizConfig) => void] {
  const [cfg, setCfgRaw] = useState<QuizConfig>(() => {
    if (typeof window === 'undefined') return defaultConfig;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<QuizConfig>;
        // Merge saved over default so any new fields added in future updates still work.
        return { ...defaultConfig, ...saved };
      }
    } catch {
      /* ignore corrupt storage */
    }
    return defaultConfig;
  });

  const setCfg = useCallback(
    (next: QuizConfig) => {
      setCfgRaw(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* ignore quota errors */
      }
    },
    [storageKey],
  );

  return [cfg, setCfg];
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RowChip({
  meta,
  selected,
  onClick,
}: {
  meta: RowMeta;
  selected: boolean;
  onClick: () => void;
}) {
  const examples = rowExamples(meta.row);
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center px-2 py-1.5 rounded-lg border-2 min-w-[3rem] transition-all text-center ${
        selected
          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
          : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:bg-gray-50'
      }`}
    >
      <span className="text-xs font-bold tracking-wide leading-none">{meta.label}</span>
      <span className="text-[9px] leading-tight mt-0.5 text-gray-400 max-w-[3rem] truncate">
        {examples}
      </span>
    </button>
  );
}

/** Horizontal pill-button selector — used for time limit and chars-per-question. */
function PillSelector<T extends string | number | null>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selected
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-gray-200 bg-white text-gray-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface Props {
  defaultConfig: QuizConfig;
  storageKey: string;
  onStart: (config: QuizConfig) => void;
}

export default function QuizConfig({ defaultConfig, storageKey, onStart }: Props) {
  const [cfg, setCfg] = useStoredConfig(storageKey, defaultConfig);

  const poolSize = getPoolSize(cfg);

  // For single-char: questions are capped by pool size. For multi-char: no cap needed.
  const actualQuestions =
    cfg.charsPerQuestion === 1
      ? Math.min(cfg.questionCount, poolSize)
      : cfg.questionCount;

  // canStart: for single-char, need enough pool chars for the option set;
  // for multi-char, need at least charsPerQuestion chars.
  const minPoolNeeded =
    cfg.charsPerQuestion > 1 ? cfg.charsPerQuestion : cfg.optionCount;

  const canStart =
    cfg.kanaTypes.length > 0 &&
    cfg.selectedRows.length > 0 &&
    poolSize >= minPoolNeeded;

  // ── Kana type helpers ──────────────────────────────────────────────────────

  const toggleKanaType = (type: KanaType) =>
    setCfg({ ...cfg, kanaTypes: toggle(cfg.kanaTypes, type) });

  // ── Row-selection helpers ──────────────────────────────────────────────────

  const toggleRow = (row: string) =>
    setCfg({ ...cfg, selectedRows: toggle(cfg.selectedRows, row) });

  const selectGroupRows = (rows: string[]) =>
    setCfg({ ...cfg, selectedRows: [...new Set([...cfg.selectedRows, ...rows])] });

  const deselectGroupRows = (rows: string[]) =>
    setCfg({ ...cfg, selectedRows: cfg.selectedRows.filter((r) => !rows.includes(r)) });

  const allRowKeys = ALL_ROWS_META.map((r) => r.row);
  const selectAll   = () => setCfg({ ...cfg, selectedRows: allRowKeys });
  const deselectAll = () => setCfg({ ...cfg, selectedRows: [] });

  const handleStart = () => {
    if (!canStart) return;
    const finalQuestionCount =
      cfg.charsPerQuestion === 1
        ? Math.min(cfg.questionCount, poolSize)
        : cfg.questionCount;
    onStart({ ...cfg, questionCount: finalQuestionCount });
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Quiz Configuration</h2>
        <p className="text-sm text-gray-500 mt-0.5">Settings are saved automatically.</p>
      </div>

      {/* ── Kana types ────────────────────────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Kana Types</h3>
        <div className="flex gap-3">
          {(['hiragana', 'katakana'] as KanaType[]).map((type) => {
            const on = cfg.kanaTypes.includes(type);
            return (
              <button
                key={type}
                onClick={() => toggleKanaType(type)}
                className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all ${
                  on ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className={`text-2xl ${on ? 'opacity-100' : 'opacity-30'}`}>
                  {type === 'hiragana' ? 'あ' : 'ア'}
                </span>
                <div>
                  <p className={`text-sm font-semibold capitalize ${on ? 'text-indigo-700' : 'text-gray-500'}`}>
                    {type}
                  </p>
                  <p className="text-xs text-gray-400">
                    {type === 'hiragana' ? 'あいうえお…' : 'アイウエオ…'}
                  </p>
                </div>
                <div
                  className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    on ? 'border-indigo-500 bg-indigo-500' : 'border-gray-300'
                  }`}
                >
                  {on && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Row selection ─────────────────────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Row Selection
          </h3>
          <div className="flex gap-2">
            <button
              onClick={selectAll}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Select all
            </button>
            <span className="text-gray-300">·</span>
            <button
              onClick={deselectAll}
              className="text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors"
            >
              Deselect all
            </button>
          </div>
        </div>

        {ROW_GROUPS.map(({ category, rows }) => {
          const rowKeys       = rows.map((r) => r.row);
          const selectedInGrp = rowKeys.filter((k) => cfg.selectedRows.includes(k));
          const allSelected   = selectedInGrp.length === rowKeys.length;
          const meta          = CATEGORY_META[category];

          return (
            <div key={category}>
              {/* Group header */}
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-gray-600">
                  {meta.label}
                  <span className="text-gray-400 font-normal ml-1">— {meta.desc}</span>
                </span>
                <button
                  onClick={() =>
                    allSelected ? deselectGroupRows(rowKeys) : selectGroupRows(rowKeys)
                  }
                  className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 transition-colors"
                >
                  {allSelected ? 'Deselect' : 'Select all'}
                </button>
              </div>

              {/* Row chips */}
              <div className="flex flex-wrap gap-1.5">
                {rows.map((r) => (
                  <RowChip
                    key={r.row}
                    meta={r}
                    selected={cfg.selectedRows.includes(r.row)}
                    onClick={() => toggleRow(r.row)}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {/* Selected count summary */}
        <p className="text-xs text-gray-400 pt-1">
          {cfg.selectedRows.length === 0
            ? 'No rows selected.'
            : `${cfg.selectedRows.length} row${cfg.selectedRows.length > 1 ? 's' : ''} selected · ${poolSize} characters in pool`}
        </p>
      </section>

      {/* ── Questions & Choices ───────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        {/* Quiz length */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Questions
          </label>
          <input
            type="number"
            min={1}
            max={MAX_QUESTIONS}
            value={cfg.questionCount}
            onChange={(e) =>
              setCfg({
                ...cfg,
                questionCount: Math.min(
                  MAX_QUESTIONS,
                  Math.max(1, parseInt(e.target.value) || 1),
                ),
              })
            }
            className="w-full text-xl font-bold text-gray-800 outline-none border-b-2 border-indigo-200 focus:border-indigo-500 bg-transparent pb-1"
          />
          <p className="text-xs text-gray-400">Max {MAX_QUESTIONS}</p>
        </div>

        {/* Choices */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Choices
          </label>
          <input
            type="number"
            min={2}
            max={8}
            value={cfg.optionCount}
            onChange={(e) =>
              setCfg({
                ...cfg,
                optionCount: Math.min(8, Math.max(2, parseInt(e.target.value) || 2)),
              })
            }
            className="w-full text-xl font-bold text-gray-800 outline-none border-b-2 border-indigo-200 focus:border-indigo-500 bg-transparent pb-1"
          />
          <p className="text-xs text-gray-400">2 – 8 options</p>
        </div>
      </div>

      {/* ── Characters per question ───────────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Characters per Question
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              How many kana are shown at once — pick the matching romaji combo.
            </p>
          </div>
          <span className="text-2xl font-bold text-indigo-600">{cfg.charsPerQuestion}</span>
        </div>
        <PillSelector
          options={[1,2,3,4,5,6,7,8].map((n) => ({ value: n, label: String(n) }))}
          value={cfg.charsPerQuestion}
          onChange={(v) => setCfg({ ...cfg, charsPerQuestion: v as number })}
        />
      </section>

      {/* ── Time limit ────────────────────────────────────────────────────── */}
      <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Time Limit
          </h3>
          <span className="text-xs font-semibold text-indigo-600">
            {cfg.timeLimit == null ? 'Unlimited' : cfg.timeLimit >= 60
              ? `${cfg.timeLimit / 60} min`
              : `${cfg.timeLimit}s`}
          </span>
        </div>
        <PillSelector
          options={TIME_OPTIONS}
          value={cfg.timeLimit}
          onChange={(v) => setCfg({ ...cfg, timeLimit: v as number | null })}
        />
      </section>

      {/* ── Status banner ────────────────────────────────────────────────── */}
      <div
        className={`rounded-xl px-4 py-3 text-sm flex items-start gap-2 ${
          canStart
            ? 'bg-green-50 border border-green-200 text-green-700'
            : 'bg-amber-50 border border-amber-200 text-amber-700'
        }`}
      >
        <span className="mt-px">{canStart ? '✓' : '!'}</span>
        <span>
          {cfg.kanaTypes.length === 0
            ? 'Select at least one kana type (Hiragana or Katakana).'
            : cfg.selectedRows.length === 0
            ? 'Select at least one row to quiz from.'
            : poolSize < minPoolNeeded
            ? cfg.charsPerQuestion > 1
              ? `Only ${poolSize} character${poolSize !== 1 ? 's' : ''} in pool — need at least ${cfg.charsPerQuestion} to form a question.`
              : `Only ${poolSize} character${poolSize !== 1 ? 's' : ''} in pool — reduce Choices to ${poolSize} or fewer, or select more rows.`
            : `${actualQuestions} question${actualQuestions !== 1 ? 's' : ''} · ${cfg.charsPerQuestion} char${cfg.charsPerQuestion !== 1 ? 's' : ''} each · ${poolSize} characters across ${cfg.selectedRows.length} row${cfg.selectedRows.length !== 1 ? 's' : ''}.`}
        </span>
      </div>

      {/* ── Start button ─────────────────────────────────────────────────── */}
      <button
        onClick={handleStart}
        disabled={!canStart}
        className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-base font-bold hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Start Quiz
      </button>
    </div>
  );
}
