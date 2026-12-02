import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { ConnectionsPathIcon, FluentIcon, LogsPathIcon, WinToggleSwitch } from './FluentIcon';
import { formatBytes, formatSpeed, type ReplicaPage, type RoutingMode } from './model';
import { useSwell } from './store';

const STAGE_W = 1180;
const STAGE_H = 776;
const TASKBAR_H = 44;
const WORK_H = STAGE_H - TASKBAR_H;
const MIN_W = 780;
const MIN_H = 540;

const EDGES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const;
type Edge = (typeof EDGES)[number];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function DesktopStage({
  children,
  overlayCursor,
}: {
  children: ReactNode;
  overlayCursor?: ReactNode;
}) {
  const {
    isRunning,
    toggleRunning,
    routingMode,
    setRoutingMode,
    proxyMode,
    appTheme,
    toggleAppTheme,
    backdrop,
    enableClassicDashboard,
    enablePlugins,
    miniMode,
    setMiniMode,
    maximized,
    setMaximized,
    navDrawerOpen,
    setNavDrawerOpen,
    activePage,
    setActivePage,
    trayOpen,
    setTrayOpen,
    autoSelectEnabled,
    setAutoSelectEnabled,
    activeServer,
    servers,
    switchActiveServer,
    pingAllServers,
    uploadSpeed,
    downloadSpeed,
    sessionUpload,
    sessionDownload,
    toast,
    takeOverByUser,
  } = useSwell();

  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [windowFocused, setWindowFocused] = useState(true);
  const [minimizedToTray, setMinimizedToTray] = useState(false);

  // Authentic Swell Proxy MainWindow.xaml.cs dimensions: 960 x 690 centered
  const [rect, setRect] = useState({
    x: 110,
    y: 18,
    w: 960,
    h: 694,
  });

  const [miniPos, setMiniPos] = useState({ x: 860, y: 520 });
  const [clockText, setClockText] = useState('11:48 PM');
  const [themeSpinning, setThemeSpinning] = useState(false);
  const [trayContextOpen, setTrayContextOpen] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      setClockText(
        new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.min(1, w / STAGE_W));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const startWindowDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || maximized) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, select, a')) return;
    e.preventDefault();
    takeOverByUser();
    setWindowFocused(true);
    setTrayOpen(false);

    const frame = e.currentTarget;
    frame.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const y0 = e.clientY;
    const startRect = { ...rect };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      const dx = (ev.clientX - x0) / scale;
      const dy = (ev.clientY - y0) / scale;
      setRect({
        ...startRect,
        x: Math.round(clamp(startRect.x + dx, 0, STAGE_W - startRect.w)),
        y: Math.round(clamp(startRect.y + dy, 0, WORK_H - startRect.h)),
      });
    };
    const onEnd = () => {
      frame.removeEventListener('pointermove', onMove);
      frame.removeEventListener('pointerup', onEnd);
      frame.removeEventListener('pointercancel', onEnd);
    };
    frame.addEventListener('pointermove', onMove);
    frame.addEventListener('pointerup', onEnd);
    frame.addEventListener('pointercancel', onEnd);
  };

  const startMiniDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    takeOverByUser();
    const frame = e.currentTarget;
    frame.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const y0 = e.clientY;
    const start = { ...miniPos };

    const onMove = (ev: PointerEvent) => {
      setMiniPos({
        x: Math.round(clamp(start.x + (ev.clientX - x0) / scale, 12, STAGE_W - 246)),
        y: Math.round(clamp(start.y + (ev.clientY - y0) / scale, 12, WORK_H - 142)),
      });
    };
    const onEnd = () => {
      frame.removeEventListener('pointermove', onMove);
      frame.removeEventListener('pointerup', onEnd);
      frame.removeEventListener('pointercancel', onEnd);
    };
    frame.addEventListener('pointermove', onMove);
    frame.addEventListener('pointerup', onEnd);
    frame.addEventListener('pointercancel', onEnd);
  };

  const startResize = (edge: Edge) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || maximized) return;
    e.preventDefault();
    e.stopPropagation();
    takeOverByUser();
    setWindowFocused(true);

    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const y0 = e.clientY;
    const from = { ...rect };

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - x0) / scale;
      const dy = (ev.clientY - y0) / scale;
      let { x, y, w, h } = from;
      if (edge.includes('e')) w = clamp(from.w + dx, MIN_W, STAGE_W - from.x);
      if (edge.includes('s')) h = clamp(from.h + dy, MIN_H, WORK_H - from.y);
      if (edge.includes('w')) {
        x = clamp(from.x + dx, 0, from.x + from.w - MIN_W);
        w = from.w + from.x - x;
      }
      if (edge.includes('n')) {
        y = clamp(from.y + dy, 0, from.y + from.h - MIN_H);
        h = from.h + from.y - y;
      }
      setRect({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
    };
    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onEnd);
      handle.removeEventListener('pointercancel', onEnd);
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onEnd);
    handle.addEventListener('pointercancel', onEnd);
  };

  const isDark = appTheme === 'dark';
  const themeClass = isDark ? 'swell-theme-dark' : 'swell-theme-light';

  const winStyle: CSSProperties = maximized
    ? { left: 0, top: 0, width: STAGE_W, height: WORK_H }
    : { left: rect.x, top: rect.y, width: rect.w, height: rect.h };

  const cursorMap: Record<Edge, string> = {
    n: 'cursor-ns-resize -top-1 left-2 right-2 h-2',
    s: 'cursor-ns-resize -bottom-1 left-2 right-2 h-2',
    e: 'cursor-ew-resize top-2 bottom-2 -right-1 w-2',
    w: 'cursor-ew-resize top-2 bottom-2 -left-1 w-2',
    ne: 'cursor-nesw-resize -top-1.5 -right-1.5 w-3.5 h-3.5',
    nw: 'cursor-nwse-resize -top-1.5 -left-1.5 w-3.5 h-3.5',
    se: 'cursor-nwse-resize -bottom-1.5 -right-1.5 w-3.5 h-3.5',
    sw: 'cursor-nesw-resize -bottom-1.5 -left-1.5 w-3.5 h-3.5',
  };

  // Exact MainWindow.xaml NavigationView items (lines 45-135)
  const menuItems: {
    id: ReplicaPage;
    label: string;
    renderIcon: () => ReactNode;
    separatorBefore?: boolean;
  }[] = [
    ...(enableClassicDashboard
      ? [
          {
            id: 'dashboard' as ReplicaPage,
            label: 'Dashboard',
            renderIcon: () => <FluentIcon glyph="\uE80F" size={15} />,
          },
        ]
      : []),
    {
      id: 'servers',
      label: 'Servers',
      renderIcon: () => <FluentIcon glyph="\uE128" size={15} />,
    },
    {
      id: 'routing',
      label: 'Routing',
      renderIcon: () => <FluentIcon glyph="\uE8B1" size={15} />,
    },
    {
      id: 'traffic',
      label: 'Traffic',
      renderIcon: () => (
        <img
          src="./assets/nav_traffic.png"
          alt=""
          className={`h-4 w-4 object-contain ${isDark ? ' opacity-90' : 'invert opacity-75'}`}
        />
      ),
    },
    {
      id: 'connections',
      label: 'Connections',
      renderIcon: () => <ConnectionsPathIcon size={16} />,
    },
    {
      id: 'logs',
      label: 'Logs',
      renderIcon: () => <LogsPathIcon size={16} />,
    },
    ...(enablePlugins
      ? [
          {
            id: 'plugins' as ReplicaPage,
            label: 'Plugins',
            renderIcon: () => <FluentIcon glyph="\uECAA" size={15} />,
          },
        ]
      : []),
    {
      id: 'settings',
      label: 'Settings',
      separatorBefore: true,
      renderIcon: () => <FluentIcon glyph="\uE713" size={15} />,
    },
  ];

  // Authentic dynamic titlebar/tray icon: output.ico when running, output_grey.ico when stopped!
  const appIconSrc = isRunning ? './assets/output.ico' : './assets/output_grey.ico';

  return (
    <div ref={outerRef} className="w-full">
      <div
        className="relative mx-auto overflow-hidden rounded-2xl border border-white/12 shadow-[0_32px_90px_-15px_rgba(0,0,0,0.85)]"
        style={{ height: Math.round(STAGE_H * scale) }}
      >
        <div
          data-swell-stage
          className="relative origin-top-left select-none overflow-hidden"
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${scale})`,
          }}
          onPointerDownCapture={(e) => {
            if (e.nativeEvent.isTrusted) takeOverByUser();
          }}
          onWheelCapture={(e) => {
            if (e.nativeEvent.isTrusted) takeOverByUser();
          }}
          onKeyDownCapture={(e) => {
            if (e.nativeEvent.isTrusted) takeOverByUser();
          }}
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).dataset.desktopWallpaper) {
              setWindowFocused(false);
              setTrayOpen(false);
              setNavDrawerOpen(false);
            }
          }}
        >
          {/* Windows 11 Desktop Wallpaper */}
          <div
            data-desktop-wallpaper="true"
            className="absolute inset-0 transition-colors duration-500"
            style={{
              background: isDark
                ? 'radial-gradient(circle at 22% 24%, #10263f 0%, transparent 46%), radial-gradient(circle at 78% 30%, #191c36 0%, transparent 48%), radial-gradient(circle at 50% 80%, #0d2b32 0%, transparent 50%), linear-gradient(145deg, #080b12 0%, #0d1320 55%, #07090f 100%)'
                : 'radial-gradient(circle at 22% 24%, #cfe8ff 0%, transparent 48%), radial-gradient(circle at 78% 28%, #dde3ff 0%, transparent 50%), linear-gradient(145deg, #e6effa 0%, #f1f5fb 100%)',
            }}
          >
            {/* Desktop Shortcut Icon */}
            <button
              type="button"
              onClick={() => {
                setMinimizedToTray(false);
                setMiniMode(false);
                setWindowFocused(true);
              }}
              className="group absolute left-4 top-4 flex w-20 flex-col items-center gap-1.5 rounded-md p-2 text-center hover:bg-white/10"
            >
              <img src="./assets/output.ico" alt="Swell Proxy" className="h-9 w-9 drop-shadow-md group-hover:scale-105 transition-transform" />
              <span className="text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                Swell Proxy
              </span>
            </button>
          </div>

          {/* ── AUTHENTIC WINUI 3 MAIN WINDOW (MainWindow.xaml) ── */}
          {!minimizedToTray && !miniMode && (
            <div
              data-swell-window
              onPointerMoveCapture={(e) => {
                // Argus-style instant handover: the moment the user's real pointer moves inside the window, stop auto-tour!
                if (e.nativeEvent.isTrusted) takeOverByUser();
              }}
              onMouseDown={() => {
                setWindowFocused(true);
                setTrayOpen(false);
              }}
              style={{
                ...winStyle,
                background:
                  backdrop === 'Acrylic'
                    ? isDark
                      ? 'rgba(28, 28, 31, 0.80)'
                      : 'rgba(246, 247, 250, 0.82)'
                    : windowFocused
                      ? 'var(--sw-win-bg)'
                      : 'var(--sw-win-inactive)',
                borderColor: windowFocused ? 'var(--sw-stroke-strong)' : 'var(--sw-stroke)',
              }}
              className={`${themeClass} absolute flex flex-col overflow-hidden border backdrop-blur-2xl transition-[background,border-color] duration-200 ${
                maximized ? 'rounded-none' : 'rounded-[8px]'
              } shadow-[0_28px_70px_rgba(0,0,0,0.68)]`}
            >
              {/* ── 48px WinUI 3 ExtendsContentIntoTitleBar (MainWindow.xaml lines 176-209) ── */}
              <div
                onPointerDown={startWindowDrag}
                onDoubleClick={() => setMaximized((m) => !m)}
                className="relative z-20 flex h-12 shrink-0 items-start justify-between"
              >
                {/* Left: Hamburger Button (x=4, y=6, w=40, h=36) + LogoStackPanel (Margin="48,0,0,0") */}
                <div className="flex h-12 items-center pl-1">
                  <button
                    type="button"
                    data-tour="btn-hamburger"
                    title="Navigation"
                    onClick={(e) => {
                      e.stopPropagation();
                      setNavDrawerOpen((v) => !v);
                    }}
                    className="flex h-9 w-10 items-center justify-center rounded-[4px] transition-colors hover:bg-[var(--sw-btn-hover)]"
                  >
                    <FluentIcon glyph="\uE700" size={15} />
                  </button>

                  {!navDrawerOpen && (
                    <div className="ml-1 flex items-center gap-2 pointer-events-none">
                      <img src={appIconSrc} alt="" className="h-[18px] w-[18px] object-contain" />
                      <span className="text-[12px] font-semibold tracking-tight">Swell Proxy</span>
                    </div>
                  )}
                </div>

                {/* Subtle status notification pill */}
                {toast && (
                  <div
                    className="pointer-events-none absolute left-1/2 top-2.5 -translate-x-1/2 rounded-md border px-3 py-1 text-[11.5px] font-medium shadow-lg"
                    style={{
                      background: 'var(--sw-flyout-bg)',
                      borderColor: 'var(--sw-stroke-strong)',
                    }}
                  >
                    {toast.text}
                  </div>
                )}

                {/* Right: Native Windows 11 DWM Caption Buttons (46x32, 10px Segoe Fluent Icons) */}
                <div className="flex items-start">
                  <button
                    type="button"
                    title="Minimize"
                    onClick={() => setMinimizedToTray(true)}
                    className="flex h-8 w-[46px] items-center justify-center transition-colors hover:bg-[var(--sw-btn-hover)]"
                  >
                    <FluentIcon glyph="\uE921" size={10} />
                  </button>
                  <button
                    type="button"
                    title={maximized ? 'Restore Down' : 'Maximize'}
                    onClick={() => setMaximized((m) => !m)}
                    className="flex h-8 w-[46px] items-center justify-center transition-colors hover:bg-[var(--sw-btn-hover)]"
                  >
                    <FluentIcon glyph={maximized ? '\uE923' : '\uE922'} size={10} />
                  </button>
                  <button
                    type="button"
                    title="Close to Tray"
                    onClick={() => {
                      setMinimizedToTray(true);
                      setTrayOpen(true);
                    }}
                    className="flex h-8 w-[46px] items-center justify-center transition-colors hover:bg-[#c42b1c] hover:text-white"
                  >
                    <FluentIcon glyph="\uE8BB" size={10} />
                  </button>
                </div>
              </div>

              {/* ── FLOATING PANE MORPH CARD MENU (Helpers/PaneMorphAnimator.cs: x=4, y=4, w=196, r=8) ── */}
              {navDrawerOpen && (
                <>
                  <div
                    className="absolute inset-0 z-30"
                    onMouseDown={() => setNavDrawerOpen(false)}
                  />
                  <div
                    data-tour="nav-drawer"
                    style={{
                      background: 'var(--sw-flyout-bg)',
                      borderColor: 'var(--sw-stroke-strong)',
                    }}
                    className="absolute left-1 top-1 z-40 w-[196px] rounded-[8px] border p-1 shadow-[0_16px_38px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
                  >
                    {/* Header controls inside drawer (MainWindow.xaml lines 185-208): [≡] [MiniMode] ... [Theme] */}
                    <div className="mb-1 flex h-9 items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="Close Navigation"
                          onClick={() => setNavDrawerOpen(false)}
                          className="flex h-9 w-10 items-center justify-center rounded-[4px] hover:bg-[var(--sw-btn-hover)]"
                        >
                          <FluentIcon glyph="\uE700" size={15} />
                        </button>
                        <button
                          type="button"
                          title="Mini Mode"
                          onClick={() => {
                            setNavDrawerOpen(false);
                            setMiniMode(true);
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-[4px] hover:bg-[var(--sw-btn-hover)]"
                        >
                          <FluentIcon glyph="\uEA49" size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                        onClick={() => {
                          setThemeSpinning(true);
                          toggleAppTheme();
                          window.setTimeout(() => setThemeSpinning(false), 320);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-[4px] hover:bg-[var(--sw-btn-hover)]"
                      >
                        <FluentIcon
                          glyph={isDark ? '\uE706' : '\uE708'}
                          size={16}
                          className={`transition-transform duration-300 ${themeSpinning ? 'rotate-180 scale-75' : ''}`}
                        />
                      </button>
                    </div>

                    {/* Menu Items */}
                    <div className="space-y-0.5 pb-0.5">
                      {menuItems.map((item) => {
                        const selected = activePage === item.id;
                        return (
                          <div key={item.id}>
                            {item.separatorBefore && (
                              <div className="my-1 h-px mx-2" style={{ background: 'var(--sw-divider)' }} />
                            )}
                            <button
                              type="button"
                              data-tour={`nav-${item.id}`}
                              onClick={() => {
                                setActivePage(item.id);
                                setNavDrawerOpen(false);
                              }}
                              className="relative flex h-9 w-full items-center gap-3 rounded-[6px] px-3 text-[13.5px] transition-colors hover:bg-[var(--sw-row-hover)]"
                              style={{
                                background: selected ? 'var(--sw-row-selected)' : undefined,
                                color: 'var(--sw-text-primary)',
                              }}
                            >
                              {selected && (
                                <span
                                  className="absolute left-0.5 top-2.5 bottom-2.5 w-[3px] rounded-full"
                                  style={{ background: 'var(--sw-accent)' }}
                                />
                              )}
                              <span className="flex w-4 items-center justify-center opacity-90">
                                {item.renderIcon()}
                              </span>
                              <span>{item.label}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* ── CONTENT FRAME (MainWindow.xaml ContentFrame) ── */}
              <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>

              {/* 8-Direction Resize Handles */}
              {!maximized &&
                EDGES.map((edge) => (
                  <i
                    key={edge}
                    onPointerDown={startResize(edge)}
                    className={`absolute z-20 ${cursorMap[edge]}`}
                  />
                ))}
            </div>
          )}

          {/* ── MINI MODE FLOATING WINDOW (MainWindow.xaml lines 212-258) ── */}
          {!minimizedToTray && miniMode && (
            <div
              onPointerDown={startMiniDrag}
              style={{
                left: miniPos.x,
                top: miniPos.y,
                width: 236,
                height: 132,
                background: 'var(--sw-win-bg)',
                borderColor: 'var(--sw-stroke-strong)',
              }}
              className={`${themeClass} absolute z-30 flex flex-col justify-between rounded-[8px] border px-4 py-3 shadow-2xl backdrop-blur-2xl cursor-move`}
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 pr-2 pt-1">
                  <div className="truncate text-[15px] font-semibold">{activeServer.name}</div>
                  <div className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    {routingMode === 'rule' ? 'Rule' : routingMode === 'global' ? 'Global' : 'Direct'}
                  </div>
                </div>
                <div className="flex items-center -mr-2 -mt-1">
                  <button
                    type="button"
                    title="Expand"
                    onClick={() => setMiniMode(false)}
                    className="flex h-6 w-7 items-center justify-center rounded hover:bg-[var(--sw-btn-hover)]"
                  >
                    <FluentIcon glyph="\uE740" size={11} />
                  </button>
                  <button
                    type="button"
                    title="Hide to Tray"
                    onClick={() => {
                      setMinimizedToTray(true);
                      setTrayOpen(true);
                    }}
                    className="flex h-6 w-7 items-center justify-center rounded hover:bg-[#c42b1c] hover:text-white"
                  >
                    <FluentIcon glyph="\uE711" size={11} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={toggleRunning}
                  style={{
                    background: isRunning ? 'var(--sw-accent)' : 'var(--sw-btn-bg)',
                    color: isRunning ? 'var(--sw-accent-fg)' : 'var(--sw-text-primary)',
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95"
                >
                  <FluentIcon glyph="\uE7E8" size={16} />
                </button>
                <div className="flex items-center gap-1.5 text-[12.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isRunning ? 'bg-[#22c55e]' : 'bg-gray-500'}`} />
                  <span>{isRunning ? 'Connected' : 'Disconnected'}</span>
                </div>
              </div>
            </div>
          )}

          {/* ── AUTHENTIC 328px TRAY PANEL CONTROL (Controls/TrayPanelControl.xaml) ── */}
          {trayOpen && (
            <div
              data-tour="tray-flyout"
              style={{
                background: 'var(--sw-flyout-bg)',
                borderColor: 'var(--sw-stroke-strong)',
              }}
              className={`${themeClass} absolute bottom-[52px] right-3 z-40 w-[328px] overflow-hidden rounded-[8px] border shadow-[0_24px_60px_rgba(0,0,0,0.7)] backdrop-blur-2xl`}
            >
              <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`h-2 w-2 self-center rounded-full ${
                      isRunning ? 'bg-[#22c55e]' : 'bg-gray-500'
                    }`}
                  />
                  <span className="text-[17px] font-semibold">
                    {isRunning ? 'Connected' : 'Disconnected'}
                  </span>
                  <span className="text-[11.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
                    ({proxyMode === 'tun+sys' ? 'TUN + Sys' : proxyMode.toUpperCase()})
                  </span>
                </div>

                <WinToggleSwitch checked={isRunning} onChange={toggleRunning} />
              </div>

              <div
                className="flex items-center justify-between px-4 pb-3 font-mono text-[11.5px]"
                style={{ color: 'var(--sw-text-secondary)' }}
              >
                <span>
                  ↑ {formatSpeed(uploadSpeed)} &nbsp; ↓ {formatSpeed(downloadSpeed)}
                </span>
                <span>Today {formatBytes(sessionDownload + sessionUpload)}</span>
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-[13px]" style={{ color: 'var(--sw-text-secondary)' }}>
                  Mode
                </span>
                <div
                  className="grid grid-cols-3 gap-0.5 rounded-[5px] p-0.5 text-[12px]"
                  style={{ background: 'var(--sw-btn-bg)' }}
                >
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
                      className="rounded-[4px] px-2.5 py-1 font-medium transition"
                      style={{
                        background: routingMode === m ? 'var(--sw-row-selected)' : 'transparent',
                        color: routingMode === m ? 'var(--sw-text-primary)' : 'var(--sw-text-secondary)',
                      }}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px" style={{ background: 'var(--sw-divider)' }} />

              <div className="p-1.5 space-y-0.5">
                <div className="flex items-center justify-between px-2.5 py-1 text-[11.5px]">
                  <span className="font-semibold" style={{ color: 'var(--sw-text-secondary)' }}>
                    Nodes
                  </span>
                  <button
                    type="button"
                    onClick={pingAllServers}
                    className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 hover:bg-[var(--sw-btn-hover)]"
                    style={{ color: 'var(--sw-text-secondary)' }}
                  >
                    <FluentIcon glyph="\uE945" size={11} /> Ping
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setAutoSelectEnabled(true)}
                  className="relative flex w-full items-center justify-between rounded-[4px] px-3 py-1.5 text-[13px] hover:bg-[var(--sw-row-hover)]"
                >
                  {autoSelectEnabled && (
                    <span
                      className="absolute left-1 top-2 bottom-2 w-[3px] rounded-full"
                      style={{ background: 'var(--sw-accent)' }}
                    />
                  )}
                  <div className="flex items-center gap-1.5 pl-1.5">
                    <span>Auto</span>
                    <span className="text-[11px]" style={{ color: 'var(--sw-text-secondary)' }}>
                      Fastest · Failover
                    </span>
                  </div>
                  <span className="max-w-[110px] truncate text-[11px]" style={{ color: 'var(--sw-text-tertiary)' }}>
                    {activeServer.name}
                  </span>
                </button>

                {servers.slice(0, 5).map((srv) => {
                  const selected = !autoSelectEnabled && srv.id === activeServer.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => switchActiveServer(srv.id)}
                      className="relative flex w-full items-center justify-between rounded-[4px] px-3 py-1.5 text-[13px] hover:bg-[var(--sw-row-hover)]"
                    >
                      {selected && (
                        <span
                          className="absolute left-1 top-2 bottom-2 w-[3px] rounded-full"
                          style={{ background: 'var(--sw-accent)' }}
                        />
                      )}
                      <span className="truncate pl-1.5">{srv.name}</span>
                      <span
                        className={`font-mono text-[11px] ${
                          srv.latency && srv.latency > 0 ? 'text-[#22c55e]' : 'opacity-50'
                        }`}
                      >
                        {srv.latency === -1 ? '...' : srv.latency ? `${srv.latency} ms` : 'Untested'}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setMinimizedToTray(false);
                    setMiniMode(false);
                    setActivePage('servers');
                    setTrayOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-[4px] px-4 py-1.5 text-[12.5px] hover:bg-[var(--sw-row-hover)]"
                  style={{ color: 'var(--sw-text-secondary)' }}
                >
                  <span>All Servers...</span>
                  <span className="flex items-center gap-1.5 font-mono text-[11px]">
                    {servers.length} <FluentIcon glyph="\uE76C" size={10} />
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ── WINDOWS 11 TASKBAR ── */}
          <div
            className="absolute bottom-0 left-0 right-0 z-30 flex items-center justify-between border-t border-white/10 bg-[#141417]/94 px-4 backdrop-blur-2xl"
            style={{ height: TASKBAR_H }}
          >
            <div className="w-40 text-[11px] text-slate-400 truncate">
              {isRunning ? `Swell · ${activeServer.name}` : 'Swell · Disconnected'}
            </div>

            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 grid-cols-2 gap-[2px] rounded-md p-2 hover:bg-white/10">
                <span className="rounded-[1px] bg-[#4cc2ff]" />
                <span className="rounded-[1px] bg-[#2aa8f2]" />
                <span className="rounded-[1px] bg-[#2aa8f2]" />
                <span className="rounded-[1px] bg-[#0078d4]" />
              </div>

              <button
                type="button"
                title="Swell Proxy"
                onClick={() => {
                  setMinimizedToTray(false);
                  setWindowFocused(true);
                }}
                className="relative flex h-9 w-10 items-center justify-center rounded-md bg-white/10 hover:bg-white/15"
              >
                <img src={appIconSrc} alt="Swell" className="h-5 w-5 object-contain" />
                <span className="absolute bottom-0.5 h-[3px] w-4 rounded-full bg-[#4cc2ff]" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-slate-200">
              <div className="relative">
                <button
                  type="button"
                  data-tour="tray-btn"
                  title="Left-click: Quick Panel · Right-click: Tray Menu"
                  onClick={() => {
                    setTrayContextOpen(false);
                    setTrayOpen((v) => !v);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setTrayOpen(false);
                    setTrayContextOpen((v) => !v);
                  }}
                  className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] transition ${
                    trayOpen || trayContextOpen ? 'bg-white/15 ring-1 ring-white/25' : 'hover:bg-white/10'
                  }`}
                >
                  <FluentIcon glyph={'\uE70E'} size={10} className="opacity-75" />
                  <img src={appIconSrc} alt="" className="h-4 w-4 object-contain" />
                </button>

                {/* Authentic Right-Click Tray MenuFlyout (MainWindow.xaml.cs lines 832-860) */}
                {trayContextOpen && (
                  <div
                    style={{ background: 'var(--sw-flyout-bg)', borderColor: 'var(--sw-stroke-strong)' }}
                    className={`${themeClass} absolute bottom-10 right-0 z-50 w-48 rounded-[6px] border p-1 text-[12.5px] shadow-2xl`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMinimizedToTray(false);
                        setMiniMode(false);
                        setWindowFocused(true);
                        setTrayContextOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
                    >
                      <FluentIcon glyph={'\uE8A7'} size={13} />
                      <span>Open Swell Proxy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMinimizedToTray(true);
                        setTrayContextOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
                    >
                      <FluentIcon glyph={'\uE72E'} size={13} />
                      <span>Lock &amp; Hide</span>
                    </button>
                    <div className="my-1 h-px" style={{ background: 'var(--sw-divider)' }} />
                    <button
                      type="button"
                      onClick={() => {
                        if (isRunning) toggleRunning();
                        setMinimizedToTray(true);
                        setTrayContextOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 hover:bg-[var(--sw-row-hover)]"
                    >
                      <FluentIcon glyph={'\uE7E8'} size={13} />
                      <span>Quit</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5 px-1.5 text-slate-300/85">
                <FluentIcon glyph="\uE701" size={13} />
                <FluentIcon glyph="\uE767" size={13} />
              </div>

              <div className="pl-1 text-right leading-tight text-[11px] text-slate-200/90">
                <div>{clockText}</div>
                <div className="text-[10px] text-slate-400">12/2/2026</div>
              </div>
            </div>
          </div>

          {overlayCursor}
        </div>
      </div>
    </div>
  );
}
