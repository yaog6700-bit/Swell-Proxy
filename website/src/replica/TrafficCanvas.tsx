import { useEffect, useRef } from 'react';

interface TrafficCanvasProps {
  upload: number[];
  download: number[];
  height?: number;
}

// Exact port of AnywhereWinUI/Controls/Win2DTrafficChart.xaml.cs:
// - 3 horizontal guide lines at height * 1/4, 2/4, 3/4 with Color.FromArgb(22, 128, 128, 128)
// - Smooth decaying _smoothMax scale
// - Catmull-Rom -> Cubic Bezier (tension = 0.2f) with vertical linear gradient fill (alpha 64 -> 0)
// - Upload (#34D399) and Download (#60A5FA), 2px stroke
export function TrafficCanvas({ upload, download, height = 148 }: TrafficCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smoothMaxRef = useRef<number>(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = window.devicePixelRatio || 1;
      const w = rect.width;
      const h = rect.height;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const len = Math.max(upload.length, download.length);
      if (len < 2) {
        ctx.restore();
        return;
      }

      const rawMax = Math.max(1, ...upload, ...download);
      const targetMax = Math.max(rawMax * 1.12, 1);
      if (targetMax >= smoothMaxRef.current) {
        smoothMaxRef.current = targetMax;
      } else {
        smoothMaxRef.current = smoothMaxRef.current * 0.85 + targetMax * 0.15;
      }
      const maxValue = Math.max(smoothMaxRef.current, 1);

      // 3 guide lines (Win2DTrafficChart.xaml.cs lines 262-267)
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.10)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const y = Math.round((h * i) / 4) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const stepX = w / (len - 1);
      const topPadding = 6;
      const bottomPadding = 3;
      const minY = topPadding;
      const maxY = Math.max(topPadding + 1, h - bottomPadding);
      const drawHeight = maxY - minY;

      const drawSmoothCurve = (data: number[], rgb: string, hex: string) => {
        const X = (i: number) => i * stepX;
        const Y = (i: number) => {
          const clampedIdx = Math.max(0, Math.min(data.length - 1, i));
          const ratio = Math.max(0, Math.min(1, data[clampedIdx] / maxValue));
          return minY + drawHeight - ratio * drawHeight;
        };

        const tension = 0.2;

        // Fill path
        ctx.beginPath();
        ctx.moveTo(X(0), h);
        ctx.lineTo(X(0), Y(0));
        for (let i = 0; i < data.length - 1; i++) {
          const p0x = X(i - 1), p0y = Y(i - 1);
          const p1x = X(i), p1y = Y(i);
          const p2x = X(i + 1), p2y = Y(i + 1);
          const p3x = X(Math.min(i + 2, data.length - 1));
          const p3y = Y(Math.min(i + 2, data.length - 1));

          const cp1x = p1x + (p2x - p0x) * tension;
          const cp1y = Math.max(minY, Math.min(maxY, p1y + (p2y - p0y) * tension));
          const cp2x = p2x - (p3x - p1x) * tension;
          const cp2y = Math.max(minY, Math.min(maxY, p2y - (p3y - p1y) * tension));

          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2x, p2y);
        }
        ctx.lineTo(X(data.length - 1), h);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, `rgba(${rgb}, 0.25)`);
        grad.addColorStop(1, `rgba(${rgb}, 0.0)`);
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke path
        ctx.beginPath();
        ctx.moveTo(X(0), Y(0));
        for (let i = 0; i < data.length - 1; i++) {
          const p0x = X(i - 1), p0y = Y(i - 1);
          const p1x = X(i), p1y = Y(i);
          const p2x = X(i + 1), p2y = Y(i + 1);
          const p3x = X(Math.min(i + 2, data.length - 1));
          const p3y = Y(Math.min(i + 2, data.length - 1));

          const cp1x = p1x + (p2x - p0x) * tension;
          const cp1y = Math.max(minY, Math.min(maxY, p1y + (p2y - p0y) * tension));
          const cp2x = p2x - (p3x - p1x) * tension;
          const cp2y = Math.max(minY, Math.min(maxY, p2y - (p3y - p1y) * tension));

          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2x, p2y);
        }
        ctx.strokeStyle = hex;
        ctx.lineWidth = 2;
        ctx.stroke();
      };

      drawSmoothCurve(upload, '52, 211, 153', '#34d399');
      drawSmoothCurve(download, '96, 165, 250', '#60a5fa');

      ctx.restore();
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [upload, download]);

  return (
    <div className="relative w-full select-none" style={{ height }}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
