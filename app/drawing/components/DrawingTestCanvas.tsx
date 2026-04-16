'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { RawStroke, StrokePoint } from '@/lib/types';
import { douglasPeucker, drawCatmullRom } from '@/lib/utils/strokeValidation';

interface Props {
  /** Expected stroke count shown as a hint below the canvas */
  expectedStrokes?: number;
  penSize?: number;
  onSubmit: (strokes: RawStroke[]) => void;
  /** When true, the canvas auto-calls onSubmit (timer expiry) */
  autoSubmit?: boolean;
  onAutoSubmitHandled?: () => void;
}

export interface DrawingTestCanvasHandle {
  triggerSubmit: () => void;
  clear: () => void;
}

const CANVAS_SIZE = 480;
const PEN_COLOR = '#1e1b4b';

const DrawingTestCanvas = forwardRef<DrawingTestCanvasHandle, Props>(
  function DrawingTestCanvas(
    { expectedStrokes, penSize = 6, onSubmit, autoSubmit = false, onAutoSubmitHandled },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDrawingRef = useRef(false);
    const currentPointsRef = useRef<StrokePoint[]>([]);
    const completedStrokesRef = useRef<RawStroke[]>([]);
    const [strokeCount, setStrokeCount] = useState(0);
    const [hasStrokes, setHasStrokes] = useState(false);

    const getCtx = () => canvasRef.current?.getContext('2d') ?? null;

    const getPos = (canvas: HTMLCanvasElement, clientX: number, clientY: number): StrokePoint => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      };
    };

    /** Redraw all completed strokes from scratch. */
    const redrawAll = useCallback((ctx: CanvasRenderingContext2D, strokes: RawStroke[], color: string) => {
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      for (const stroke of strokes) {
        drawCatmullRom(ctx, stroke, penSize, color);
      }
    }, [penSize]);

    const finishStroke = useCallback(() => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;

      const raw = currentPointsRef.current;
      currentPointsRef.current = [];
      if (raw.length === 0) return;

      // Simplify raw points
      const simplified = douglasPeucker(raw, 8);

      // Add to completed strokes
      completedStrokesRef.current = [...completedStrokesRef.current, simplified];
      const newCount = completedStrokesRef.current.length;
      setStrokeCount(newCount);
      setHasStrokes(true);

      // Redraw all strokes with smooth curves
      const ctx = getCtx();
      if (ctx) redrawAll(ctx, completedStrokesRef.current, PEN_COLOR);
    }, [redrawAll]);

    const startStroke = useCallback((x: number, y: number) => {
      const ctx = getCtx();
      if (!ctx) return;
      isDrawingRef.current = true;
      currentPointsRef.current = [{ x, y }];
      // Draw initial dot
      ctx.beginPath();
      ctx.arc(x, y, penSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = PEN_COLOR;
      ctx.fill();
    }, [penSize]);

    const continueStroke = useCallback((x: number, y: number) => {
      if (!isDrawingRef.current) return;
      const ctx = getCtx();
      if (!ctx) return;

      const pts = currentPointsRef.current;
      const last = pts[pts.length - 1];
      pts.push({ x, y });

      // Draw raw line segment incrementally for responsive feel
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.strokeStyle = PEN_COLOR;
      ctx.lineWidth = penSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }, [penSize]);

    // Mouse handlers
    const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
      const pos = getPos(e.currentTarget, e.clientX, e.clientY);
      startStroke(pos.x, pos.y);
    };
    const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
      const pos = getPos(e.currentTarget, e.clientX, e.clientY);
      continueStroke(pos.x, pos.y);
    };

    // Touch handlers (need passive:false to prevent scroll)
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const onTouchStart = (e: TouchEvent) => {
        e.preventDefault();
        const t = e.touches[0];
        const pos = getPos(canvas, t.clientX, t.clientY);
        startStroke(pos.x, pos.y);
      };
      const onTouchMove = (e: TouchEvent) => {
        e.preventDefault();
        const t = e.touches[0];
        const pos = getPos(canvas, t.clientX, t.clientY);
        continueStroke(pos.x, pos.y);
      };
      const onTouchEnd = () => finishStroke();

      canvas.addEventListener('touchstart', onTouchStart, { passive: false });
      canvas.addEventListener('touchmove', onTouchMove, { passive: false });
      canvas.addEventListener('touchend', onTouchEnd);
      return () => {
        canvas.removeEventListener('touchstart', onTouchStart);
        canvas.removeEventListener('touchmove', onTouchMove);
        canvas.removeEventListener('touchend', onTouchEnd);
      };
    }, [startStroke, continueStroke, finishStroke]);

    const handleClear = () => {
      completedStrokesRef.current = [];
      currentPointsRef.current = [];
      isDrawingRef.current = false;
      setStrokeCount(0);
      setHasStrokes(false);
      const ctx = getCtx();
      if (ctx) ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    };

    const handleSubmit = useCallback(() => {
      onSubmit(completedStrokesRef.current);
    }, [onSubmit]);

    // Expose imperative handle for auto-submit on timer expiry
    useImperativeHandle(ref, () => ({
      triggerSubmit: handleSubmit,
      clear: handleClear,
    }));

    // Auto-submit when parent signals timer expiry
    useEffect(() => {
      if (autoSubmit) {
        handleSubmit();
        onAutoSubmitHandled?.();
      }
    }, [autoSubmit, handleSubmit, onAutoSubmitHandled]);

    const strokeLabel =
      expectedStrokes != null
        ? `${strokeCount} / ${expectedStrokes} strokes`
        : `${strokeCount} stroke${strokeCount !== 1 ? 's' : ''}`;

    return (
      <div className="flex flex-col items-center gap-4">
        {/* Toolbar */}
        <div className="flex items-center gap-3 w-full max-w-md">
          <button
            onClick={handleClear}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Clear
          </button>
          <div className="ml-auto">
            <span
              className={`text-sm font-medium px-3 py-1 rounded-full ${
                expectedStrokes != null && strokeCount > expectedStrokes
                  ? 'bg-red-100 text-red-700'
                  : expectedStrokes != null && strokeCount === expectedStrokes
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {strokeLabel}
            </span>
          </div>
        </div>

        {/* Canvas */}
        <div className="relative w-full max-w-md aspect-square rounded-2xl border-2 border-gray-200 bg-white overflow-hidden shadow-inner">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="w-full h-full cursor-crosshair"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={finishStroke}
            onMouseLeave={finishStroke}
          />
        </div>

        {/* Submit button */}
        <button
          onClick={handleSubmit}
          disabled={!hasStrokes}
          className="w-full max-w-md py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700 active:scale-95 shadow"
        >
          Submit Drawing
        </button>
      </div>
    );
  }
);

export default DrawingTestCanvas;
