import { CharStrokeData, StrokeAngle } from '@/lib/types';

// ─── Direction helpers ────────────────────────────────────────────────────────
// angle: 0=right(→), 45=down-right(↘), 90=down(↓), 135=down-left(↙), 180=left(←)

/** Horizontal right */
const H  = (tol = 60): StrokeAngle => ({ angle: 0,   tolerance: tol });
/** Vertical down */
const V  = (tol = 70): StrokeAngle => ({ angle: 90,  tolerance: tol });
/** Diagonal down-right */
const DR = (tol = 60): StrokeAngle => ({ angle: 45,  tolerance: tol });
/** Diagonal down-left */
const DL = (tol = 60): StrokeAngle => ({ angle: 135, tolerance: tol });
/** Complex / curved stroke — very lenient (±90°) */
const C  = (): StrokeAngle => ({ angle: 90, tolerance: 90 });
/** Diacritic mark (゛dakuten — short stroke, very lenient) */
const M  = (): StrokeAngle => ({ angle: 45, tolerance: 90 });
/** Handakuten circle (゜— circular, direction-agnostic) */
const O  = (): StrokeAngle => ({ angle: 0,  tolerance: 90 });

// ─── Hiragana gojuuon ─────────────────────────────────────────────────────────

const hiraganaBase: Record<string, StrokeAngle[]> = {
  // A row
  'あ': [H(), V(), C()],
  'い': [V(), V()],
  'う': [C(), C()],
  'え': [H(), C()],
  'お': [H(), V(), C()],
  // KA row
  'か': [H(), V(), C()],
  'き': [H(), H(), V(), C()],
  'く': [DL()],
  'け': [V(), H(), C()],
  'こ': [H(), H()],
  // SA row
  'さ': [H(), DL(), V()],
  'し': [V()],
  'す': [H(), C()],
  'せ': [H(), V(), H()],
  'そ': [H(), C()],
  // TA row
  'た': [H(), V(), DR(), C()],
  'ち': [DR(), C()],
  'つ': [DR()],
  'て': [H()],
  'と': [V(), C()],
  // NA row
  'な': [H(), V(), DL(), C()],
  'に': [V(), H(), V()],
  'ぬ': [V(), C()],
  'ね': [H(), C()],
  'の': [C()],
  // HA row
  'は': [V(), H(), C()],
  'ひ': [C(), C()],
  'ふ': [H(), H(), C(), C()],
  'へ': [DR()],
  'ほ': [V(), H(), V(), C()],
  // MA row
  'ま': [H(), H(), C()],
  'み': [C(), C()],
  'む': [H(), C(), C()],
  'め': [DR(), C()],
  'も': [H(), H(), V()],
  // YA row
  'や': [DR(), V(), H()],
  'ゆ': [V(), C()],
  'よ': [H(), H(), V()],
  // RA row
  'ら': [DR(), C()],
  'り': [V(), V()],
  'る': [C(), C()],
  'れ': [V(), C()],
  'ろ': [C()],
  // WA row
  'わ': [V(), C()],
  'を': [H(), H(), C()],
  // N
  'ん': [C()],
};

// ─── Katakana gojuuon ─────────────────────────────────────────────────────────

const katakanaBase: Record<string, StrokeAngle[]> = {
  // A row
  'ア': [H(), DL()],
  'イ': [DL(), V()],
  'ウ': [H(), DL(), V()],
  'エ': [H(), V(), H()],
  'オ': [H(), V(), DR()],
  // KA row
  'カ': [H(), DL()],
  'キ': [H(), H(), V()],
  'ク': [DR(), DL()],
  'ケ': [V(), H(), DR()],
  'コ': [H(), V()],
  // SA row
  'サ': [H(), DL(), V()],
  'シ': [DR(), DR(), DL()],
  'ス': [DR(), C()],
  'セ': [H(), C()],
  'ソ': [DR(), V()],
  // TA row
  'タ': [H(), DR(), V()],
  'チ': [H(), DR(), V()],
  'ツ': [DR(), DR(), V()],
  'テ': [H(), H(), V()],
  'ト': [V(), H()],
  // NA row
  'ナ': [H(), V()],
  'ニ': [H(), H(), V()],
  'ヌ': [H(), DL()],
  'ネ': [H(), V(), DL(), DR()],
  'ノ': [DL()],
  // HA row
  'ハ': [DL(), DR()],
  'ヒ': [V(), H()],
  'フ': [H()],
  'ヘ': [DR()],
  'ホ': [V(), H(), V(), DR()],
  // MA row
  'マ': [H(), DL()],
  'ミ': [H(), H(), H()],
  'ム': [DR(), C()],
  'メ': [DR(), DL()],
  'モ': [H(), H(), V()],
  // YA row
  'ヤ': [DR(), V(), H()],
  'ユ': [H(), V()],
  'ヨ': [H(), V(), H()],
  // RA row
  'ラ': [H(), DL()],
  'リ': [V(), V()],
  'ル': [V(), C()],
  'レ': [V()],
  'ロ': [H(), V(), C()],
  // WA row
  'ワ': [V(), H()],
  'ヲ': [H(), H(), V()],
  // N
  'ン': [DR(), V()],
};

// ─── Build full data from base + diacritics ───────────────────────────────────

function withDakuten(base: string, strokes: StrokeAngle[]): CharStrokeData {
  return { character: base, strokes: [...strokes, M(), M()] };
}

function withHandakuten(base: string, strokes: StrokeAngle[]): CharStrokeData {
  return { character: base, strokes: [...strokes, O()] };
}

const hiraganaDakuon: CharStrokeData[] = [
  withDakuten('が', hiraganaBase['か']),
  withDakuten('ぎ', hiraganaBase['き']),
  withDakuten('ぐ', hiraganaBase['く']),
  withDakuten('げ', hiraganaBase['け']),
  withDakuten('ご', hiraganaBase['こ']),
  withDakuten('ざ', hiraganaBase['さ']),
  withDakuten('じ', hiraganaBase['し']),
  withDakuten('ず', hiraganaBase['す']),
  withDakuten('ぜ', hiraganaBase['せ']),
  withDakuten('ぞ', hiraganaBase['そ']),
  withDakuten('だ', hiraganaBase['た']),
  withDakuten('ぢ', hiraganaBase['ち']),
  withDakuten('づ', hiraganaBase['つ']),
  withDakuten('で', hiraganaBase['て']),
  withDakuten('ど', hiraganaBase['と']),
  withDakuten('ば', hiraganaBase['は']),
  withDakuten('び', hiraganaBase['ひ']),
  withDakuten('ぶ', hiraganaBase['ふ']),
  withDakuten('べ', hiraganaBase['へ']),
  withDakuten('ぼ', hiraganaBase['ほ']),
];

const hiraganaHandakuon: CharStrokeData[] = [
  withHandakuten('ぱ', hiraganaBase['は']),
  withHandakuten('ぴ', hiraganaBase['ひ']),
  withHandakuten('ぷ', hiraganaBase['ふ']),
  withHandakuten('ぺ', hiraganaBase['へ']),
  withHandakuten('ぽ', hiraganaBase['ほ']),
];

const katakanaDakuon: CharStrokeData[] = [
  withDakuten('ガ', katakanaBase['カ']),
  withDakuten('ギ', katakanaBase['キ']),
  withDakuten('グ', katakanaBase['ク']),
  withDakuten('ゲ', katakanaBase['ケ']),
  withDakuten('ゴ', katakanaBase['コ']),
  withDakuten('ザ', katakanaBase['サ']),
  withDakuten('ジ', katakanaBase['シ']),
  withDakuten('ズ', katakanaBase['ス']),
  withDakuten('ゼ', katakanaBase['セ']),
  withDakuten('ゾ', katakanaBase['ソ']),
  withDakuten('ダ', katakanaBase['タ']),
  withDakuten('ヂ', katakanaBase['チ']),
  withDakuten('ヅ', katakanaBase['ツ']),
  withDakuten('デ', katakanaBase['テ']),
  withDakuten('ド', katakanaBase['ト']),
  withDakuten('バ', katakanaBase['ハ']),
  withDakuten('ビ', katakanaBase['ヒ']),
  withDakuten('ブ', katakanaBase['フ']),
  withDakuten('ベ', katakanaBase['ヘ']),
  withDakuten('ボ', katakanaBase['ホ']),
];

const katakanaHandakuon: CharStrokeData[] = [
  withHandakuten('パ', katakanaBase['ハ']),
  withHandakuten('ピ', katakanaBase['ヒ']),
  withHandakuten('プ', katakanaBase['フ']),
  withHandakuten('ペ', katakanaBase['ヘ']),
  withHandakuten('ポ', katakanaBase['ホ']),
];

// ─── Combined export ──────────────────────────────────────────────────────────

const hiraganaGojuuonEntries: CharStrokeData[] = Object.entries(hiraganaBase).map(
  ([character, strokes]) => ({ character, strokes })
);

const katakanaGojuuonEntries: CharStrokeData[] = Object.entries(katakanaBase).map(
  ([character, strokes]) => ({ character, strokes })
);

export const strokeOrderData: CharStrokeData[] = [
  ...hiraganaGojuuonEntries,
  ...hiraganaDakuon,
  ...hiraganaHandakuon,
  ...katakanaGojuuonEntries,
  ...katakanaDakuon,
  ...katakanaHandakuon,
];

export const strokeOrderMap = new Map<string, CharStrokeData>(
  strokeOrderData.map((d) => [d.character, d])
);

/** Look up stroke data for a character. Handles single kana or youon combos. */
export function getStrokeData(character: string): CharStrokeData | null {
  if (strokeOrderMap.has(character)) return strokeOrderMap.get(character)!;
  // Handle multi-codepoint (e.g. youon: きゃ)
  const chars = [...character];
  if (chars.length > 1) {
    const merged: StrokeAngle[] = [];
    for (const ch of chars) {
      const data = strokeOrderMap.get(ch);
      if (!data) return null;
      merged.push(...data.strokes);
    }
    return { character, strokes: merged };
  }
  return null;
}
