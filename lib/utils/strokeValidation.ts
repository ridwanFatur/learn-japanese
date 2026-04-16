'use client';

import { CharStrokeData, KanaCharacter, QuestionEvaluation, RawStroke, StrokeAngle, StrokePoint } from '@/lib/types';

// ─── Point geometry ───────────────────────────────────────────────────────────

function dist(a: StrokePoint, b: StrokePoint): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

/** Shortest angular difference between two angles (0–360), returned 0–180. */
function angleDiff(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** Displacement angle from first → last point of a stroke, in degrees. */
function strokeAngle(pts: StrokePoint[]): number {
  if (pts.length < 2) return 0;
  const dx = pts[pts.length - 1].x - pts[0].x;
  const dy = pts[pts.length - 1].y - pts[0].y;
  // Handle near-zero displacement (dot-like stroke)
  if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return 90; // treat as vertical/dot
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

// ─── Douglas-Peucker simplification ──────────────────────────────────────────

function perpendicularDist(pt: StrokePoint, a: StrokePoint, b: StrokePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return dist(pt, a);
  const t = Math.max(0, Math.min(1, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / len2));
  return dist(pt, { x: a.x + t * dx, y: a.y + t * dy });
}

function dpReduce(pts: StrokePoint[], lo: number, hi: number, eps: number, out: boolean[]): void {
  if (hi <= lo + 1) return;
  let maxDist = 0;
  let maxIdx = lo;
  for (let i = lo + 1; i < hi; i++) {
    const d = perpendicularDist(pts[i], pts[lo], pts[hi]);
    if (d > maxDist) { maxDist = d; maxIdx = i; }
  }
  if (maxDist > eps) {
    out[maxIdx] = true;
    dpReduce(pts, lo, maxIdx, eps, out);
    dpReduce(pts, maxIdx, hi, eps, out);
  }
}

export function douglasPeucker(pts: StrokePoint[], epsilon = 8): StrokePoint[] {
  if (pts.length <= 2) return pts;
  const keep = new Array<boolean>(pts.length).fill(false);
  keep[0] = true;
  keep[pts.length - 1] = true;
  dpReduce(pts, 0, pts.length - 1, epsilon, keep);
  return pts.filter((_, i) => keep[i]);
}

// ─── Catmull-Rom spline drawing ───────────────────────────────────────────────

/**
 * Draws a smooth Catmull-Rom spline through the given points onto ctx.
 * Converts to cubic Bézier for native canvas rendering.
 */
export function drawCatmullRom(
  ctx: CanvasRenderingContext2D,
  pts: StrokePoint[],
  lineWidth: number,
  color: string,
): void {
  if (pts.length === 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, lineWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    return;
  }

  if (pts.length === 2) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Duplicate endpoints so the spline passes through all original points
  const p: StrokePoint[] = [pts[0], ...pts, pts[pts.length - 1]];

  ctx.beginPath();
  ctx.moveTo(p[1].x, p[1].y);

  for (let i = 1; i < p.length - 2; i++) {
    const p0 = p[i - 1], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2];
    // Catmull-Rom → cubic Bézier control points (tension = 1/3)
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Smooths a raw stroke: simplify via Douglas-Peucker, then redraw via
 * Catmull-Rom on the given canvas context.
 * Returns the simplified key points for storage.
 */
export function smoothAndRedrawStroke(
  ctx: CanvasRenderingContext2D,
  rawPts: StrokePoint[],
  lineWidth: number,
  color: string,
): StrokePoint[] {
  const simplified = douglasPeucker(rawPts, 8);
  drawCatmullRom(ctx, simplified, lineWidth, color);
  return simplified;
}

// ─── Stroke order validation ──────────────────────────────────────────────────

/**
 * Validates each drawn stroke against expected stroke directions.
 * Assumes drawnStrokes.length === expected.length (caller must check).
 * Returns a 0–1 score representing the fraction of correctly ordered strokes.
 */
export function validateStrokeOrder(
  drawnStrokes: RawStroke[],
  expected: StrokeAngle[],
): number {
  let matches = 0;
  const n = Math.min(drawnStrokes.length, expected.length);
  for (let i = 0; i < n; i++) {
    const angle = strokeAngle(drawnStrokes[i]);
    const diff = angleDiff(angle, expected[i].angle);
    if (diff <= expected[i].tolerance) matches++;
  }
  return n === 0 ? 1 : matches / n;
}

// ─── Shape similarity via offscreen canvas ────────────────────────────────────

/** Two-pass box dilation using prefix sums. Fast: O(size²). */
function dilate(mask: Uint8Array, size: number, radius: number): Uint8Array {
  const temp = new Uint8Array(size * size);
  const result = new Uint8Array(size * size);
  const prefix = new Int32Array(size + 1);

  // Horizontal pass
  for (let y = 0; y < size; y++) {
    const base = y * size;
    prefix[0] = 0;
    for (let x = 0; x < size; x++) prefix[x + 1] = prefix[x] + mask[base + x];
    for (let x = 0; x < size; x++) {
      const lo = Math.max(0, x - radius);
      const hi = Math.min(size - 1, x + radius);
      temp[base + x] = prefix[hi + 1] - prefix[lo] > 0 ? 1 : 0;
    }
  }

  // Vertical pass on temp
  for (let x = 0; x < size; x++) {
    prefix[0] = 0;
    for (let y = 0; y < size; y++) prefix[y + 1] = prefix[y] + temp[y * size + x];
    for (let y = 0; y < size; y++) {
      const lo = Math.max(0, y - radius);
      const hi = Math.min(size - 1, y + radius);
      result[y * size + x] = prefix[hi + 1] - prefix[lo] > 0 ? 1 : 0;
    }
  }
  return result;
}

/**
 * Computes shape similarity between the user's strokes and the reference
 * character. Uses an F1-like score (harmonic mean of precision and recall)
 * with generous dilation for tolerance.
 *
 * Returns a 0–1 score.
 */
export function computeShapeSimilarity(
  userStrokes: RawStroke[],
  character: string,
  canvasSize = 480,
  penSize = 6,
): number {
  // ── Reference canvas ────────────────────────────────────────────────────────
  const refCanvas = document.createElement('canvas');
  refCanvas.width = canvasSize;
  refCanvas.height = canvasSize;
  const refCtx = refCanvas.getContext('2d')!;
  // Use a large font so the glyph fills ~72% of the canvas
  refCtx.font = `bold ${Math.floor(canvasSize * 0.72)}px sans-serif`;
  refCtx.textAlign = 'center';
  refCtx.textBaseline = 'middle';
  refCtx.fillStyle = '#000000';
  refCtx.fillText(character, canvasSize / 2, canvasSize / 2);

  const refImgData = refCtx.getImageData(0, 0, canvasSize, canvasSize);
  const refMask = new Uint8Array(canvasSize * canvasSize);
  for (let i = 0; i < canvasSize * canvasSize; i++) {
    refMask[i] = refImgData.data[i * 4 + 3] > 40 ? 1 : 0;
  }

  // ── User canvas ─────────────────────────────────────────────────────────────
  const userCanvas = document.createElement('canvas');
  userCanvas.width = canvasSize;
  userCanvas.height = canvasSize;
  const userCtx = userCanvas.getContext('2d')!;
  userCtx.strokeStyle = '#000000';
  userCtx.fillStyle = '#000000';
  userCtx.lineWidth = penSize;
  userCtx.lineCap = 'round';
  userCtx.lineJoin = 'round';

  for (const stroke of userStrokes) {
    if (stroke.length === 0) continue;
    if (stroke.length === 1) {
      userCtx.beginPath();
      userCtx.arc(stroke[0].x, stroke[0].y, penSize / 2, 0, Math.PI * 2);
      userCtx.fill();
      continue;
    }
    userCtx.beginPath();
    userCtx.moveTo(stroke[0].x, stroke[0].y);
    for (let i = 1; i < stroke.length; i++) {
      userCtx.lineTo(stroke[i].x, stroke[i].y);
    }
    userCtx.stroke();
  }

  const userImgData = userCtx.getImageData(0, 0, canvasSize, canvasSize);
  const userMask = new Uint8Array(canvasSize * canvasSize);
  for (let i = 0; i < canvasSize * canvasSize; i++) {
    userMask[i] = userImgData.data[i * 4 + 3] > 40 ? 1 : 0;
  }

  // ── F1-like score with dilation ─────────────────────────────────────────────
  const DILATION = 38; // generous tolerance (~8% of canvas width)

  const refDilated = dilate(refMask, canvasSize, DILATION);
  const userDilated = dilate(userMask, canvasSize, Math.round(DILATION * 0.6));

  let userPixels = 0, precisionHits = 0;
  let refPixels = 0, recallHits = 0;

  for (let i = 0; i < canvasSize * canvasSize; i++) {
    if (userMask[i]) {
      userPixels++;
      if (refDilated[i]) precisionHits++;
    }
    if (refMask[i]) {
      refPixels++;
      if (userDilated[i]) recallHits++;
    }
  }

  if (userPixels === 0 || refPixels === 0) return 0;

  const precision = precisionHits / userPixels;
  const recall = recallHits / refPixels;
  if (precision + recall === 0) return 0;
  return (2 * precision * recall) / (precision + recall);
}

// ─── Master evaluation ────────────────────────────────────────────────────────

/**
 * Evaluates a complete drawing attempt.
 * Stroke count is a hard gate: wrong count → totalScore = 0.
 * Stroke order score (40%) + shape similarity (60%) = totalScore 0–100.
 * Pass threshold: 55.
 */
export function evaluateDrawing(
  userStrokes: RawStroke[],
  character: KanaCharacter,
  strokeData: CharStrokeData | null,
): QuestionEvaluation {
  const shapeScore = computeShapeSimilarity(userStrokes, character.character);

  if (!strokeData || strokeData.strokes.length === 0) {
    // No reference data — shape similarity only
    const total = shapeScore * 100;
    return {
      character,
      userStrokes,
      strokeCountCorrect: true,
      strokeOrderScore: 1,
      shapeSimilarityScore: shapeScore,
      totalScore: total,
      passed: total >= 55,
    };
  }

  const expectedCount = strokeData.strokes.length;
  const strokeCountCorrect = userStrokes.length === expectedCount;

  if (!strokeCountCorrect) {
    return {
      character,
      userStrokes,
      strokeCountCorrect: false,
      strokeOrderScore: 0,
      shapeSimilarityScore: shapeScore,
      totalScore: 0,
      passed: false,
    };
  }

  const strokeOrderScore = validateStrokeOrder(userStrokes, strokeData.strokes);
  const total = strokeOrderScore * 0.4 * 100 + shapeScore * 0.6 * 100;

  return {
    character,
    userStrokes,
    strokeCountCorrect: true,
    strokeOrderScore,
    shapeSimilarityScore: shapeScore,
    totalScore: Math.round(total),
    passed: total >= 55,
  };
}
