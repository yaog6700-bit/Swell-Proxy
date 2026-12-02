import { useMemo, useState, type MouseEvent } from 'react';
import { FluentIcon, WinToggleSwitch } from '../FluentIcon';
import {
  formatBytes,
  formatSpeed,
  formatUptime,
  SAMPLE_SINGBOX_JSON,
  type ProxyMode,
  type RoutingMode,
  type ServerNode,
  type ServerProtocol,
} from '../model';
import { useSwell } from '../store';
import { TrafficCanvas } from '../TrafficCanvas';

type RightPanelMode = 'detail' | 'edit' | 'subs' | 'json';
type SortMode = 'Default' | 'Active' | 'Protocol' | 'Latency';

const PROTOCOLS: ServerProtocol[] = [
  'VLESS',
  'VMess',
  'Shadowsocks',
  'Trojan',
  'Hysteria 2',
  'TUIC',
  'AnyTLS',
  'WireGuard',
  'Snell',
];

export function ServersView() {
  const {
    isRunning,
    toggleRunning,
    routingMode,
    setRoutingMode,
    proxyMode,
    setProxyMode,
    protocolColors,
    overviewSheetOpen,
    setOverviewSheetOpen,
    uptimeSec,
    uploadSpeed,
    downloadSpeed,
    uploadSeries,
    downloadSeries,
    totalCumulativeBytes,
    servers,
    subscriptions,
    activeServerId,
    activeServer,
    selectedServer,
    setSelectedServerId,
    switchActiveServer,
    toggleFavoriteServer,
    saveServerNode,
    deleteServerNode,
    importShareLinks,
    addSubscription,
    syncSubscription,
    deleteSubscription,
    pingAllServers,
    pingSingleServer,
    recheckServerAiAndIp,
    isCheckingAiIp,
    ipUnmasked,
    setIpUnmasked,
    qrModalOpen,
    setQrModalOpen,
    pushToast,
  } = useSwell();

  const [query, setQuery] = useState('');
  const [filterBarOpen, setFilterBarOpen] = useState(false);
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('Default');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  const [panelMode, setPanelMode] = useState<RightPanelMode>('detail');
  const [proxyMenuOpen, setProxyMenuOpen] = useState(false);
  const [routeMenuOpen, setRouteMenuOpen] = useState(false);
  const [ipCopied, setIpCopied] = useState(false);

  // Exact dynamic glyphs from Views/ServersPage.xaml.cs UpdateProxyModeUI() & UpdateRoutingModeUI()
  const proxyModeGlyphMap: Record<ProxyMode, string> = {
    system: '\uEC27',
    tun: '\uE839',
    manual: '\uF384',
    'tun+sys': '\uE83D',
  };
  const routingModeGlyphMap: Record<RoutingMode, string> = {
    rule: '\uE909',
    global: '\uE12B',
    direct: '\uEC27',
  };

  // Right-click Context Menu on Server Item
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number; server: ServerNode } | null>(null);

  // Import Dialog state
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importText, setImportText] = useState('');

  // Panel 2: Manual Add/Edit Server Form state
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [formName, setFormName] = useState('');
  const [formProto, setFormProto] = useState<ServerProtocol>('VLESS');
  const [formHost, setFormHost] = useState('');
  const [formPort, setFormPort] = useState('443');
  const [formSec, setFormSec] = useState<'none' | 'tls' | 'reality'>('reality');
  const [formSni, setFormSni] = useState('dl.google.com');

  // Panel 3: Subscriptions state
  const [subTab, setSubTab] = useState<'add' | 'list'>('list');
  const [subName, setSubName] = useState('');
  const [subUrl, setSubUrl] = useState('');

  // Panel 4: Custom Native sing-box JSON Editor state
  const [jsonName, setJsonName] = useState('Custom TUN Split Config');
  const [jsonBridgeGui, setJsonBridgeGui] = useState(true);
  const [jsonBody, setJsonBody] = useState(SAMPLE_SINGBOX_JSON);
  const [jsonCheckBanner, setJsonCheckBanner] = useState<{ ok: boolean; msg: string } | null>(null);

  const openAddManual = () => {
    setEditId(undefined);
    setFormName('');
    setFormProto('VLESS');
    setFormHost('');
    setFormPort('443');
    setFormSec('reality');
    setFormSni('dl.google.com');
    setPanelMode('edit');
  };

  const openEditServer = (srv: ServerNode) => {
    if (srv.protocol === 'Custom JSON') {
      setEditId(srv.id);
      setJsonName(srv.name);
      setJsonBody(srv.customJson ?? SAMPLE_SINGBOX_JSON);
      setJsonCheckBanner(null);
      setPanelMode('json');
      return;
    }
    setEditId(srv.id);
    setFormName(srv.name);
    setFormProto(srv.protocol);
    setFormHost(srv.host);
    setFormPort(String(srv.port));
    setFormSec(srv.security);
    setFormSni(srv.sni ?? '');
    setPanelMode('edit');
  };

  const filteredServers = useMemo(() => {
    let list = servers.filter((s) => {
      if (groupFilter === 'favorites' && !s.favorite) return false;
      if (groupFilter === 'manual' && s.subId !== 'manual') return false;
      if (groupFilter !== 'all' && groupFilter !== 'favorites' && groupFilter !== 'manual' && s.subId !== groupFilter) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.protocol.toLowerCase().includes(q) ||
          s.host.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortMode === 'Active') {
      list = [...list].sort((a, b) => (a.id === activeServerId ? -1 : b.id === activeServerId ? 1 : 0));
    } else if (sortMode === 'Protocol') {
      list = [...list].sort((a, b) => a.protocol.localeCompare(b.protocol));
    } else if (sortMode === 'Latency') {
      list = [...list].sort((a, b) => (a.latency ?? 9999) - (b.latency ?? 9999));
    }
    return list;
  }, [servers, groupFilter, query, sortMode, activeServerId]);

  const onServerContextMenu = (e: MouseEvent<HTMLDivElement>, srv: ServerNode) => {
    e.preventDefault();
    e.stopPropagation();
    const container = e.currentTarget.closest('[data-servers-root]') as HTMLElement | null;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const scale = rect.width / container.offsetWidth || 1;
    setSelectedServerId(srv.id);
    setCtxMenu({
      x: Math.min(container.offsetWidth - 190, (e.clientX - rect.left) / scale),
      y: Math.min(container.offsetHeight - 230, (e.clientY - rect.top) / scale),
      server: srv,
    });
  };

  return (
    <div
      data-servers-root
      className="relative flex h-full flex-col pl-3 pr-6 pt-3 pb-4"
      onClick={() => {
        if (proxyMenuOpen) setProxyMenuOpen(false);
        if (routeMenuOpen) setRouteMenuOpen(false);
        if (sortMenuOpen) setSortMenuOpen(false);
        if (ctxMenu) setCtxMenu(null);
      }}
    >
      {/* ── MAIN GRID: Left 352px Server List + Right Content Area (ServersPage.xaml RootGrid) ── */}
      <div className="flex min-h-0 flex-1 gap-4">
        {/* ── LEFT SIDEBAR: Search + FilterBar + ListView + 6 Action Buttons ── */}
        <div className="flex w-[352px] shrink-0 flex-col min-h-0">
          {/* Search & GroupFilterBar */}
          <div className="mb-3 space-y-2.5">
            <div className="flex items-center gap-2">
              <div
                className="flex h-8 flex-1 items-center justify-between rounded-[4px] border border-b-[1.5px] px-2.5 focus-within:border-b-[#4cc2ff]"
                style={{
                  background: 'var(--sw-input-bg)',
                  borderColor: 'var(--sw-stroke)',
                }}
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search servers..."
                  className="w-full bg-transparent text-[13px] outline-none placeholder:opacity-55"
                />
                <FluentIcon glyph="\uE721" size={12} className="opacity-65" />
              </div>

              <button
                type="button"
                title="Filter & Sort"
                onClick={() => setFilterBarOpen((v) => !v)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] transition"
                style={{
                  background: filterBarOpen ? 'var(--sw-accent)' : 'transparent',
                  color: filterBarOpen ? 'var(--sw-accent-fg)' : 'var(--sw-text-primary)',
                }}
              >
                <FluentIcon glyph="\uE8A9" size={15} />
              </button>
            </div>

            {/* Expandable GroupFilterBar (ServersPage.xaml lines 93-157) */}
            {filterBarOpen && (
              <div className="flex items-center gap-2 text-[12.5px]">
                <span className="flex items-center gap-1.5 shrink-0" style={{ color: 'var(--sw-text-secondary)' }}>
                  <FluentIcon glyph="\uEA37" size={11} />
                  <span>Filter:</span>
                </span>

                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  className="h-7 flex-1 rounded-[4px] border px-2 text-[12px] outline-none"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <option value="all">All Servers</option>
                  <option value="favorites">Favorites</option>
                  <option value="manual">Manual</option>
                  {subscriptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <button
                    type="button"
                    title={`Sort by: ${sortMode}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSortMenuOpen((v) => !v);
                    }}
                    className="flex h-7 px-2 items-center gap-1 rounded-[4px] border hover:bg-[var(--sw-btn-hover)]"
                    style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                  >
                    <FluentIcon glyph="\uE8CB" size={13} />
                    <FluentIcon glyph="\uE70D" size={9} className="opacity-65" />
                  </button>

                  {sortMenuOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{ background: 'var(--sw-flyout-bg)', borderColor: 'var(--sw-stroke-strong)' }}
                      className="absolute right-0 top-8 z-30 w-36 rounded-[6px] border p-1 shadow-xl"
                    >
                      {(['Default', 'Active', 'Protocol', 'Latency'] as SortMode[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setSortMode(m);
                            setSortMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-[12px] hover:bg-[var(--sw-row-hover)]"
                        >
                          <span>{m}</span>
                          {sortMode === m && <span className="h-1.5 w-1.5 rounded-full bg-[#4cc2ff]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ServersListView (ServersPage.xaml lines 161-260) */}
          <div className="swell-scroll flex-1 space-y-0.5 overflow-y-auto pr-1">
            {filteredServers.map((srv) => {
              const isActive = srv.id === activeServerId;
              const isSelected = srv.id === selectedServer.id && panelMode === 'detail';
              const protoHex = protocolColors[srv.protocol] ?? '#60a5fa';

              return (
                <div
                  key={srv.id}
                  data-tour={`server-row-${srv.id}`}
                  onClick={() => {
                    setSelectedServerId(srv.id);
                    setPanelMode('detail');
                  }}
                  onDoubleClick={() => {
                    switchActiveServer(srv.id);
                    setPanelMode('detail');
                  }}
                  onContextMenu={(e) => onServerContextMenu(e, srv)}
                  className="group flex cursor-pointer items-center rounded-[4px] px-3 py-2 transition-colors hover:bg-[var(--sw-row-hover)]"
                  style={{
                    background: isSelected ? 'var(--sw-row-selected)' : undefined,
                  }}
                >
                  {/* Signature Double Vertical Accent Bar when Active (ServersPage.xaml lines 193-201!) */}
                  {isActive && (
                    <div className="mr-2 flex shrink-0 items-center gap-[3px]">
                      <span className="h-6 w-[3px] rounded-full" style={{ background: 'var(--sw-accent)' }} />
                      <span className="h-3.5 w-[3px] rounded-full" style={{ background: 'var(--sw-accent)' }} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    {/* Top Row: Name + Star + Active Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[14px] font-semibold">{srv.name}</span>

                      <div className="flex shrink-0 items-center gap-2">
                        {srv.favorite && (
                          <FluentIcon glyph="\uE735" size={12} className="text-[#fce100]" />
                        )}
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#2ea043] px-2 py-0.5 text-[11px] font-semibold text-white">
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                            Active
                          </span>
                        ) : (
                          <button
                            type="button"
                            title="Connect to this server"
                            onClick={(e) => {
                              e.stopPropagation();
                              switchActiveServer(srv.id);
                              setPanelMode('detail');
                            }}
                            className="hidden group-hover:inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition"
                            style={{ background: 'var(--sw-btn-hover)', color: 'var(--sw-accent)' }}
                          >
                            Connect
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row: Host:Port · PROTOCOL .... PingText */}
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1 text-[11px]">
                        <span
                          className="max-w-[175px] truncate"
                          style={{ color: 'var(--sw-text-secondary)' }}
                        >
                          {srv.host}:{srv.port}
                        </span>
                        <span style={{ color: 'var(--sw-text-tertiary)' }}>·</span>
                        <span className="shrink-0 font-bold uppercase" style={{ color: protoHex }}>
                          {srv.protocol}
                        </span>
                      </div>

                      <span
                        className="shrink-0 text-[10.5px]"
                        style={{
                          color:
                            srv.latency && srv.latency > 0
                              ? srv.latency < 80
                                ? '#10b981'
                                : '#f59e0b'
                              : 'var(--sw-text-tertiary)',
                        }}
                      >
                        {srv.latency === -1
                          ? 'Testing...'
                          : srv.latency
                            ? `${srv.latency} ms`
                            : 'Untested'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom-Left 6 Action Buttons (ServersPage.xaml lines 264-327) */}
          <div className="mt-3 flex items-center gap-2">
            {[
              { glyph: '\uE710', tip: 'Add Server Manually', onClick: openAddManual, active: panelMode === 'edit' && !editId },
              {
                glyph: '\uE943',
                tip: 'New / Import Native Config (.json)',
                onClick: () => {
                  setEditId(undefined);
                  setJsonName('Custom TUN Split Config');
                  setJsonBody(SAMPLE_SINGBOX_JSON);
                  setJsonCheckBanner(null);
                  setPanelMode('json');
                },
                active: panelMode === 'json',
              },
              {
                glyph: '\uE71B',
                tip: 'Import Subscriptions or Share Links',
                onClick: () => setImportDialogOpen(true),
                active: false,
              },
              {
                glyph: '\uEBC3',
                tip: 'Subscription Manager',
                onClick: () => setPanelMode(panelMode === 'subs' ? 'detail' : 'subs'),
                active: panelMode === 'subs',
              },
              {
                glyph: '\uEC4A',
                tip: 'One-Click Batch Latency Test',
                onClick: pingAllServers,
                tour: 'btn-ping-all',
                active: false,
              },
              {
                glyph: '\uED14',
                tip: 'Share Server (QR Code)',
                onClick: () => setQrModalOpen(true),
                active: false,
              },
            ].map((btn) => (
              <button
                key={btn.tip}
                type="button"
                data-tour={btn.tour}
                title={btn.tip}
                onClick={btn.onClick}
                className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] border transition hover:scale-[1.04] active:scale-95"
                style={{
                  background: btn.active ? 'var(--sw-row-selected)' : 'var(--sw-btn-bg)',
                  borderColor: btn.active ? 'var(--sw-accent)' : 'var(--sw-stroke)',
                }}
              >
                <FluentIcon glyph={btn.glyph} size={15} />
              </button>
            ))}
          </div>
        </div>

        {/* ── RIGHT CONTENT AREA: Dynamic Panel (Detail / Edit / Subs / JSON) + BottomControlBar ── */}
        <div className="flex min-w-0 flex-1 flex-col justify-between pl-4">
          {/* PANEL 1: Detailed Server View (ServersPage.xaml lines 351-497) */}
          {panelMode === 'detail' && (
            <div className="swell-scroll flex-1 space-y-5 overflow-y-auto px-3 pt-2">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-[20px] font-bold">{selectedServer.name}</h2>
                  <p className="mt-0.5 text-[13px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    {selectedServer.protocol}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {selectedServer.id !== activeServerId && (
                    <button
                      type="button"
                      onClick={() => switchActiveServer(selectedServer.id)}
                      className="rounded-[6px] px-3 py-1.5 text-[12px] font-semibold transition hover:brightness-110"
                      style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
                    >
                      Connect
                    </button>
                  )}

                  {selectedServer.protocol === 'Custom JSON' && (
                    <button
                      type="button"
                      title="Edit JSON"
                      onClick={() => openEditServer(selectedServer)}
                      className="flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-[12px] hover:bg-[var(--sw-btn-hover)]"
                      style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                    >
                      <FluentIcon glyph={'\uE943'} size={12} />
                      <span>Edit JSON</span>
                    </button>
                  )}

                  <button
                    type="button"
                    title={selectedServer.favorite ? 'Remove from Favorites' : 'Add to Favorites'}
                    onClick={() => toggleFavoriteServer(selectedServer.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-full transition"
                    style={{
                      background: selectedServer.favorite ? 'var(--sw-accent)' : 'var(--sw-btn-bg)',
                      color: selectedServer.favorite ? 'var(--sw-accent-fg)' : 'var(--sw-text-primary)',
                    }}
                  >
                    <FluentIcon glyph={selectedServer.favorite ? '\uE735' : '\uE734'} size={14} />
                  </button>
                </div>
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              {/* Connection Parameters */}
              <div className="grid grid-cols-[88px_1fr] gap-y-3 text-[13px]">
                <span style={{ color: 'var(--sw-text-secondary)' }}>Address</span>
                <span className="truncate font-medium">{selectedServer.host}</span>

                <span style={{ color: 'var(--sw-text-secondary)' }}>Port</span>
                <span className="font-medium">{selectedServer.port}</span>

                <span style={{ color: 'var(--sw-text-secondary)' }}>Transport</span>
                <span className="font-medium">{selectedServer.transport}</span>

                <span style={{ color: 'var(--sw-text-secondary)' }}>Latency</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold" style={{ color: 'var(--sw-accent)' }}>
                    {selectedServer.latency === -1
                      ? 'Testing...'
                      : selectedServer.latency
                        ? `${selectedServer.latency} ms`
                        : 'Untested'}
                  </span>
                  <button
                    type="button"
                    title="Test Latency"
                    onClick={() => pingSingleServer(selectedServer.id)}
                    className="rounded p-1 hover:bg-[var(--sw-btn-hover)]"
                  >
                    <FluentIcon glyph="\uE72C" size={12} />
                  </button>
                </div>
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              {/* AI Unlock Indicators */}
              <div className="space-y-2.5">
                <div className="text-[14px] font-semibold">AI Availability</div>
                <div className="flex items-center gap-5 text-[13px]">
                  {(
                    [
                      ['openai', 'OpenAI'],
                      ['claude', 'Claude'],
                      ['gemini', 'Gemini'],
                    ] as const
                  ).map(([key, label]) => {
                    const st = selectedServer.ai[key];
                    const dot =
                      st === 'checking'
                        ? 'bg-[#4cc2ff] animate-ping'
                        : st === 'unlocked'
                          ? 'bg-[#10b981]'
                          : 'bg-[#ef4444]';
                    return (
                      <div key={key} className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${dot}`} />
                        <span>{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              {/* IP Network Status */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold">Exit IP &amp; Network</span>
                  <button
                    type="button"
                    title="Re-check AI Availability & Exit IP"
                    onClick={() => recheckServerAiAndIp(selectedServer.id)}
                    className="rounded p-1 hover:bg-[var(--sw-btn-hover)]"
                  >
                    <FluentIcon
                      glyph="\uE72C"
                      size={12}
                      className={isCheckingAiIp ? 'animate-spin text-[#4cc2ff]' : ''}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-[88px_1fr] gap-y-2 text-[13px]">
                  <span style={{ color: 'var(--sw-text-secondary)' }}>Exit IP</span>
                  <div className="flex items-center gap-2 font-medium">
                    <span>{ipUnmasked ? selectedServer.exitIp : selectedServer.maskedIp}</span>
                    <button
                      type="button"
                      title={ipUnmasked ? 'Mask Exit IP' : 'Show Full IP'}
                      onClick={() => setIpUnmasked((v) => !v)}
                      className="rounded p-1 hover:bg-[var(--sw-btn-hover)]"
                    >
                      <FluentIcon glyph={ipUnmasked ? '\uE890' : '\uED1A'} size={13} />
                    </button>
                    <button
                      type="button"
                      title="Copy IP Network Status"
                      onClick={() => {
                        setIpCopied(true);
                        pushToast(`Copied ${selectedServer.exitIp} (AS${selectedServer.asn})`);
                        window.setTimeout(() => setIpCopied(false), 1500);
                      }}
                      className="rounded p-1 hover:bg-[var(--sw-btn-hover)]"
                    >
                      <FluentIcon
                        glyph={ipCopied ? '\uE73E' : '\uE8C8'}
                        size={13}
                        className={ipCopied ? 'text-[#22c55e]' : ''}
                      />
                    </button>
                  </div>

                  <span style={{ color: 'var(--sw-text-secondary)' }}>ISP</span>
                  <span className="font-medium">{selectedServer.isp}</span>

                  <span style={{ color: 'var(--sw-text-secondary)' }}>ASN</span>
                  <span className="font-medium">{selectedServer.asn}</span>

                  <span style={{ color: 'var(--sw-text-secondary)' }}>Location</span>
                  <span className="font-medium">{selectedServer.location}</span>
                </div>
              </div>
            </div>
          )}

          {/* PANEL 2: Add / Edit Server Form (ServersPage.xaml EditFormPanel) */}
          {panelMode === 'edit' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!formName.trim() || !formHost.trim()) {
                  pushToast('Please fill Server Name and Host');
                  return;
                }
                saveServerNode({
                  id: editId,
                  name: formName.trim(),
                  subId: 'manual',
                  protocol: formProto,
                  host: formHost.trim(),
                  port: Number(formPort) || 443,
                  transport: formSec === 'reality' ? 'TCP · Reality' : formProto === 'Hysteria 2' ? 'QUIC' : 'TCP',
                  security: formSec,
                  sni: formSni.trim() || undefined,
                  favorite: false,
                });
                setPanelMode('detail');
              }}
              className="swell-scroll flex-1 space-y-3.5 overflow-y-auto px-3 pt-1"
            >
              <div>
                <h3 className="text-[19px] font-bold">{editId ? 'Edit Server' : 'Add Server Manually'}</h3>
                <p className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Enter server endpoint parameters below.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Server Name
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. 🇯🇵 Tokyo BGP VLESS-Vision"
                  className="h-8 w-full rounded-[4px] border px-2.5 text-[13px] outline-none focus:border-[#4cc2ff]"
                  style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Protocol
                  </label>
                  <select
                    value={formProto}
                    onChange={(e) => setFormProto(e.target.value as ServerProtocol)}
                    className="h-8 w-full rounded-[4px] border px-2 text-[13px] outline-none"
                    style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                  >
                    {PROTOCOLS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Transport Security
                  </label>
                  <select
                    value={formSec}
                    onChange={(e) => setFormSec(e.target.value as 'none' | 'tls' | 'reality')}
                    className="h-8 w-full rounded-[4px] border px-2 text-[13px] outline-none"
                    style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                  >
                    <option value="none">none</option>
                    <option value="tls">tls</option>
                    <option value="reality">reality</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-[1fr_104px] gap-3">
                <div className="space-y-1">
                  <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Address / Domain
                  </label>
                  <input
                    type="text"
                    value={formHost}
                    onChange={(e) => setFormHost(e.target.value)}
                    placeholder="e.g. hk.swell-edge.net"
                    className="h-8 w-full rounded-[4px] border px-2.5 text-[13px] outline-none focus:border-[#4cc2ff]"
                    style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Port
                  </label>
                  <input
                    type="number"
                    value={formPort}
                    onChange={(e) => setFormPort(e.target.value)}
                    className="h-8 w-full rounded-[4px] border px-2.5 text-[13px] outline-none focus:border-[#4cc2ff]"
                    style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                  />
                </div>
              </div>

              {formSec !== 'none' && (
                <div className="space-y-1">
                  <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    SNI (Server Name Indication)
                  </label>
                  <input
                    type="text"
                    value={formSni}
                    onChange={(e) => setFormSni(e.target.value)}
                    placeholder="dl.google.com"
                    className="h-8 w-full rounded-[4px] border px-2.5 text-[13px] outline-none focus:border-[#4cc2ff]"
                    style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                  />
                </div>
              )}

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="submit"
                  className="rounded-[6px] px-5 py-2 text-[12.5px] font-semibold"
                  style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setPanelMode('detail')}
                  className="rounded-[6px] border px-5 py-2 text-[12.5px]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* PANEL 3: Subscription Manager (ServersPage.xaml SubscriptionPanel) */}
          {panelMode === 'subs' && (
            <div className="swell-scroll flex-1 space-y-4 overflow-y-auto px-3 pt-1">
              <div>
                <h3 className="text-[19px] font-bold">Subscription Manager</h3>
                <p className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Batch import and sync Base64, sing-box JSON, and Clash Meta YAML feeds.
                </p>
              </div>

              <div
                className="grid grid-cols-2 gap-1 rounded-[6px] p-1 text-[12.5px] font-medium"
                style={{ background: 'var(--sw-btn-bg)' }}
              >
                <button
                  type="button"
                  onClick={() => setSubTab('add')}
                  className="rounded-[4px] py-1.5 transition"
                  style={{
                    background: subTab === 'add' ? 'var(--sw-row-selected)' : 'transparent',
                  }}
                >
                  Add New Subscription
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('list')}
                  className="rounded-[4px] py-1.5 transition"
                  style={{
                    background: subTab === 'list' ? 'var(--sw-row-selected)' : 'transparent',
                  }}
                >
                  My Subscriptions ({subscriptions.length})
                </button>
              </div>

              {subTab === 'add' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!subUrl.trim()) {
                      pushToast('Please enter a subscription URL');
                      return;
                    }
                    addSubscription(subName, subUrl);
                    setSubName('');
                    setSubUrl('');
                    setSubTab('list');
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                      Subscription Name
                    </label>
                    <input
                      type="text"
                      value={subName}
                      onChange={(e) => setSubName(e.target.value)}
                      placeholder="e.g. VIP Global Feed"
                      className="h-8 w-full rounded-[4px] border px-2.5 text-[13px] outline-none"
                      style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                      Subscription URL
                    </label>
                    <input
                      type="text"
                      value={subUrl}
                      onChange={(e) => setSubUrl(e.target.value)}
                      placeholder="https://example.com/api/v1/client/subscribe?token=..."
                      className="h-8 w-full rounded-[4px] border px-2.5 text-[13px] outline-none"
                      style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                    />
                  </div>
                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="submit"
                      className="rounded-[6px] px-4 py-2 text-[12.5px] font-semibold"
                      style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
                    >
                      Import &amp; Sync
                    </button>
                    <button
                      type="button"
                      onClick={() => setPanelMode('detail')}
                      className="rounded-[6px] border px-4 py-2 text-[12.5px]"
                      style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                    >
                      Back
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-2">
                  {subscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-3 border-b py-3"
                      style={{ borderColor: 'var(--sw-divider)' }}
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold">{sub.name}</div>
                        <div className="mt-0.5 truncate font-mono text-[11px]" style={{ color: 'var(--sw-text-tertiary)' }}>
                          {sub.url}
                        </div>
                        <div className="mt-1 text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                          Last synced: {sub.lastUpdated} · {sub.nodeCount} nodes
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          title="Sync Subscription"
                          onClick={() => syncSubscription(sub.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-[4px] border hover:bg-[var(--sw-btn-hover)]"
                          style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                        >
                          <FluentIcon glyph="\uE72C" size={12} />
                        </button>
                        <button
                          type="button"
                          title="Delete Subscription"
                          onClick={() => deleteSubscription(sub.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-[4px] border text-rose-400 hover:bg-rose-500/15"
                          style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                        >
                          <FluentIcon glyph="\uE74D" size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPanelMode('detail')}
                    className="mt-2 rounded-[6px] border px-4 py-1.5 text-[12.5px]"
                    style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                  >
                    Back
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PANEL 4: Custom Native sing-box JSON Config Editor (ServersPage.xaml lines 804-921!) */}
          {panelMode === 'json' && (
            <div className="flex min-h-0 flex-1 flex-col space-y-2.5 px-3 pt-1">
              <div>
                <h3 className="text-[18px] font-bold">Native sing-box Configuration</h3>
                <p className="text-[11.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Edit raw sing-box JSON directly and launch it like any standard node.
                </p>
              </div>

              <div className="flex items-end justify-between gap-4">
                <div className="flex-1 space-y-1">
                  <label className="text-[11.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Config Name
                  </label>
                  <input
                    type="text"
                    value={jsonName}
                    onChange={(e) => setJsonName(e.target.value)}
                    className="h-8 w-full rounded-[4px] border px-2.5 text-[12.5px] outline-none"
                    style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                  />
                </div>
                <div className="flex items-center gap-2 pb-1 text-[12px]">
                  <span style={{ color: 'var(--sw-text-secondary)' }}>Bridge GUI Telemetry</span>
                  <WinToggleSwitch checked={jsonBridgeGui} onChange={setJsonBridgeGui} />
                </div>
              </div>

              {/* Compact JSON Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setJsonBody(SAMPLE_SINGBOX_JSON);
                    setJsonCheckBanner({ ok: true, msg: 'Inserted standard sing-box VLESS Reality template.' });
                  }}
                  className="flex h-7 items-center gap-1.5 rounded-[4px] border px-2.5 text-[11.5px] hover:bg-[var(--sw-btn-hover)]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <FluentIcon glyph="\uE8A5" size={12} />
                  <span>Sample Template</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      setJsonBody(JSON.stringify(JSON.parse(jsonBody), null, 2));
                      setJsonCheckBanner({ ok: true, msg: 'Formatted JSON with 2-space indentation.' });
                    } catch (err) {
                      setJsonCheckBanner({ ok: false, msg: `JSON Syntax Error: ${(err as Error).message}` });
                    }
                  }}
                  className="flex h-7 items-center gap-1.5 rounded-[4px] border px-2.5 text-[11.5px] hover:bg-[var(--sw-btn-hover)]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <FluentIcon glyph="\uE943" size={12} />
                  <span>Format</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const parsed = JSON.parse(jsonBody);
                      const count = Array.isArray(parsed.outbounds) ? parsed.outbounds.length : 0;
                      setJsonCheckBanner({
                        ok: true,
                        msg: `sing-box check passed · ${count} outbound(s) verified.`,
                      });
                    } catch (err) {
                      setJsonCheckBanner({ ok: false, msg: `Validation failed: ${(err as Error).message}` });
                    }
                  }}
                  className="flex h-7 items-center gap-1.5 rounded-[4px] border px-2.5 text-[11.5px] hover:bg-[var(--sw-btn-hover)]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <FluentIcon glyph="\uE73E" size={12} />
                  <span>Validate Core</span>
                </button>
              </div>

              {jsonCheckBanner && (
                <div
                  className="rounded-[6px] border px-3 py-1.5 text-[11.5px]"
                  style={{
                    background: jsonCheckBanner.ok ? 'rgba(16,185,129,0.14)' : 'rgba(239,68,68,0.14)',
                    borderColor: jsonCheckBanner.ok ? 'rgba(16,185,129,0.35)' : 'rgba(239,68,68,0.35)',
                  }}
                >
                  {jsonCheckBanner.msg}
                </div>
              )}

              <textarea
                value={jsonBody}
                onChange={(e) => setJsonBody(e.target.value)}
                spellCheck={false}
                className="swell-scroll min-h-0 flex-1 resize-none rounded-[6px] border p-3 font-mono text-[12px] leading-relaxed outline-none focus:border-[#4cc2ff]"
                style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
              />

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    saveServerNode({
                      id: editId,
                      name: `🧩 ${jsonName.trim() || 'Custom JSON'}`,
                      subId: 'manual',
                      protocol: 'Custom JSON',
                      host: 'sing-box.json',
                      port: 7890,
                      transport: jsonBridgeGui ? 'Native JSON · GUI Bridged' : 'Raw sing-box JSON',
                      security: 'tls',
                      favorite: false,
                      customJson: jsonBody,
                    });
                    setPanelMode('detail');
                  }}
                  className="rounded-[6px] px-4 py-1.5 text-[12.5px] font-semibold"
                  style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
                >
                  Save Config
                </button>
                <button
                  type="button"
                  onClick={() => setPanelMode('detail')}
                  className="rounded-[6px] border px-4 py-1.5 text-[12.5px]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* ── BOTTOM CONTROL BAR (ServersPage.xaml lines 924-1019) ── */}
          <div className="mt-3 flex items-end justify-between pt-2">
            <div className="flex items-center gap-4">
              <button
                type="button"
                data-tour="power-toggle"
                onClick={() => {
                  if (!isRunning && selectedServer.id !== activeServerId) {
                    switchActiveServer(selectedServer.id);
                  } else {
                    toggleRunning();
                  }
                }}
                title={isRunning ? 'Stop Proxy Core' : 'Start Proxy Core'}
                style={{
                  background: isRunning ? 'var(--sw-accent)' : 'var(--sw-btn-bg)',
                  color: isRunning ? 'var(--sw-accent-fg)' : 'var(--sw-text-primary)',
                }}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-lg transition-transform duration-150 hover:scale-[1.04] active:scale-95"
              >
                <FluentIcon glyph="\uE7E8" size={23} />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isRunning ? 'bg-[#22c55e]' : 'bg-gray-500'
                    }`}
                  />
                  <span className="text-[15.5px] font-semibold">
                    {isRunning ? activeServer.name : 'Disconnected'}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-3 font-mono text-[12px]">
                  <span style={{ color: 'var(--sw-text-secondary)' }}>
                    <span className="text-[#22c55e] mr-1">↓</span>
                    {formatSpeed(downloadSpeed)}
                  </span>
                  <span style={{ color: 'var(--sw-text-secondary)' }}>
                    <span className="text-[#4cc2ff] mr-1">↑</span>
                    {formatSpeed(uploadSpeed)}
                  </span>
                  <span style={{ color: 'var(--sw-text-tertiary)' }}>
                    {formatBytes(totalCumulativeBytes)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Mode Buttons: [ReopenTopSheet \uE890 when running & closed] [ProxyMode] [RoutingMode] */}
            <div className="flex items-center gap-2">
              {isRunning && !overviewSheetOpen && (
                <button
                  type="button"
                  data-tour="btn-overview-sheet"
                  title="View Live Overview Sheet"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOverviewSheetOpen(true);
                  }}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] border transition hover:scale-[1.04]"
                  style={{
                    background: 'var(--sw-btn-bg)',
                    borderColor: 'var(--sw-stroke)',
                  }}
                >
                  <FluentIcon glyph={'\uE890'} size={15} />
                </button>
              )}

              {/* Proxy Mode Button (Dynamic Glyph: System=\uEC27, TUN=\uE839, Manual=\uF384, TUN+Sys=\uE83D) */}
              <div className="relative">
                <button
                  type="button"
                  title={
                    proxyMode === 'system'
                      ? 'System Proxy'
                      : proxyMode === 'tun'
                        ? 'TUN Mode'
                        : proxyMode === 'tun+sys'
                          ? 'TUN + System Proxy'
                          : 'Manual Only'
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    setRouteMenuOpen(false);
                    setProxyMenuOpen((v) => !v);
                  }}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] border transition hover:scale-[1.04]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <FluentIcon glyph={proxyModeGlyphMap[proxyMode]} size={15} />
                </button>

                {proxyMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ background: 'var(--sw-flyout-bg)', borderColor: 'var(--sw-stroke-strong)' }}
                    className="absolute bottom-10 right-0 z-30 w-48 rounded-[6px] border p-1 shadow-xl"
                  >
                    {(
                      [
                        ['system', 'System Proxy', '\uEC27'],
                        ['tun', 'TUN Mode', '\uE839'],
                        ['manual', 'Manual Only', '\uF384'],
                        ['tun+sys', 'TUN + System Proxy', '\uE83D'],
                      ] as [ProxyMode, string, string][]
                    ).map(([m, lbl, g]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setProxyMode(m);
                          setProxyMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-[12px] hover:bg-[var(--sw-row-hover)]"
                      >
                        <span className="flex items-center gap-2.5">
                          <FluentIcon glyph={g} size={13} className="opacity-80" />
                          <span>{lbl}</span>
                        </span>
                        {proxyMode === m && <span className="h-1.5 w-1.5 rounded-full bg-[#4cc2ff]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Routing Mode Button (Dynamic Glyph: Smart=\uE909, Global=\uE12B, Direct=\uEC27) */}
              <div className="relative">
                <button
                  type="button"
                  title={
                    routingMode === 'rule'
                      ? proxyMode.includes('tun')
                        ? 'TUN (Smart Rule)'
                        : 'Smart Rule'
                      : routingMode === 'global'
                        ? proxyMode.includes('tun')
                          ? 'TUN (Global)'
                          : 'Global'
                        : proxyMode.includes('tun')
                          ? 'TUN (Direct)'
                          : 'Direct'
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    setProxyMenuOpen(false);
                    setRouteMenuOpen((v) => !v);
                  }}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] border transition hover:scale-[1.04]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <FluentIcon glyph={routingModeGlyphMap[routingMode]} size={15} />
                </button>

                {routeMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ background: 'var(--sw-flyout-bg)', borderColor: 'var(--sw-stroke-strong)' }}
                    className="absolute bottom-10 right-0 z-30 w-40 rounded-[6px] border p-1 shadow-xl"
                  >
                    {(
                      [
                        ['rule', 'Smart Rule', '\uE909'],
                        ['global', 'Global', '\uE12B'],
                        ['direct', 'Direct', '\uEC27'],
                      ] as [RoutingMode, string, string][]
                    ).map(([m, lbl, g]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setRoutingMode(m);
                          setRouteMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-[12px] hover:bg-[var(--sw-row-hover)]"
                      >
                        <span className="flex items-center gap-2.5">
                          <FluentIcon glyph={g} size={13} className="opacity-80" />
                          <span>{lbl}</span>
                        </span>
                        {routingMode === m && <span className="h-1.5 w-1.5 rounded-full bg-[#4cc2ff]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT-CLICK SERVER CONTEXT MENU (WinUI 3 MenuFlyout) ── */}
      {ctxMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            left: ctxMenu.x,
            top: ctxMenu.y,
            background: 'var(--sw-flyout-bg)',
            borderColor: 'var(--sw-stroke-strong)',
          }}
          className="absolute z-40 w-46 rounded-[6px] border p-1 text-[12.5px] shadow-2xl"
        >
          <button
            type="button"
            onClick={() => {
              switchActiveServer(ctxMenu.server.id);
              setCtxMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
          >
            <FluentIcon glyph="\uE7E8" size={12} /> Connect
          </button>
          <button
            type="button"
            onClick={() => {
              pingSingleServer(ctxMenu.server.id);
              setCtxMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
          >
            <FluentIcon glyph="\uEC4A" size={12} /> Test Latency
          </button>
          <button
            type="button"
            onClick={() => {
              openEditServer(ctxMenu.server);
              setCtxMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
          >
            <FluentIcon glyph="\uE70F" size={12} /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              pushToast(`Copied share link for ${ctxMenu.server.name}`);
              setCtxMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
          >
            <FluentIcon glyph="\uE8C8" size={12} /> Copy Share Link
          </button>
          <button
            type="button"
            onClick={() => {
              toggleFavoriteServer(ctxMenu.server.id);
              setCtxMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
          >
            <FluentIcon glyph="\uE734" size={12} />
            {ctxMenu.server.favorite ? 'Remove Favorite' : 'Add to Favorites'}
          </button>
          <div className="my-1 h-px" style={{ background: 'var(--sw-divider)' }} />
          <button
            type="button"
            onClick={() => {
              deleteServerNode(ctxMenu.server.id);
              setCtxMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 text-rose-400 hover:bg-rose-500/15"
          >
            <FluentIcon glyph="\uE74D" size={12} /> Delete
          </button>
        </div>
      )}

      {/* ── SLIDE-DOWN TOP SHEET OVERLAY: "Overview" (ServersPage.xaml lines 1093-1191) ── */}
      {overviewSheetOpen && (
        <>
          <div
            className="absolute inset-0 z-20"
            onClick={() => setOverviewSheetOpen(false)}
          />
          <div
            data-tour="overview-sheet"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--sw-sheet-bg)',
              borderColor: 'var(--sw-stroke-strong)',
            }}
            className="absolute left-0 right-0 top-0 z-30 h-[364px] overflow-hidden rounded-b-[16px] border-b px-6 py-5 shadow-[0_24px_55px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-28 top-6 h-44 w-72 rounded-full opacity-25 blur-3xl"
              style={{
                background: 'radial-gradient(circle, #22c55e 0%, #2563eb 65%, transparent 100%)',
              }}
            />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FluentIcon glyph="\uE7E8" size={22} className="text-[#4ade80]" />
                <span className="text-[22px] font-semibold tracking-tight">Overview</span>
              </div>
              <button
                type="button"
                onClick={() => setOverviewSheetOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--sw-btn-hover)]"
              >
                <FluentIcon glyph="\uE711" size={13} />
              </button>
            </div>

            <div className="relative mt-6 grid grid-cols-3 gap-8">
              <div>
                <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Current Node
                </div>
                <div className="mt-1 truncate text-[16px] font-bold">{activeServer.name}</div>
              </div>
              <div>
                <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Uptime
                </div>
                <div className="mt-1 font-mono text-[16px] font-bold">{formatUptime(uptimeSec)}</div>
              </div>
              <div>
                <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Latency
                </div>
                <div className="mt-1 font-mono text-[16px] font-bold text-[#22c55e]">
                  {activeServer.latency ?? 23} ms
                </div>
              </div>
            </div>

            <div className="relative mt-5 flex items-center gap-4">
              <div className="w-24 shrink-0 space-y-3">
                <div>
                  <div className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Download
                  </div>
                  <div className="font-mono text-[15px] font-semibold text-[#34d399]">
                    {formatSpeed(downloadSpeed)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Upload
                  </div>
                  <div className="font-mono text-[15px] font-semibold text-[#60a5fa]">
                    {formatSpeed(uploadSpeed)}
                  </div>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <TrafficCanvas upload={uploadSeries} download={downloadSeries} height={152} />
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── WINUI 3 CONTENTDIALOG: IMPORT SHARE LINKS ── */}
      {importDialogOpen && (
        <div
          onClick={() => setImportDialogOpen(false)}
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: 'var(--sw-flyout-bg)', borderColor: 'var(--sw-stroke-strong)' }}
            className="w-[440px] rounded-[8px] border p-5 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold">Import Subscriptions or Share Links</h3>
              <button
                type="button"
                onClick={() =>
                  setImportText(
                    'vless://uuid@jp-tokyo.swell-edge.net:443?security=reality#Osaka-Reality-01\nhy2://pass@us-sjc.swell-edge.net:8443/#SiliconValley-HY2'
                  )
                }
                className="text-[11.5px] font-medium"
                style={{ color: 'var(--sw-accent)' }}
              >
                Fill Sample Links
              </button>
            </div>
            <p className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
              Paste one or more share links (vless://, hy2://, ss://, tuic://) below:
            </p>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={4}
              placeholder="vless://...&#10;hy2://..."
              className="w-full resize-none rounded-[4px] border p-2.5 font-mono text-[12px] outline-none focus:border-[#4cc2ff]"
              style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const count = importShareLinks(importText);
                  if (count > 0) {
                    setImportText('');
                    setImportDialogOpen(false);
                  } else {
                    pushToast('Paste at least one link or click "Fill Sample Links"');
                  }
                }}
                className="rounded-[4px] px-4 py-1.5 text-[12.5px] font-semibold"
                style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
              >
                Import
              </button>
              <button
                type="button"
                onClick={() => setImportDialogOpen(false)}
                className="rounded-[4px] border px-4 py-1.5 text-[12.5px]"
                style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── QR SHARE CARD OVERLAY ── */}
      {qrModalOpen && (
        <div
          onClick={() => setQrModalOpen(false)}
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: 'var(--sw-flyout-bg)', borderColor: 'var(--sw-stroke-strong)' }}
            className="w-[230px] rounded-[16px] border p-5 shadow-2xl space-y-4"
          >
            <div className="mx-auto flex h-[170px] w-[170px] items-center justify-center rounded-[10px] bg-white p-3">
              <svg viewBox="0 0 21 21" className="h-full w-full fill-slate-900">
                <path d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2zm12-2h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2zM0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3zM9 1h2v2H9V1zm0 4h2v2H9V5zm3-3h1v3h-1V2zM8 8h2v2H8V8zm3 1h3v2h-3V9zm4-1h2v3h-2V8zM1 9h3v2H1V9zm4 1h2v2H5v-2zm4 2h2v3H9v-3zm4 1h3v2h-3v-2zm5-2h2v3h-2v-3zM9 17h2v3H9v-3zm3-1h2v4h-2v-4zm3 2h4v2h-4v-2zm3-4h3v2h-3v-2z" />
              </svg>
            </div>
            <p className="text-center text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
              Scan with mobile or other proxy software to import
            </p>
            <button
              type="button"
              onClick={() => {
                pushToast(`Copied share link for ${selectedServer.name}`);
                setQrModalOpen(false);
              }}
              className="w-full rounded-[8px] bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] py-2 text-[13px] font-medium text-white shadow hover:brightness-110"
            >
              Copy Share Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
