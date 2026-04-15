'use client';

import { useState } from 'react';
import { KanaCharacter, KanaType } from '@/lib/types';
import {
  GOJUUON_ROW_ORDER,
  GOJUUON_ROW_LABELS,
  GOJUUON_COLUMNS,
  DAKUON_ROW_ORDER,
  DAKUON_ROW_LABELS,
  HANDAKUON_ROW_ORDER,
  HANDAKUON_ROW_LABELS,
  YOUON_ROW_ORDER,
  YOUON_COLUMNS,
  YOUON_ROW_META,
  getCharacterAtPosition,
} from '@/lib/helpers';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Props {
  characters: KanaCharacter[];
  kanaType?: KanaType;           // used to display yōon row headers
  onSelect?: (char: KanaCharacter) => void;
  highlightedId?: string;
}

// ─── Shared cell ─────────────────────────────────────────────────────────────

function KanaCell({
  char,
  highlighted,
  onSelect,
  accent = 'indigo',
}: {
  char: KanaCharacter;
  highlighted: boolean;
  onSelect?: (c: KanaCharacter) => void;
  accent?: 'indigo' | 'violet' | 'rose';
}) {
  const activeClass =
    accent === 'violet'
      ? 'bg-violet-600 text-white border-violet-600'
      : accent === 'rose'
      ? 'bg-rose-600 text-white border-rose-600'
      : 'bg-indigo-600 text-white border-indigo-600';

  const hoverClass =
    accent === 'violet'
      ? 'hover:border-violet-400 hover:bg-violet-50'
      : accent === 'rose'
      ? 'hover:border-rose-400 hover:bg-rose-50'
      : 'hover:border-indigo-400 hover:bg-indigo-50';

  // youon cells are wider (two-char combination)
  const isYouon   = char.category === 'youon';
  const sizeClass = isYouon ? 'w-16' : 'w-13';

  return (
    <button
      onClick={() => onSelect?.(char)}
      className={`${sizeClass} min-h-[3.75rem] flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 transition-all ${
        highlighted
          ? `${activeClass} shadow-md scale-105`
          : `bg-white text-gray-800 border-gray-200 ${hoverClass}`
      }`}
      title={char.romaji}
    >
      <span className={`font-medium leading-none ${isYouon ? 'text-xl' : 'text-2xl'}`}>
        {char.character}
      </span>
      <span className={`text-[10px] font-medium leading-none mt-0.5 ${highlighted ? 'text-white/80' : 'text-gray-400'}`}>
        {char.romaji}
      </span>
    </button>
  );
}

function EmptyCell({ wide = false }: { wide?: boolean }) {
  return <div className={`${wide ? 'w-16' : 'w-13'} min-h-[3.75rem]`} />;
}

// ─── Section wrapper ─────────────────────────────────────────────────────────

function Section({
  title,
  badge,
  badgeColor,
  description,
  defaultOpen = true,
  children,
}: {
  title: string;
  badge: string;
  badgeColor: string;
  description: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-5 py-4 bg-white hover:bg-gray-50 transition-colors text-left"
      >
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${badgeColor}`}>{badge}</span>
        <div>
          <p className="text-sm font-semibold text-gray-800">{title}</p>
          <p className="text-xs text-gray-400">{description}</p>
        </div>
        <span className="ml-auto text-gray-400 text-sm">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="p-4 bg-gray-50 border-t border-gray-200">{children}</div>}
    </div>
  );
}

// ─── Grid sections ────────────────────────────────────────────────────────────

function GojuuonSection({
  chars,
  highlighted,
  onSelect,
}: {
  chars: KanaCharacter[];
  highlighted?: string;
  onSelect?: (c: KanaCharacter) => void;
}) {
  const nChar    = chars.find((c) => c.row === 'n');
  const gridRows = GOJUUON_ROW_ORDER.filter((r) => r !== 'n');

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse">
        <thead>
          <tr>
            <th className="w-10 p-1" />
            {GOJUUON_COLUMNS.map((col) => (
              <th key={col} className="px-1 py-2 text-xs font-semibold text-gray-400 uppercase text-center">
                {col.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gridRows.map((row) => (
            <tr key={row}>
              <td className="pr-2 text-[10px] font-semibold text-gray-400 uppercase text-right align-middle">
                {GOJUUON_ROW_LABELS[row]}
              </td>
              {GOJUUON_COLUMNS.map((col) => {
                const ch = getCharacterAtPosition(chars, row, col);
                return (
                  <td key={col} className="p-1">
                    {ch ? (
                      <KanaCell char={ch} highlighted={highlighted === ch.id} onSelect={onSelect} />
                    ) : (
                      <EmptyCell />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
          {nChar && (
            <tr>
              <td className="pr-2 text-[10px] font-semibold text-gray-400 uppercase text-right align-middle">N</td>
              <td className="p-1">
                <KanaCell char={nChar} highlighted={highlighted === nChar.id} onSelect={onSelect} />
              </td>
              {GOJUUON_COLUMNS.slice(1).map((col) => (
                <td key={col} className="p-1"><EmptyCell /></td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function VowelGridSection({
  chars,
  rowOrder,
  rowLabels,
  highlighted,
  onSelect,
  accent,
}: {
  chars: KanaCharacter[];
  rowOrder: string[];
  rowLabels: Record<string, string>;
  highlighted?: string;
  onSelect?: (c: KanaCharacter) => void;
  accent?: 'indigo' | 'violet' | 'rose';
}) {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse">
        <thead>
          <tr>
            <th className="w-10 p-1" />
            {GOJUUON_COLUMNS.map((col) => (
              <th key={col} className="px-1 py-2 text-xs font-semibold text-gray-400 uppercase text-center">
                {col.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowOrder.map((row) => (
            <tr key={row}>
              <td className="pr-2 text-[10px] font-semibold text-gray-400 uppercase text-right align-middle">
                {rowLabels[row]}
              </td>
              {GOJUUON_COLUMNS.map((col) => {
                const ch = getCharacterAtPosition(chars, row, col);
                return (
                  <td key={col} className="p-1">
                    {ch ? (
                      <KanaCell char={ch} highlighted={highlighted === ch.id} onSelect={onSelect} accent={accent} />
                    ) : (
                      <EmptyCell />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function YouonSection({
  chars,
  kanaType,
  highlighted,
  onSelect,
}: {
  chars: KanaCharacter[];
  kanaType?: KanaType;
  highlighted?: string;
  onSelect?: (c: KanaCharacter) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse">
        <thead>
          <tr>
            <th className="w-20 p-1" />
            {YOUON_COLUMNS.map((col) => (
              <th key={col} className="px-1 py-2 text-xs font-semibold text-gray-400 uppercase text-center">
                {col.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {YOUON_ROW_ORDER.map((row) => {
            const meta    = YOUON_ROW_META[row];
            const baseChar = kanaType === 'katakana' ? meta.katakana : meta.hiragana;
            const hasAny  = YOUON_COLUMNS.some((col) => getCharacterAtPosition(chars, row, col));
            if (!hasAny) return null;
            return (
              <tr key={row}>
                <td className="pr-2 align-middle">
                  <div className="flex flex-col items-end">
                    <span className="text-lg font-medium text-gray-600">{baseChar}</span>
                    <span className="text-[10px] text-gray-400 uppercase">{meta.romaji}</span>
                  </div>
                </td>
                {YOUON_COLUMNS.map((col) => {
                  const ch = getCharacterAtPosition(chars, row, col);
                  return (
                    <td key={col} className="p-1">
                      {ch ? (
                        <KanaCell char={ch} highlighted={highlighted === ch.id} onSelect={onSelect} accent="violet" />
                      ) : (
                        <EmptyCell wide />
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SokuonSection({
  chars,
  highlighted,
  onSelect,
}: {
  chars: KanaCharacter[];
  highlighted?: string;
  onSelect?: (c: KanaCharacter) => void;
}) {
  const ch = chars.find((c) => c.category === 'sokuon');
  if (!ch) return null;
  return (
    <div className="flex items-center gap-6">
      <div className="w-16 h-16 flex items-center justify-center bg-white rounded-xl border-2 border-gray-200 text-4xl font-medium text-gray-800">
        {ch.character}
      </div>
      <div>
        <p className="text-lg font-semibold text-gray-700">
          Small tsu — doubles the following consonant
        </p>
        <p className="text-sm text-gray-400 mt-1">
          E.g. きって (kitte) = stamp · ざっし (zasshi) = magazine
        </p>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CharacterChart({ characters, kanaType, onSelect, highlightedId }: Props) {
  const byCategory = (cat: string) => characters.filter((c) => c.category === cat);

  return (
    <div className="space-y-4">
      {/* Gojuuon */}
      <Section
        title="Gojuuon — Basic Characters"
        badge="46 chars"
        badgeColor="bg-indigo-100 text-indigo-700"
        description="The foundation of hiragana and katakana"
      >
        <GojuuonSection chars={byCategory('gojuuon')} highlighted={highlightedId} onSelect={onSelect} />
      </Section>

      {/* Dakuon */}
      {byCategory('dakuon').length > 0 && (
        <Section
          title="Dakuon — Voiced Consonants"
          badge="20 chars"
          badgeColor="bg-orange-100 text-orange-700"
          description="GA · ZA · DA · BA rows — add a tenten (゛) mark"
          defaultOpen={false}
        >
          <VowelGridSection
            chars={byCategory('dakuon')}
            rowOrder={DAKUON_ROW_ORDER}
            rowLabels={DAKUON_ROW_LABELS}
            highlighted={highlightedId}
            onSelect={onSelect}
            accent="rose"
          />
        </Section>
      )}

      {/* Handakuon */}
      {byCategory('handakuon').length > 0 && (
        <Section
          title="Handakuon — Semi-voiced (P-row)"
          badge="5 chars"
          badgeColor="bg-pink-100 text-pink-700"
          description="PA · PI · PU · PE · PO — add a maru (゜) mark"
          defaultOpen={false}
        >
          <VowelGridSection
            chars={byCategory('handakuon')}
            rowOrder={HANDAKUON_ROW_ORDER}
            rowLabels={HANDAKUON_ROW_LABELS}
            highlighted={highlightedId}
            onSelect={onSelect}
            accent="rose"
          />
        </Section>
      )}

      {/* Yōon */}
      {byCategory('youon').length > 0 && (
        <Section
          title="Yōon — Combination Sounds"
          badge="33 chars"
          badgeColor="bg-violet-100 text-violet-700"
          description="i-column + small や/ゆ/よ — e.g. きゃ (kya), しゅ (shu), ちょ (cho)"
          defaultOpen={false}
        >
          <YouonSection
            chars={byCategory('youon')}
            kanaType={kanaType}
            highlighted={highlightedId}
            onSelect={onSelect}
          />
        </Section>
      )}

      {/* Sokuon */}
      {byCategory('sokuon').length > 0 && (
        <Section
          title="Sokuon — Double-consonant Marker"
          badge="1 char"
          badgeColor="bg-gray-100 text-gray-600"
          description="Small tsu (っ/ッ) — not quizzed, shown for reference"
          defaultOpen={false}
        >
          <SokuonSection chars={byCategory('sokuon')} highlighted={highlightedId} onSelect={onSelect} />
        </Section>
      )}
    </div>
  );
}
