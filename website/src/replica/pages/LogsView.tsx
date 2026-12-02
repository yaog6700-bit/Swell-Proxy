import { useState } from 'react';
import { useSwell } from '../store';

// Exact match to Views/LogsPage.xaml
export function LogsView() {
  const { isRunning, coreEngine, logs, clearLogs, pushToast } = useSwell();
  const [autoScroll, setAutoScroll] = useState(true);

  const badgeStyle = (level: 'INFO' | 'WARN' | 'DEBUG') => {
    if (level === 'WARN') return 'bg-amber-500/20 text-amber-400';
    if (level === 'DEBUG') return 'bg-purple-500/20 text-purple-400';
    return 'bg-[#4cc2ff]/18 text-[#4cc2ff]';
  };

  return (
    <div className="flex h-full flex-col px-6 pt-3 pb-5">
      <div className="mb-4">
        <h2 className="text-[20px] font-semibold tracking-tight">Core Logs</h2>
        <p className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
          Inspect real-time stream logs and runtime status from the local proxy core
        </p>
      </div>

      {/* Log Board */}
      <div
        className="swell-scroll flex-1 overflow-y-auto rounded-[12px] border py-3"
        style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
      >
        {logs.length === 0 ? (
          <div className="flex h-full items-center justify-center text-[12.5px]" style={{ color: 'var(--sw-text-tertiary)' }}>
            Log buffer is empty. Switch nodes or modes to generate live events.
          </div>
        ) : (
          <div className="space-y-1 px-4">
            {logs.map((entry) => (
              <div
                key={entry.id}
                onContextMenu={(e) => {
                  e.preventDefault();
                  pushToast('Copied log line to clipboard');
                }}
                className="grid grid-cols-[72px_56px_1fr] items-start gap-3 rounded px-1.5 py-1 font-mono text-[12px] hover:bg-[var(--sw-row-hover)]"
              >
                <span style={{ color: 'var(--sw-text-tertiary)' }}>{entry.time}</span>
                <span className={`rounded-[5px] px-1.5 py-0.5 text-center text-[10.5px] font-bold ${badgeStyle(entry.level)}`}>
                  {entry.level}
                </span>
                <span className="break-all leading-relaxed" style={{ color: 'var(--sw-text-secondary)' }}>
                  {entry.message}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Toolbar (LogsPage.xaml lines 96-110) */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
          <span className={`h-2 w-2 rounded-full ${isRunning ? 'bg-[#22c55e]' : 'bg-gray-500'}`} />
          <span>{isRunning ? `${coreEngine} Running` : 'Core Stopped'}</span>
          <span>· {logs.length} lines</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoScroll((v) => !v)}
            className="rounded-[4px] border px-3 py-1.5 text-[12px] font-medium"
            style={{
              background: autoScroll ? 'var(--sw-accent)' : 'var(--sw-btn-bg)',
              color: autoScroll ? 'var(--sw-accent-fg)' : 'var(--sw-text-primary)',
              borderColor: autoScroll ? 'var(--sw-accent)' : 'var(--sw-stroke)',
            }}
          >
            Auto-Scroll
          </button>
          <button
            type="button"
            onClick={() => pushToast(`Copied ${logs.length} log lines`)}
            className="rounded-[4px] border px-3 py-1.5 text-[12px] hover:bg-[var(--sw-btn-hover)]"
            style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
          >
            Copy All
          </button>
          <button
            type="button"
            onClick={clearLogs}
            className="rounded-[4px] border px-3 py-1.5 text-[12px] hover:bg-[var(--sw-btn-hover)]"
            style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
          >
            Clear Cache
          </button>
        </div>
      </div>
    </div>
  );
}
