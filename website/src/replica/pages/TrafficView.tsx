import { useState } from 'react';
import { FluentIcon } from '../FluentIcon';
import { DAILY_BARS_30, formatBytes, formatSpeed, YEAR_HEATMAP_WEEKS } from '../model';
import { useSwell } from '../store';

export function TrafficView() {
  const { isRunning, uploadSpeed, downloadSpeed, sessionUpload, sessionDownload, connections } = useSwell();
  const [heatmapMode, setHeatmapMode] = useState<'daily' | 'weekly' | 'cumulative'>('daily');

  const sessionTotal = sessionUpload + sessionDownload;
  const monthUp = 6_840_000_000 + sessionUpload;
  const monthDown = 36_640_000_000 + sessionDownload;
  const monthTotal = monthUp + monthDown;

  const maxDaily = Math.max(...DAILY_BARS_30.map((b) => b.upMb + b.downMb));

  const levelColor = (lv: number) => {
    if (lv === 0) return 'rgba(148,163,184,0.12)';
    if (lv === 1) return 'rgba(76,194,255,0.25)';
    if (lv === 2) return 'rgba(76,194,255,0.48)';
    if (lv === 3) return 'rgba(76,194,255,0.75)';
    return '#4cc2ff';
  };

  return (
    <div className="swell-scroll h-full overflow-y-auto px-6 pt-3 pb-6 space-y-5">
      <div>
        <h2 className="text-[20px] font-semibold tracking-tight">Traffic &amp; Analytics</h2>
        <p className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
          Real-time monitoring of current session and historical network traffic statistics
        </p>
      </div>

      {/* Row 0: Live Speed | Core Status */}
      <div className="grid grid-cols-2 gap-5">
        <div
          className="flex items-center justify-between rounded-[12px] border px-6 py-5"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="flex items-center gap-3 text-[14px] font-medium">
            <FluentIcon glyph="\uE9D9" size={16} className="opacity-75" />
            <span>Live Speed</span>
          </div>
          <span className="font-mono text-[13.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
            ↑ {formatSpeed(uploadSpeed)} · ↓ {formatSpeed(downloadSpeed)} ({connections.length} conn)
          </span>
        </div>

        <div
          className="flex items-center justify-between rounded-[12px] border px-6 py-5"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="flex items-center gap-3 text-[14px] font-medium">
            <FluentIcon glyph="\uE93E" size={16} className="opacity-75" />
            <span>Core Connection Status</span>
          </div>
          <div className="flex items-center gap-2 text-[13.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
            <span className={`h-2.5 w-2.5 rounded-full ${isRunning ? 'bg-[#22c55e]' : 'bg-gray-500'}`} />
            <span>{isRunning ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </div>

      {/* Row 1: Current Session | Monthly Cumulative */}
      <div className="grid grid-cols-2 gap-5">
        <div
          className="rounded-[12px] border p-6 space-y-4"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="text-[16px] font-semibold">Current Session (Proxy Only)</div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                <FluentIcon glyph="\uE898" size={14} style={{ color: 'var(--sw-accent)' }} />
                <span>Upload</span>
              </div>
              <div className="mt-1.5 font-mono text-[19px] font-bold">{formatBytes(sessionUpload)}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                <FluentIcon glyph="\uE896" size={14} className="text-[#22c55e]" />
                <span>Download</span>
              </div>
              <div className="mt-1.5 font-mono text-[19px] font-bold">{formatBytes(sessionDownload)}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                <FluentIcon glyph="\uE8D7" size={14} className="text-amber-400" />
                <span>Total</span>
              </div>
              <div className="mt-1.5 font-mono text-[19px] font-bold">{formatBytes(sessionTotal)}</div>
            </div>
          </div>
        </div>

        <div
          className="rounded-[12px] border p-6 space-y-4"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="text-[16px] font-semibold">Monthly Cumulative</div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                <FluentIcon glyph="\uE898" size={14} style={{ color: 'var(--sw-accent)' }} />
                <span>Upload</span>
              </div>
              <div className="mt-1.5 font-mono text-[19px] font-bold">{formatBytes(monthUp)}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                <FluentIcon glyph="\uE896" size={14} className="text-[#22c55e]" />
                <span>Download</span>
              </div>
              <div className="mt-1.5 font-mono text-[19px] font-bold">{formatBytes(monthDown)}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                <FluentIcon glyph="\uE8D7" size={14} className="text-amber-400" />
                <span>Total</span>
              </div>
              <div className="mt-1.5 font-mono text-[19px] font-bold">{formatBytes(monthTotal)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Daily Proxy Traffic Bar Chart */}
      <div
        className="rounded-[12px] border p-6 space-y-4"
        style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
      >
        <div className="text-[16px] font-semibold">Daily Proxy Traffic (Last 24 Days · MB)</div>
        <div className="flex h-[160px] items-end justify-between gap-2 pt-2">
          {DAILY_BARS_30.map((b) => {
            const upH = Math.max(4, Math.round((b.upMb / maxDaily) * 124));
            const downH = Math.max(8, Math.round((b.downMb / maxDaily) * 124));
            return (
              <div
                key={b.label}
                title={`${b.label} · Upload ${b.upMb} MB / Download ${b.downMb} MB`}
                className="flex flex-1 flex-col items-center gap-2 group"
              >
                <div className="flex w-2 flex-col justify-end overflow-hidden rounded-[2px] transition-transform group-hover:scale-y-105">
                  <div style={{ height: upH, background: 'var(--sw-accent)' }} className="w-full" />
                  <div style={{ height: downH }} className="w-full bg-[#22c55e]" />
                </div>
                <span className="text-[10px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 3: Annual Traffic Heatmap */}
      <div
        className="rounded-[12px] border p-6 space-y-4"
        style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[16px] font-semibold">Traffic Heatmap</span>
          <div className="grid grid-cols-3 gap-0.5 rounded-[6px] p-0.5 text-[12px]" style={{ background: 'var(--sw-btn-bg)' }}>
            {(['daily', 'weekly', 'cumulative'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setHeatmapMode(m)}
                className="rounded-[4px] px-3 py-1 capitalize transition"
                style={{
                  background: heatmapMode === m ? 'var(--sw-row-selected)' : 'transparent',
                  color: heatmapMode === m ? 'var(--sw-text-primary)' : 'var(--sw-text-secondary)',
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-center overflow-x-auto py-1">
          <div className="flex gap-[4px]">
            {YEAR_HEATMAP_WEEKS.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-[4px]">
                {week.map((lv, dIdx) => {
                  const adj =
                    heatmapMode === 'cumulative'
                      ? Math.min(4, lv + 1)
                      : heatmapMode === 'weekly'
                        ? wIdx % 5
                        : lv;
                  return (
                    <div
                      key={dIdx}
                      title={`Traffic Level ${adj}`}
                      style={{ background: levelColor(adj) }}
                      className="h-[11px] w-[11px] rounded-[2.5px]"
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
