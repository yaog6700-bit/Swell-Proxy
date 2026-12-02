import { useMemo, useState } from 'react';
import { FluentIcon } from '../FluentIcon';
import { formatBytes, formatSpeed } from '../model';
import { useSwell } from '../store';

// Exact 3-Box implementation of Views/ConnectionsPage.xaml:
// Box 1: TopologyGraphControl (Sankey ribbons)
// Box 2: Who's Using · App Traffic Ranking (7-column rows, click to filter, one-click process route)
// Box 3: 9-Column Connections Table
export function ConnectionsView() {
  const {
    connections,
    capturePaused,
    setCapturePaused,
    appFilter,
    setAppFilter,
    connSearch,
    setConnSearch,
    closeConnection,
    clearConnections,
    quickRouteProcess,
    activeServer,
  } = useSwell();

  const [topologyOpen, setTopologyOpen] = useState(true);
  const [appRankOpen, setAppRankOpen] = useState(true);
  const [hoveredHost, setHoveredHost] = useState<string | null>(null);

  const appRankings = useMemo(() => {
    const map = new Map<
      string,
      {
        process: string;
        count: number;
        primaryHost: string;
        rateBps: number;
        totalBytes: number;
        isDirect: boolean;
      }
    >();
    for (const c of connections) {
      const cur = map.get(c.process);
      if (cur) {
        cur.count += 1;
        cur.rateBps += c.rateBps;
        cur.totalBytes += c.sizeBytes;
      } else {
        map.set(c.process, {
          process: c.process,
          count: 1,
          primaryHost: c.host,
          rateBps: c.rateBps,
          totalBytes: c.sizeBytes,
          isDirect: c.isDirect,
        });
      }
    }
    return [...map.values()].sort((a, b) => b.totalBytes - a.totalBytes);
  }, [connections]);

  const totalTrafficAll = Math.max(1, appRankings.reduce((s, a) => s + a.totalBytes, 0));

  const visible = useMemo(() => {
    return connections.filter((c) => {
      if (appFilter && c.process !== appFilter) return false;
      if (connSearch.trim()) {
        const q = connSearch.toLowerCase();
        return (
          c.host.toLowerCase().includes(q) ||
          c.process.toLowerCase().includes(q) ||
          c.outbound.toLowerCase().includes(q) ||
          c.rule.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [connections, appFilter, connSearch]);

  const sankey = useMemo(() => {
    const items = visible.slice(0, 8);
    if (items.length === 0) return null;

    const totalWeight = items.reduce((acc, _c, i) => acc + (i === 0 ? 34 : i === 1 ? 28 : 10), 0);
    const leftTop = 44;
    const leftHeight = 128;
    const midStart = 18;
    const midEnd = 206;
    const gap = 8;
    const availMid = midEnd - midStart - gap * (items.length - 1);

    const hasProxy = items.some((c) => !c.isDirect);
    const hasDirect = items.some((c) => c.isDirect);
    const proxyTotalH = hasDirect ? 82 : 128;
    const directTotalH = hasProxy ? 52 : 128;
    const proxyWeightSum =
      items.reduce((a, c, i) => a + (!c.isDirect ? (i === 0 ? 34 : i === 1 ? 28 : 10) : 0), 0) || 1;
    const directWeightSum = items.reduce((a, c) => a + (c.isDirect ? 12 : 0), 0) || 1;

    let curLeftY = leftTop;
    let curMidY = midStart;
    let curProxyRightY = 36;
    let curDirectRightY = hasProxy ? 140 : 62;

    const nodes = items.map((c, idx) => {
      const w = idx === 0 ? 34 : idx === 1 ? 28 : 10;
      const lh = (w / totalWeight) * leftHeight;
      const mh = Math.max(5, (w / totalWeight) * availMid);
      const rh = c.isDirect
        ? (12 / directWeightSum) * directTotalH
        : (w / proxyWeightSum) * proxyTotalH;

      const ly0 = curLeftY;
      const ly1 = curLeftY + lh;
      curLeftY = ly1;

      const my0 = curMidY;
      const my1 = curMidY + mh;
      curMidY = my1 + gap;

      let ry0 = 0;
      let ry1 = 0;
      if (c.isDirect) {
        ry0 = curDirectRightY;
        ry1 = curDirectRightY + rh;
        curDirectRightY = ry1;
      } else {
        ry0 = curProxyRightY;
        ry1 = curProxyRightY + rh;
        curProxyRightY = ry1;
      }

      return { id: c.id, host: c.host, isDirect: c.isDirect, ly0, ly1, my0, my1, ry0, ry1 };
    });

    return {
      nodes,
      leftTop,
      leftBottom: curLeftY,
      hasProxy,
      hasDirect,
      proxyOutName: activeServer.name,
      proxyTop: 36,
      proxyBottom: curProxyRightY,
      directTop: hasProxy ? 140 : 62,
      directBottom: curDirectRightY,
    };
  }, [visible, activeServer.name]);

  const ribbonPath = (x0: number, top0: number, bot0: number, x1: number, top1: number, bot1: number) => {
    const cx = (x0 + x1) / 2;
    return `M ${x0} ${top0} C ${cx} ${top0}, ${cx} ${top1}, ${x1} ${top1} L ${x1} ${bot1} C ${cx} ${bot1}, ${cx} ${bot0}, ${x0} ${bot0} Z`;
  };

  return (
    <div className="swell-scroll h-full overflow-y-auto px-6 pt-3 pb-6 space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-[20px] font-semibold tracking-tight">Active Connections</h2>
        <p className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
          Monitor and analyze all network requests passing through the local proxy engine in real time
        </p>
      </div>

      {/* Toolbar (ConnectionsPage.xaml lines 35-73) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCapturePaused((v) => !v)}
            className="flex h-8 items-center gap-2 rounded-[4px] border px-3 text-[12.5px] hover:bg-[var(--sw-btn-hover)]"
            style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
          >
            <FluentIcon
              glyph={capturePaused ? '\uE768' : '\uE769'}
              size={12}
              className="text-[#4cc2ff]"
            />
            <span>{capturePaused ? 'Resume Capture' : 'Pause Capture'}</span>
          </button>

          <button
            type="button"
            onClick={clearConnections}
            className="flex h-8 items-center gap-2 rounded-[4px] border px-3 text-[12.5px] hover:bg-[var(--sw-btn-hover)]"
            style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
          >
            <FluentIcon glyph="\uE74D" size={12} />
            <span>Clear</span>
          </button>

          {appFilter && (
            <button
              type="button"
              onClick={() => setAppFilter(null)}
              className="flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold"
              style={{
                background: 'var(--sw-row-selected)',
                borderColor: 'var(--sw-accent)',
              }}
            >
              <FluentIcon glyph="\uE71C" size={11} style={{ color: 'var(--sw-accent)' }} />
              <span>{appFilter}</span>
              <FluentIcon glyph="\uE711" size={10} className="opacity-70" />
            </button>
          )}
        </div>

        <div
          className="flex h-8 w-[260px] items-center justify-between rounded-[4px] border border-b-[1.5px] px-2.5 focus-within:border-b-[#4cc2ff]"
          style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <input
            type="text"
            value={connSearch}
            onChange={(e) => setConnSearch(e.target.value)}
            placeholder="Search domain, IP, app, or rule..."
            className="w-full bg-transparent text-[12.5px] outline-none placeholder:opacity-55"
          />
          <FluentIcon glyph="\uE721" size={12} className="opacity-65" />
        </div>
      </div>

      {/* Box 1: TopologyGraphControl (ConnectionsPage.xaml lines 80-104) */}
      <div
        className="rounded-[12px] border p-5"
        style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[16px] font-semibold">
            <FluentIcon glyph="\uF6FA" size={15} style={{ color: 'var(--sw-accent)' }} />
            <span>Connection Topology</span>
          </div>
          <button
            type="button"
            onClick={() => setTopologyOpen((v) => !v)}
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--sw-btn-hover)]"
          >
            <FluentIcon
              glyph={topologyOpen ? '\uE70E' : '\uE70D'}
              size={11}
              className="opacity-75"
            />
          </button>
        </div>

        {topologyOpen && sankey && (
          <div className="mt-2">
            <svg viewBox="0 0 820 222" className="h-[214px] w-full select-none">
              <defs>
                <linearGradient id="sw-left-mid" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.30" />
                </linearGradient>
                <linearGradient id="sw-mid-proxy" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.36" />
                </linearGradient>
                <linearGradient id="sw-mid-direct" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.36" />
                </linearGradient>
              </defs>

              {sankey.nodes.map((n) => {
                const dimmed = hoveredHost !== null && hoveredHost !== n.host;
                return (
                  <g
                    key={n.id}
                    onMouseEnter={() => setHoveredHost(n.host)}
                    onMouseLeave={() => setHoveredHost(null)}
                    className="cursor-pointer transition-opacity duration-150"
                    style={{ opacity: dimmed ? 0.22 : 1 }}
                  >
                    <path d={ribbonPath(42, n.ly0, n.ly1, 366, n.my0, n.my1)} fill="url(#sw-left-mid)" />
                    <path
                      d={ribbonPath(372, n.my0, n.my1, 694, n.ry0, n.ry1)}
                      fill={n.isDirect ? 'url(#sw-mid-direct)' : 'url(#sw-mid-proxy)'}
                    />
                    <rect x={366} y={n.my0} width={6} height={Math.max(4, n.my1 - n.my0)} rx={3} fill="#10b981" />
                    <text x={380} y={(n.my0 + n.my1) / 2 + 4} fontSize="11.5" fill="currentColor" opacity={0.92}>
                      {n.host}
                    </text>
                  </g>
                );
              })}

              <rect
                x={36}
                y={sankey.leftTop}
                width={6}
                height={Math.max(12, sankey.leftBottom - sankey.leftTop)}
                rx={3}
                fill="#6366f1"
              />
              <text x={49} y={sankey.leftTop + 12} fontSize="12" fontWeight="500" fill="currentColor">
                This Device
              </text>

              {sankey.hasProxy && (
                <>
                  <rect
                    x={694}
                    y={sankey.proxyTop}
                    width={6}
                    height={Math.max(12, sankey.proxyBottom - sankey.proxyTop)}
                    rx={3}
                    fill="#38bdf8"
                  />
                  <text x={706} y={sankey.proxyTop + 12} fontSize="11.5" fontWeight="500" fill="currentColor">
                    {sankey.proxyOutName}
                  </text>
                </>
              )}

              {sankey.hasDirect && (
                <>
                  <rect
                    x={694}
                    y={sankey.directTop}
                    width={6}
                    height={Math.max(12, sankey.directBottom - sankey.directTop)}
                    rx={3}
                    fill="#f59e0b"
                  />
                  <text x={706} y={sankey.directTop + 12} fontSize="12" fontWeight="500" fill="currentColor">
                    direct
                  </text>
                </>
              )}
            </svg>
          </div>
        )}
      </div>

      {/* Box 2: Per-App Traffic Ranking (ConnectionsPage.xaml lines 107-260) */}
      <div
        className="rounded-[12px] border px-5 py-4 space-y-3"
        style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FluentIcon glyph="\uECAA" size={15} style={{ color: 'var(--sw-accent)' }} />
            <span className="text-[16px] font-semibold">App Traffic Ranking</span>
            <span
              className="rounded-full px-2 py-0.5 text-[11px]"
              style={{ background: 'var(--sw-btn-bg)', color: 'var(--sw-text-secondary)' }}
            >
              {appRankings.length} active apps
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-[11.5px]" style={{ color: 'var(--sw-text-tertiary)' }}>
              Click app to filter · Click right icon to toggle Direct / Proxy
            </span>
            <button
              type="button"
              onClick={() => setAppRankOpen((v) => !v)}
              className="flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--sw-btn-hover)]"
            >
              <FluentIcon glyph={appRankOpen ? '\uE70E' : '\uE70D'} size={11} className="opacity-75" />
            </button>
          </div>
        </div>

        {appRankOpen && (
          <div className="space-y-1">
            {appRankings.map((app) => {
              const pct = Math.max(6, Math.round((app.totalBytes / totalTrafficAll) * 100));
              const filteredByThis = appFilter === app.process;
              return (
                <div
                  key={app.process}
                  onClick={() => setAppFilter(filteredByThis ? null : app.process)}
                  className="grid cursor-pointer grid-cols-12 items-center gap-3 rounded-[6px] px-2.5 py-2 transition hover:bg-[var(--sw-row-hover)]"
                  style={{ background: filteredByThis ? 'var(--sw-row-selected)' : undefined }}
                >
                  <div className="col-span-3 flex items-center gap-2 min-w-0">
                    <FluentIcon glyph="\uE756" size={12} style={{ color: 'var(--sw-accent)' }} />
                    <span className="truncate text-[12.5px] font-semibold">{app.process}</span>
                  </div>

                  <div className="col-span-2">
                    <span
                      className="rounded-[4px] px-1.5 py-0.5 font-mono text-[11px]"
                      style={{ background: 'var(--sw-btn-bg)', color: 'var(--sw-text-secondary)' }}
                    >
                      {app.count} conn
                    </span>
                  </div>

                  <div className="col-span-3 truncate text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    {app.primaryHost}
                  </div>

                  <div className="col-span-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--sw-btn-bg)' }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--sw-accent)' }} />
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <span className="font-mono text-[11.5px] font-semibold">
                      {formatBytes(app.totalBytes)}
                    </span>
                    <button
                      type="button"
                      title={app.isDirect ? 'Route via Proxy' : 'Bypass via Direct'}
                      onClick={(e) => {
                        e.stopPropagation();
                        quickRouteProcess(app.process, app.isDirect ? 'proxy' : 'direct');
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--sw-btn-hover)]"
                    >
                      <FluentIcon glyph="\uE8AB" size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Box 3: 9-Column Connections Table (ConnectionsPage.xaml lines 263-438) */}
      <div
        className="overflow-hidden rounded-[12px] border"
        style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr
                className="border-b h-10"
                style={{
                  borderColor: 'var(--sw-divider)',
                  background: 'var(--sw-btn-bg)',
                  color: 'var(--sw-text-secondary)',
                }}
              >
                <th className="px-3 py-2 font-semibold">Type</th>
                <th className="px-2.5 py-2 font-semibold">App / Process</th>
                <th className="px-2.5 py-2 font-semibold">Target Host</th>
                <th className="px-2.5 py-2 font-semibold">Outbound</th>
                <th className="px-2.5 py-2 font-semibold">Rule</th>
                <th className="px-2.5 py-2 font-semibold">Rate</th>
                <th className="px-2.5 py-2 font-semibold">Size</th>
                <th className="px-2.5 py-2 font-semibold">Time</th>
                <th className="px-3 py-2 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr
                  key={c.id}
                  onMouseEnter={() => setHoveredHost(c.host)}
                  onMouseLeave={() => setHoveredHost(null)}
                  className="border-b last:border-b-0 transition-colors hover:bg-[var(--sw-row-hover)]"
                  style={{ borderColor: 'var(--sw-divider)' }}
                >
                  <td className="px-3 py-2.5">
                    <span className="rounded-[4px] bg-[#1e3a5f]/55 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#60a5fa]">
                      {c.type}
                    </span>
                  </td>
                  <td className="px-2.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => setAppFilter(appFilter === c.process ? null : c.process)}
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--sw-text-secondary)' }}
                    >
                      {c.process}
                    </button>
                  </td>
                  <td className="px-2.5 py-2.5 max-w-[180px] truncate">
                    {c.host}:{c.port}
                  </td>
                  <td className="px-2.5 py-2.5 max-w-[130px] truncate" style={{ color: 'var(--sw-text-secondary)' }}>
                    {c.outbound}
                  </td>
                  <td className="px-2.5 py-2.5 max-w-[120px] truncate" style={{ color: 'var(--sw-text-secondary)' }}>
                    {c.rule}
                  </td>
                  <td className="px-2.5 py-2.5 font-mono text-[11.5px]">
                    {formatSpeed(c.rateBps)}
                  </td>
                  <td className="px-2.5 py-2.5 font-mono text-[11.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    {formatBytes(c.sizeBytes)}
                  </td>
                  <td className="px-2.5 py-2.5 font-mono text-[11.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    {c.durationSec}s
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        title="Toggle Route (Proxy / Direct)"
                        onClick={() => quickRouteProcess(c.process, c.isDirect ? 'proxy' : 'direct')}
                        className="flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--sw-btn-hover)]"
                      >
                        <FluentIcon glyph="\uE8AB" size={12} />
                      </button>
                      <button
                        type="button"
                        title="Close Connection"
                        onClick={() => closeConnection(c.id)}
                        className="flex h-7 w-7 items-center justify-center rounded hover:bg-rose-500/20 hover:text-rose-400"
                      >
                        <FluentIcon glyph="\uE711" size={11} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
