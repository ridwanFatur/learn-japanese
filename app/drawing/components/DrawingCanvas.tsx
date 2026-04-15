'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface Props {
  referenceCharacter: string;
}

export default function DrawingCanvas({ referenceCharacter }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [penSize, setPenSize] = useState(6);
  const [strokeCount, setStrokeCount] = useState(0);

  const getCtx = () => canvasRef.current?.getContext('2d') ?? null;

  const getPos = (canvas: HTMLCanvasElement, clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDraw = useCallback((x: number, y: number) => {
    const ctx = getCtx();
    if (!ctx) return;
    isDrawingRef.current = true;
    lastPosRef.current = { x, y };
    ctx.beginPath();
    ctx.arc(x, y, penSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    setStrokeCount((n) => n + 1);
  }, [penSize]);

  const draw = useCallback((x: number, y: number) => {
    if (!isDrawingRef.current || !lastPosRef.current) return;
    const ctx = getCtx();
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPosRef.current = { x, y };
  }, [penSize]);

  const endDraw = useCallback(() => {
    isDrawingRef.current = false;
    lastPosRef.current = null;
  }, []);

  // Mouse handlers
  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getPos(e.currentTarget, e.clientX, e.clientY);
    startDraw(pos.x, pos.y);
  };
  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getPos(e.currentTarget, e.clientX, e.clientY);
    draw(pos.x, pos.y);
  };

  // Touch handlers via useEffect (needs { passive: false })
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const pos = getPos(canvas, touch.clientX, touch.clientY);
      startDraw(pos.x, pos.y);
    };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const pos = getPos(canvas, touch.clientX, touch.clientY);
      draw(pos.x, pos.y);
    };
    const onTouchEnd = () => endDraw();

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, [startDraw, draw, endDraw]);

  const clearCanvas = useCallback(() => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 w-full max-w-md">
        <button
          onClick={clearCanvas}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Clear
        </button>

        <button
          onClick={() => setShowGuide((g) => !g)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
            showGuide
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
          }`}
        >
          {showGuide ? 'Guide: ON' : 'Guide: OFF'}
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-gray-400">Pen:</span>
          {[4, 6, 10].map((size) => (
            <button
              key={size}
              onClick={() => setPenSize(size)}
              className={`rounded-full transition-all border-2 ${
                penSize === size ? 'border-indigo-600' : 'border-gray-200'
              }`}
              style={{ width: size * 3, height: size * 3 }}
              title={`${size}px`}
            />
          ))}
        </div>
      </div>

      {/* Canvas wrapper */}
      <div className="relative w-full max-w-md aspect-square rounded-2xl border-2 border-gray-200 bg-white overflow-hidden shadow-inner">
        {/* Reference guide overlay */}
        {showGuide && referenceCharacter && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <span
              className="text-indigo-200 font-medium"
              style={{ fontSize: '60%', lineHeight: 1 }}
            >
              {referenceCharacter}
            </span>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={480}
          height={480}
          className="w-full h-full cursor-crosshair"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
        />
      </div>

      {/* Stroke counter */}
      <p className="text-xs text-gray-400">Strokes: {strokeCount}</p>
    </div>
  );
}
