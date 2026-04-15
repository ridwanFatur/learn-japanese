'use client';

import { KanaCharacter } from '@/lib/types';
import {
  GOJUUON_ROW_ORDER,
  GOJUUON_ROW_LABELS,
  GOJUUON_COLUMNS,
  getCharacterAtPosition,
} from '@/lib/helpers';

interface Props {
  hiraganaChars: KanaCharacter[];
  katakanaChars: KanaCharacter[];
}

export default function ComparisonView({ hiraganaChars, katakanaChars }: Props) {
  const gridRows = GOJUUON_ROW_ORDER.filter((row) => row !== 'n');
  const hiraganaN = hiraganaChars.find((c) => c.row === 'n');
  const katakanaN = katakanaChars.find((c) => c.row === 'n');

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-center text-sm w-full">
        <thead>
          <tr>
            <th className="p-2 text-xs font-semibold text-gray-400 uppercase" />
            {GOJUUON_COLUMNS.map((col) => (
              <th key={col} className="p-2 text-xs font-semibold text-gray-400 uppercase">
                {col.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gridRows.map((row) => (
            <tr key={row} className="border-b border-gray-100">
              <td className="py-2 px-3 text-xs font-semibold text-gray-400 uppercase">
                {GOJUUON_ROW_LABELS[row]}
              </td>
              {GOJUUON_COLUMNS.map((col) => {
                const h = getCharacterAtPosition(hiraganaChars, row, col);
                const k = getCharacterAtPosition(katakanaChars, row, col);
                return (
                  <td key={col} className="p-1">
                    {h && k ? (
                      <div className="flex flex-col items-center gap-0.5 min-w-[3.5rem]">
                        <div className="flex items-center justify-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2">
                          <span className="text-xl text-indigo-600 font-medium w-6">{h.character}</span>
                          <span className="text-gray-300 text-xs">|</span>
                          <span className="text-xl text-violet-600 font-medium w-6">{k.character}</span>
                        </div>
                        <span className="text-xs text-gray-400">{h.romaji}</span>
                      </div>
                    ) : (
                      <div className="min-w-[3.5rem] h-10" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* ん vs ン row */}
          {hiraganaN && katakanaN && (
            <tr>
              <td className="py-2 px-3 text-xs font-semibold text-gray-400 uppercase">N</td>
              <td className="p-1">
                <div className="flex flex-col items-center gap-0.5 min-w-[3.5rem]">
                  <div className="flex items-center justify-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2">
                    <span className="text-xl text-indigo-600 font-medium">{hiraganaN.character}</span>
                    <span className="text-gray-300 text-xs">|</span>
                    <span className="text-xl text-violet-600 font-medium">{katakanaN.character}</span>
                  </div>
                  <span className="text-xs text-gray-400">n</span>
                </div>
              </td>
              {GOJUUON_COLUMNS.slice(1).map((col) => (
                <td key={col} className="p-1">
                  <div className="min-w-[3.5rem] h-10" />
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <span className="text-lg text-indigo-600 font-medium">あ</span>
          <span>Hiragana</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg text-violet-600 font-medium">ア</span>
          <span>Katakana</span>
        </div>
      </div>
    </div>
  );
}
