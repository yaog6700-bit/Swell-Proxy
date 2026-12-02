import { FluentIcon } from '../FluentIcon';
import { formatSpeed, type ProxyMode, type RoutingMode } from '../model';
import { useSwell } from '../store';
import { TrafficCanvas } from '../TrafficCanvas';

// Matches Views/DashboardPage.xaml (shown when "Enable Classic Dashboard" is turned ON in Settings)
export function ClassicDashboardView() {
  const {
    isRunning,
    toggleRunning,
    routingMode,
    setRoutingMode,
    proxyMode,
    setProxyMode,
    activeServer,
    uploadSpeed,
    downloadSpeed,
    uploadSeries,
    downloadSeries,
    syncAllSubscriptions,
  } = useSwell();

  return (
    <div className="swell-scroll h-full overflow-y-auto px-6 pt-3 pb-6 space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold">Dashboard</h2>
        <p className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
          Clean and modern network proxy manager
        </p>
      </div>

      {/* Hero Card */}
      <div
        className="rounded-[16px] border px-7 py-6 space-y-5"
        style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={toggleRunning}
              style={{
                background: isRunning ? 'var(--sw-accent)' : 'var(--sw-btn-bg)',
                color: isRunning ? 'var(--sw-accent-fg)' : 'var(--sw-text-primary)',
              }}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full transition active:scale-95"
            >
              <FluentIcon glyph="\uE7E8" size={26} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--sw-text-secondary)' }}>
                <span className={`h-2 w-2 rounded-full ${isRunning ? 'bg-[#22c55e]' : 'bg-gray-500'}`} />
                <span>{isRunning ? 'Connected' : 'Disconnected'}</span>
              </div>
              <div className="truncate text-[21px] font-semibold">{activeServer.name}</div>
              <div className="text-[12px]" style={{ color: 'var(--sw-text-tertiary)' }}>
                Click the power button to start or stop the proxy
              </div>
            </div>
          </div>

          <div className="shrink-0 space-y-1.5 text-right text-[13px]">
            <div>
              <span style={{ color: 'var(--sw-text-secondary)' }}>Latency: </span>
              <span className="font-semibold text-[#22c55e]">{activeServer.latency ?? 23} ms</span>
            </div>
            <div>
              <span style={{ color: 'var(--sw-text-secondary)' }}>IP: </span>
              <span className="font-semibold">{activeServer.maskedIp}</span>
            </div>
          </div>
        </div>

        <div className="w-[340px]">
          <div className="mb-1.5 text-[13px] font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
            Routing Mode
          </div>
          <div className="grid grid-cols-3 gap-0.5 rounded-[6px] p-0.5 text-[12.5px]" style={{ background: 'var(--sw-btn-bg)' }}>
            {(
              [
                ['rule', 'Rule'],
                ['global', 'Global'],
                ['direct', 'Direct'],
              ] as [RoutingMode, string][]
            ).map(([m, lbl]) => (
              <button
                key={m}
                type="button"
                onClick={() => setRoutingMode(m)}
                className="rounded-[4px] py-1.5 font-medium transition"
                style={{
                  background: routingMode === m ? 'var(--sw-row-selected)' : 'transparent',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Traffic Chart | Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <div
          className="rounded-[12px] border p-5"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="mb-2 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#34d399]/15 text-[#34d399]">
                <FluentIcon glyph="\uE898" size={13} />
              </div>
              <div>
                <div className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>Upload</div>
                <div className="font-mono text-[14px] font-bold">{formatSpeed(uploadSpeed)}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#60a5fa]/15 text-[#60a5fa]">
                <FluentIcon glyph="\uE896" size={13} />
              </div>
              <div>
                <div className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>Download</div>
                <div className="font-mono text-[14px] font-bold">{formatSpeed(downloadSpeed)}</div>
              </div>
            </div>
          </div>
          <TrafficCanvas upload={uploadSeries} download={downloadSeries} height={116} />
        </div>

        <div
          className="flex flex-col justify-between rounded-[12px] border p-5"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-semibold">
              <FluentIcon glyph="\uE713" size={15} style={{ color: 'var(--sw-accent)' }} />
              <span>Quick Actions</span>
            </div>

            <div>
              <div className="mb-1.5 text-[12.5px]" style={{ color: 'var(--sw-text-secondary)' }}>Proxy Mode</div>
              <div className="grid grid-cols-4 gap-0.5 rounded-[6px] p-0.5 text-[11.5px]" style={{ background: 'var(--sw-btn-bg)' }}>
                {(
                  [
                    ['system', 'System'],
                    ['tun', 'TUN'],
                    ['manual', 'Local'],
                    ['tun+sys', 'TUN+Sys'],
                  ] as [ProxyMode, string][]
                ).map(([m, lbl]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setProxyMode(m)}
                    className="rounded-[4px] py-1.5 font-medium transition"
                    style={{ background: proxyMode === m ? 'var(--sw-row-selected)' : 'transparent' }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={syncAllSubscriptions}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-[6px] py-2 text-[12.5px] font-semibold"
            style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
          >
            <FluentIcon glyph="\uE72C" size={13} />
            <span>Update All Subscriptions</span>
          </button>
        </div>
      </div>
    </div>
  );
}
