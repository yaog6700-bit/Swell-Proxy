import { useState } from 'react';
import { FluentIcon, WinToggleSwitch } from '../FluentIcon';
import { useSwell } from '../store';

type SettingsTab =
  | 'Appearance'
  | 'Colors'
  | 'Routing'
  | 'DnsSettings'
  | 'Tailscale'
  | 'Autostart'
  | 'Backup'
  | 'About';

const CATEGORIES: { id: SettingsTab; label: string; glyph: string; title: string; subtitle: string }[] = [
  {
    id: 'Appearance',
    label: 'Appearance',
    glyph: '\uE790',
    title: 'Appearance',
    subtitle: 'Customize theme, display language, window backdrop, and interface layout',
  },
  {
    id: 'Colors',
    label: 'Protocol Colors',
    glyph: '\uE771',
    title: 'Protocol Colors',
    subtitle: 'Customize protocol badge accent colors shown in the server list',
  },
  {
    id: 'Routing',
    label: 'Routing',
    glyph: '\uE909',
    title: 'Routing & Privacy',
    subtitle: 'Configure regional direct bypass, ad-filtering rule-sets, and TUN stack',
  },
  {
    id: 'DnsSettings',
    label: 'DNS',
    glyph: '\uE81E',
    title: 'DNS & Resolution',
    subtitle: 'Configure encrypted remote DoH, domestic direct DNS, and FakeIP leak protection',
  },
  {
    id: 'Tailscale',
    label: 'Tailscale',
    glyph: '\uE703',
    title: 'Tailscale Endpoint',
    subtitle: 'Join private Tailscale or Headscale tailnets natively inside sing-box',
  },
  {
    id: 'Autostart',
    label: 'Startup',
    glyph: '\uE7E8',
    title: 'Startup & Ports',
    subtitle: 'Configure silent UAC-free boot task, tray behavior, and local listening ports',
  },
  {
    id: 'Backup',
    label: 'Backup & Restore',
    glyph: '\uE753',
    title: 'Backup & Restore',
    subtitle: 'Export or restore nodes, subscriptions, routing policies, and local settings',
  },
  {
    id: 'About',
    label: 'About & Core',
    glyph: '\uE946',
    title: 'About & Core Engine',
    subtitle: 'Switch between sing-box and Shoes (Rust) cores and check client updates',
  },
];

const COLOR_PRESETS = ['#60a5fa', '#34d399', '#a78bfa', '#fbbf24', '#38bdf8', '#f472b6', '#fb7185', '#2dd4bf'];

export function SettingsView() {
  const {
    appTheme,
    setAppTheme,
    backdrop,
    setBackdrop,
    enableClassicDashboard,
    setEnableClassicDashboard,
    enablePlugins,
    setEnablePlugins,
    bypassChina,
    setBypassChina,
    blockAds,
    setBlockAds,
    protocolColors,
    setProtocolColor,
    coreEngine,
    setCoreEngine,
    pushToast,
  } = useSwell();

  const [tab, setTab] = useState<SettingsTab>('Appearance');
  const [privacyLock, setPrivacyLock] = useState(false);

  // DNS state
  const [remoteDns, setRemoteDns] = useState('https://1.1.1.1/dns-query');
  const [directDns, setDirectDns] = useState('https://223.5.5.5/dns-query');
  const [fakeIp, setFakeIp] = useState(true);

  // Tailscale state
  const [tsEnabled, setTsEnabled] = useState(false);
  const [tsHost, setTsHost] = useState('swell-win11-pc');
  const [tsControlUrl, setTsControlUrl] = useState('');
  const [tsAcceptRoutes, setTsAcceptRoutes] = useState(true);

  // Startup state
  const [silentBoot, setSilentBoot] = useState(true);
  const [minimizeOnClose, setMinimizeOnClose] = useState(true);
  const [mixedPort, setMixedPort] = useState('7890');

  const activeMeta = CATEGORIES.find((c) => c.id === tab) ?? CATEGORIES[0];

  return (
    <div className="flex h-full pl-3 pr-6 pt-3 pb-5">
      {/* Left Master Panel: 220px Settings Categories List (SettingsPage.xaml lines 19-187) */}
      <div className="w-[220px] shrink-0 pr-4 flex flex-col">
        <div className="mb-4 pl-3">
          <h2 className="text-[20px] font-semibold tracking-tight">Settings</h2>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
            Preferences &amp; core configuration
          </p>
        </div>

        <div className="space-y-1">
          {CATEGORIES.map((cat) => {
            const selected = tab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setTab(cat.id)}
                className="relative flex h-9 w-full items-center gap-3 rounded-[6px] px-3.5 text-left text-[13.5px] font-medium transition hover:bg-[var(--sw-row-hover)]"
                style={{
                  background: selected ? 'var(--sw-row-selected)' : undefined,
                }}
              >
                {selected && (
                  <span
                    className="absolute left-0.5 top-2.5 bottom-2.5 w-[3px] rounded-full"
                    style={{ background: 'var(--sw-accent)' }}
                  />
                )}
                <FluentIcon glyph={cat.glyph} size={15} style={{ color: 'var(--sw-text-secondary)' }} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Divider */}
      <div className="w-px shrink-0" style={{ background: 'var(--sw-divider)' }} />

      {/* Right Detail Panel (SettingsPage.xaml lines 193-1028) */}
      <div className="swell-scroll flex-1 overflow-y-auto pl-6 pr-2">
        <div className="mb-5">
          <h3 className="text-[20px] font-semibold tracking-tight">{activeMeta.title}</h3>
          <p className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
            {activeMeta.subtitle}
          </p>
        </div>

        <div className="max-w-[620px] space-y-3 pb-4">
          {/* TAB 1: Appearance */}
          {tab === 'Appearance' && (
            <>
              <div className="text-[13.5px] font-medium pb-1">Language, Theme &amp; Window Backdrop</div>

              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div>
                  <div className="text-[14px]">Display Language</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Switch the client interface language (English / Simplified Chinese)
                  </div>
                </div>
                <select
                  defaultValue="en-US"
                  onChange={() => pushToast('Language preference saved')}
                  className="h-8 w-40 rounded-[4px] border px-2.5 text-[12.5px] outline-none"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <option value="en-US">English</option>
                  <option value="zh-CN">简体中文</option>
                </select>
              </div>

              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div>
                  <div className="text-[14px]">App Theme</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Choose light, dark, or system color mode
                  </div>
                </div>

                <div className="grid grid-cols-3 rounded-[6px] border p-0.5 text-[12.5px]" style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}>
                  <button
                    type="button"
                    onClick={() => setAppTheme('light')}
                    className="relative flex items-center justify-center gap-1.5 rounded-[4px] px-3 py-1.5"
                    style={{ background: appTheme === 'light' ? 'var(--sw-row-selected)' : 'transparent' }}
                  >
                    <FluentIcon glyph="\uE706" size={13} /> Light
                    {appTheme === 'light' && (
                      <span className="absolute bottom-0.5 h-[2px] w-4 rounded-full bg-[#4cc2ff]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAppTheme('dark')}
                    className="relative flex items-center justify-center gap-1.5 rounded-[4px] px-3 py-1.5"
                    style={{ background: appTheme === 'dark' ? 'var(--sw-row-selected)' : 'transparent' }}
                  >
                    <FluentIcon glyph="\uE708" size={13} /> Dark
                    {appTheme === 'dark' && (
                      <span className="absolute bottom-0.5 h-[2px] w-4 rounded-full bg-[#4cc2ff]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAppTheme('dark')}
                    className="flex items-center justify-center gap-1.5 rounded-[4px] px-3 py-1.5 opacity-80"
                  >
                    <FluentIcon glyph="\uE770" size={13} /> System
                  </button>
                </div>
              </div>

              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div>
                  <div className="text-[14px]">Window Backdrop</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Select the translucent material used for the main window
                  </div>
                </div>
                <select
                  value={backdrop}
                  onChange={(e) => {
                    const b = e.target.value as 'Mica' | 'Acrylic';
                    setBackdrop(b);
                    pushToast(`Window Backdrop: ${b}`);
                  }}
                  className="h-8 w-40 rounded-[4px] border px-2.5 text-[12.5px] outline-none"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <option value="Mica">Mica</option>
                  <option value="Acrylic">Acrylic</option>
                </select>
              </div>

              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div className="pr-4">
                  <div className="text-[14px]">Enable Classic Dashboard</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Show or hide the Dashboard tab in the top-left navigation menu
                  </div>
                </div>
                <WinToggleSwitch
                  checked={enableClassicDashboard}
                  onChange={(v) => {
                    setEnableClassicDashboard(v);
                    pushToast(v ? 'Dashboard tab enabled in menu' : 'Dashboard tab hidden');
                  }}
                />
              </div>

              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div className="pr-4">
                  <div className="text-[14px]">Privacy Lock Mode</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Require a password on launch and allow locking to the system tray
                  </div>
                </div>
                <WinToggleSwitch checked={privacyLock} onChange={setPrivacyLock} />
              </div>

              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div className="pr-4">
                  <div className="text-[14px]">Enable JavaScript Plugins</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Show the Plugins tab in the menu and enable JavaScript extensions
                  </div>
                </div>
                <WinToggleSwitch
                  checked={enablePlugins}
                  onChange={(v) => {
                    setEnablePlugins(v);
                    pushToast(v ? 'Plugins tab enabled in menu' : 'Plugins disabled');
                  }}
                />
              </div>
            </>
          )}

          {/* TAB 2: Protocol Colors */}
          {tab === 'Colors' && (
            <div
              className="divide-y rounded-[8px] border px-4"
              style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
            >
              {Object.entries(protocolColors).map(([proto, hex]) => (
                <div
                  key={proto}
                  style={{ borderColor: 'var(--sw-divider)' }}
                  className="flex items-center justify-between py-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="h-3 w-3 rounded-full" style={{ background: hex }} />
                    <span className="text-[13.5px] font-semibold" style={{ color: hex }}>
                      {proto}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {COLOR_PRESETS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setProtocolColor(proto, c)}
                        style={{ background: c }}
                        className={`h-5 w-5 rounded-full transition-transform hover:scale-110 ${
                          hex === c ? 'ring-2 ring-white' : 'opacity-70'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: Routing */}
          {tab === 'Routing' && (
            <div
              className="divide-y rounded-[8px] border px-4"
              style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
            >
              <div className="flex items-center justify-between py-3.5" style={{ borderColor: 'var(--sw-divider)' }}>
                <div className="pr-4">
                  <div className="text-[14px] font-medium">Regional &amp; OS Direct Bypass</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Automatically route local regional &amp; OS update rule-sets via Direct
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    title="Update Rule-Sets"
                    onClick={() => pushToast('Updated .srs routing rule-sets')}
                    className="rounded p-1.5 hover:bg-[var(--sw-btn-hover)]"
                  >
                    <FluentIcon glyph="\uE895" size={14} />
                  </button>
                  <WinToggleSwitch checked={bypassChina} onChange={setBypassChina} />
                </div>
              </div>

              <div className="flex items-center justify-between py-3.5" style={{ borderColor: 'var(--sw-divider)' }}>
                <div className="pr-4">
                  <div className="text-[14px] font-medium">Block Ads &amp; Trackers</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Block known ad and telemetry domains via geosite-category-ads-all.srs
                  </div>
                </div>
                <WinToggleSwitch checked={blockAds} onChange={setBlockAds} />
              </div>
            </div>
          )}

          {/* TAB 4: DNS */}
          {tab === 'DnsSettings' && (
            <div
              className="space-y-4 rounded-[8px] border p-4"
              style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] font-medium">Remote Proxy DNS</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Encrypted DoH/DoT resolver queried through the proxy tunnel
                  </div>
                </div>
                <input
                  type="text"
                  value={remoteDns}
                  onChange={(e) => setRemoteDns(e.target.value)}
                  className="h-8 w-56 rounded-[4px] border px-2.5 font-mono text-[12px] outline-none"
                  style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                />
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] font-medium">Direct Domestic DNS</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Resolver used for domestic domains and server bootstrap resolution
                  </div>
                </div>
                <input
                  type="text"
                  value={directDns}
                  onChange={(e) => setDirectDns(e.target.value)}
                  className="h-8 w-56 rounded-[4px] border px-2.5 font-mono text-[12px] outline-none"
                  style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                />
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-medium">FakeIP Accelerated Resolution</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Eliminate DNS round-trip latency and prevent TUN DNS leaks
                  </div>
                </div>
                <WinToggleSwitch checked={fakeIp} onChange={setFakeIp} />
              </div>
            </div>
          )}

          {/* TAB 5: Tailscale */}
          {tab === 'Tailscale' && (
            <div
              className="space-y-4 rounded-[8px] border p-4"
              style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
            >
              <div className="flex items-center justify-between">
                <div className="pr-4">
                  <div className="text-[14px] font-medium">Enable Tailscale Endpoint</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Join your private tailnet directly from sing-box without installing the Tailscale client
                  </div>
                </div>
                <WinToggleSwitch
                  checked={tsEnabled}
                  onChange={(v) => {
                    setTsEnabled(v);
                    pushToast(v ? 'Tailscale endpoint enabled' : 'Tailscale endpoint disabled');
                  }}
                />
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] font-medium">Node Hostname</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Device name advertised in your tailnet
                  </div>
                </div>
                <input
                  type="text"
                  value={tsHost}
                  onChange={(e) => setTsHost(e.target.value)}
                  className="h-8 w-52 rounded-[4px] border px-2.5 font-mono text-[12px] outline-none"
                  style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                />
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] font-medium">Control Server URL</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Leave blank for official Tailscale or enter a self-hosted Headscale URL
                  </div>
                </div>
                <input
                  type="text"
                  value={tsControlUrl}
                  onChange={(e) => setTsControlUrl(e.target.value)}
                  placeholder="Official Tailscale"
                  className="h-8 w-52 rounded-[4px] border px-2.5 font-mono text-[12px] outline-none"
                  style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                />
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-medium">Accept Subnet Routes</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Accept CIDR routes advertised by peer tailnet nodes
                  </div>
                </div>
                <WinToggleSwitch checked={tsAcceptRoutes} onChange={setTsAcceptRoutes} />
              </div>
            </div>
          )}

          {/* TAB 6: Startup */}
          {tab === 'Autostart' && (
            <div
              className="space-y-4 rounded-[8px] border p-4"
              style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
            >
              <div className="flex items-center justify-between">
                <div className="pr-4">
                  <div className="text-[14px] font-medium">Silent Launch at Windows Login (No UAC Prompt)</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Uses scheduled elevated task so TUN mode starts silently on boot
                  </div>
                </div>
                <WinToggleSwitch checked={silentBoot} onChange={setSilentBoot} />
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-medium">Minimize to System Tray on Close</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Reclaim UI memory via EcoQoS (~6 MB) while keeping proxy active
                  </div>
                </div>
                <WinToggleSwitch checked={minimizeOnClose} onChange={setMinimizeOnClose} />
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-medium">Local Mixed HTTP / SOCKS5 Port</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Listening on 127.0.0.1
                  </div>
                </div>
                <input
                  type="number"
                  value={mixedPort}
                  onChange={(e) => setMixedPort(e.target.value)}
                  className="h-8 w-28 rounded-[4px] border px-2.5 font-mono text-[12.5px] outline-none"
                  style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
                />
              </div>
            </div>
          )}

          {/* TAB 7: Backup & Restore */}
          {tab === 'Backup' && (
            <div
              className="space-y-3 rounded-[8px] border p-4"
              style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-medium">Export Configuration Snapshot</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Bundle nodes_config.json, routing rules, and local preferences
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => pushToast('Exported swell-backup-20261202.json')}
                  className="rounded-[4px] px-3.5 py-1.5 text-[12.5px] font-semibold"
                  style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
                >
                  Export Backup
                </button>
              </div>
            </div>
          )}

          {/* TAB 8: About & Core */}
          {tab === 'About' && (
            <div className="space-y-3">
              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div className="flex items-center gap-3.5">
                  <img src="./assets/output.ico" alt="" className="h-11 w-11" />
                  <div>
                    <div className="text-[16px] font-bold">Swell Proxy</div>
                    <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                      Version 3.1.11 · Native WinUI 3 (Windows App SDK)
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => pushToast('You are running the latest version (v3.1.11)')}
                  className="rounded-[4px] border px-3 py-1.5 text-[12px] hover:bg-[var(--sw-btn-hover)]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  Check for Updates
                </button>
              </div>

              <div
                className="flex items-center justify-between rounded-[8px] border p-4"
                style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <div className="pr-4">
                  <div className="text-[14px] font-medium">Proxy Core Driver</div>
                  <div className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    Switch between official sing-box and experimental Shoes (Rust) core
                  </div>
                </div>

                <div
                  className="grid grid-cols-2 gap-0.5 rounded-[6px] border p-0.5 text-[12.5px]"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <button
                    type="button"
                    onClick={() => setCoreEngine('sing-box')}
                    className="rounded-[4px] px-3 py-1.5 font-medium"
                    style={{ background: coreEngine === 'sing-box' ? 'var(--sw-row-selected)' : 'transparent' }}
                  >
                    sing-box 1.11
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoreEngine('shoes')}
                    className="rounded-[4px] px-3 py-1.5 font-medium"
                    style={{ background: coreEngine === 'shoes' ? 'var(--sw-row-selected)' : 'transparent' }}
                  >
                    Shoes (Rust)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
