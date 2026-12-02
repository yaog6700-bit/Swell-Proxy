import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_PROTOCOL_COLORS,
  INITIAL_CONNECTIONS,
  INITIAL_LOGS,
  INITIAL_PLUGINS,
  INITIAL_POLICY_GROUPS,
  INITIAL_SERVERS,
  INITIAL_SUBSCRIPTIONS,
  sampleBandwidthAt,
  type JsPluginItem,
  type LiveConnection,
  type LogEntry,
  type PolicyGroupRule,
  type ProxyMode,
  type ReplicaPage,
  type RoutingMode,
  type ServerNode,
  type SubscriptionItem,
} from './model';

export interface ToastMessage {
  id: number;
  text: string;
}

interface SwellReplicaContextValue {
  isRunning: boolean;
  toggleRunning: () => void;
  coreEngine: 'sing-box' | 'shoes';
  setCoreEngine: (e: 'sing-box' | 'shoes') => void;
  routingMode: RoutingMode;
  setRoutingMode: (m: RoutingMode) => void;
  proxyMode: ProxyMode;
  setProxyMode: (m: ProxyMode) => void;
  appTheme: 'dark' | 'light';
  setAppTheme: (t: 'dark' | 'light') => void;
  toggleAppTheme: () => void;
  backdrop: 'Mica' | 'Acrylic';
  setBackdrop: (b: 'Mica' | 'Acrylic') => void;
  enableClassicDashboard: boolean;
  setEnableClassicDashboard: (v: boolean) => void;
  enablePlugins: boolean;
  setEnablePlugins: (v: boolean) => void;
  bypassChina: boolean;
  setBypassChina: (v: boolean) => void;
  blockAds: boolean;
  setBlockAds: (v: boolean) => void;
  protocolColors: Record<string, string>;
  setProtocolColor: (proto: string, hex: string) => void;

  miniMode: boolean;
  setMiniMode: (v: boolean) => void;
  maximized: boolean;
  setMaximized: (v: boolean | ((prev: boolean) => boolean)) => void;
  navDrawerOpen: boolean;
  setNavDrawerOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  overviewSheetOpen: boolean;
  setOverviewSheetOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  activePage: ReplicaPage;
  setActivePage: (p: ReplicaPage) => void;
  trayOpen: boolean;
  setTrayOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  autoSelectEnabled: boolean;
  setAutoSelectEnabled: (v: boolean) => void;

  // Guided Tour
  tourPausedByUser: boolean;
  takeOverByUser: () => void;
  resumeTour: () => void;

  // Live Telemetry
  uptimeSec: number;
  uploadSpeed: number;
  downloadSpeed: number;
  uploadSeries: number[];
  downloadSeries: number[];
  sessionUpload: number;
  sessionDownload: number;
  totalCumulativeBytes: number;

  // Servers & Subscriptions
  servers: ServerNode[];
  subscriptions: SubscriptionItem[];
  activeServerId: string;
  activeServer: ServerNode;
  selectedServerId: string;
  selectedServer: ServerNode;
  setSelectedServerId: (id: string) => void;
  switchActiveServer: (id: string) => void;
  toggleFavoriteServer: (id: string) => void;
  saveServerNode: (node: Omit<ServerNode, 'id' | 'baseLatency' | 'latency' | 'exitIp' | 'maskedIp' | 'isp' | 'asn' | 'location' | 'ai'> & { id?: string }) => void;
  deleteServerNode: (id: string) => void;
  importShareLinks: (rawText: string) => number;
  addSubscription: (name: string, url: string) => void;
  syncSubscription: (id: string) => void;
  syncAllSubscriptions: () => void;
  deleteSubscription: (id: string) => void;
  pingAllServers: () => void;
  pingSingleServer: (id: string) => void;
  recheckServerAiAndIp: (id: string) => void;
  isCheckingAiIp: boolean;
  ipUnmasked: boolean;
  setIpUnmasked: (v: boolean | ((prev: boolean) => boolean)) => void;
  qrModalOpen: boolean;
  setQrModalOpen: (v: boolean) => void;

  // Routing Policy Groups & Simulator
  policyGroups: PolicyGroupRule[];
  setPolicyOutbound: (ruleId: string, outbound: string) => void;
  addCustomPolicyRule: (domain: string, outbound: string) => void;
  deletePolicyRule: (ruleId: string) => void;
  resetPolicyGroups: () => void;
  simInput: string;
  setSimInput: (v: string) => void;

  // Connections
  connections: LiveConnection[];
  capturePaused: boolean;
  setCapturePaused: (v: boolean | ((prev: boolean) => boolean)) => void;
  appFilter: string | null;
  setAppFilter: (app: string | null) => void;
  connSearch: string;
  setConnSearch: (q: string) => void;
  closeConnection: (id: string) => void;
  clearConnections: () => void;
  quickRouteProcess: (processName: string, outbound: string) => void;

  // Logs & Plugins
  logs: LogEntry[];
  appendLog: (level: LogEntry['level'], message: string) => void;
  clearLogs: () => void;
  plugins: JsPluginItem[];
  togglePlugin: (id: string) => void;
  runPluginManual: (id: string) => void;
  addSamplePlugin: () => void;

  // Toast
  toast: ToastMessage | null;
  pushToast: (text: string) => void;
}

const SwellContext = createContext<SwellReplicaContextValue | null>(null);

const HISTORY_POINTS = 60;

function buildInitialHistory() {
  const up: number[] = [];
  const down: number[] = [];
  for (let i = 1; i <= HISTORY_POINTS; i++) {
    const s = sampleBandwidthAt(i, true);
    up.push(s.up);
    down.push(s.down);
  }
  return { up, down };
}

function nowTimeStr() {
  return new Date().toTimeString().slice(0, 8);
}

export function SwellReplicaProvider({ children }: { children: ReactNode }) {
  const [isRunning, setIsRunning] = useState(true);
  const [coreEngine, setCoreEngineState] = useState<'sing-box' | 'shoes'>('sing-box');
  const [routingMode, setRoutingModeState] = useState<RoutingMode>('rule');
  const [proxyMode, setProxyModeState] = useState<ProxyMode>('tun+sys');
  const [appTheme, setAppTheme] = useState<'dark' | 'light'>('dark');
  const [backdrop, setBackdrop] = useState<'Mica' | 'Acrylic'>('Mica');
  const [enableClassicDashboard, setEnableClassicDashboard] = useState(false);
  const [enablePlugins, setEnablePlugins] = useState(true);
  const [bypassChina, setBypassChina] = useState(true);
  const [blockAds, setBlockAds] = useState(true);
  const [protocolColors, setProtocolColors] = useState<Record<string, string>>(DEFAULT_PROTOCOL_COLORS);

  const [miniMode, setMiniMode] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [overviewSheetOpen, setOverviewSheetOpen] = useState(false);
  const [activePage, setActivePage] = useState<ReplicaPage>('servers');
  const [trayOpen, setTrayOpen] = useState(false);
  const [autoSelectEnabled, setAutoSelectEnabled] = useState(true);
  const [tourPausedByUser, setTourPausedByUser] = useState(false);

  const initialHist = useMemo(() => buildInitialHistory(), []);
  const tickRef = useRef(HISTORY_POINTS + 1);
  const [uptimeSec, setUptimeSec] = useState(88);
  const [uploadSeries, setUploadSeries] = useState<number[]>(initialHist.up);
  const [downloadSeries, setDownloadSeries] = useState<number[]>(initialHist.down);
  const [sessionUpload, setSessionUpload] = useState(14_200_000);
  const [sessionDownload, setSessionDownload] = useState(168_500_000);
  const [totalCumulativeBytes, setTotalCumulativeBytes] = useState(43_486_543_872);

  const [servers, setServers] = useState<ServerNode[]>(INITIAL_SERVERS);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(INITIAL_SUBSCRIPTIONS);
  const [activeServerId, setActiveServerId] = useState<string>(INITIAL_SERVERS[0].id);
  const [selectedServerId, setSelectedServerId] = useState<string>(INITIAL_SERVERS[0].id);
  const [isCheckingAiIp, setIsCheckingAiIp] = useState(false);
  const [ipUnmasked, setIpUnmasked] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const [policyGroups, setPolicyGroups] = useState<PolicyGroupRule[]>(INITIAL_POLICY_GROUPS);
  const [simInput, setSimInput] = useState('claude.ai');

  const [connections, setConnections] = useState<LiveConnection[]>(INITIAL_CONNECTIONS);
  const [capturePaused, setCapturePaused] = useState(false);
  const [appFilter, setAppFilter] = useState<string | null>(null);
  const [connSearch, setConnSearch] = useState('');

  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const logIdRef = useRef(INITIAL_LOGS.length + 1);
  const [plugins, setPlugins] = useState<JsPluginItem[]>(INITIAL_PLUGINS);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const pushToast = useCallback((text: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    const id = Date.now();
    setToast({ id, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((cur) => (cur?.id === id ? null : cur));
    }, 2800);
  }, []);

  const appendLog = useCallback((level: LogEntry['level'], message: string) => {
    const id = logIdRef.current++;
    setLogs((prev) => [...prev.slice(-80), { id, time: nowTimeStr(), level, message }]);
  }, []);

  // Instant Argus-style takeover: dismiss any tour-opened blocking overlays if tour was mid-flight!
  const takeOverByUser = useCallback(() => {
    setTourPausedByUser((alreadyPaused) => {
      if (!alreadyPaused) {
        // Ensure nothing opened by the tour blocks the user's first click!
        setOverviewSheetOpen(false);
        setNavDrawerOpen(false);
        setTrayOpen(false);
      }
      return true;
    });
  }, []);

  const resumeTour = useCallback(() => {
    setOverviewSheetOpen(false);
    setNavDrawerOpen(false);
    setTrayOpen(false);
    setTourPausedByUser(false);
  }, []);

  const activeServer = useMemo(
    () => servers.find((s) => s.id === activeServerId) ?? servers[0],
    [servers, activeServerId]
  );

  const selectedServer = useMemo(
    () => servers.find((s) => s.id === selectedServerId) ?? activeServer,
    [servers, selectedServerId, activeServer]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      const tick = tickRef.current++;
      const sample = sampleBandwidthAt(tick, isRunning);
      setUploadSeries((prev) => [...prev.slice(1), sample.up]);
      setDownloadSeries((prev) => [...prev.slice(1), sample.down]);

      if (isRunning) {
        setUptimeSec((s) => s + 1);
        setSessionUpload((v) => v + sample.up);
        setSessionDownload((v) => v + sample.down);
        setTotalCumulativeBytes((v) => v + sample.up + sample.down);

        if (!capturePaused) {
          setConnections((prev) =>
            prev.map((c, i) => {
              const share = i === 1 ? 0.36 : i === 0 ? 0.22 : 0.07;
              const rate = Math.round(sample.down * share);
              return {
                ...c,
                rateBps: rate,
                durationSec: c.durationSec + 1,
                sizeBytes: c.sizeBytes + rate,
              };
            })
          );
        }
      } else {
        setConnections((prev) => prev.map((c) => ({ ...c, rateBps: 0 })));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, capturePaused]);

  const toggleRunning = useCallback(() => {
    setIsRunning((prev) => {
      const next = !prev;
      if (next) {
        setUptimeSec(1);
        appendLog('INFO', `[${coreEngine}] core started · active outbound: ${activeServer.name}`);
      } else {
        setOverviewSheetOpen(false);
        appendLog('INFO', `[${coreEngine}] core stopped · WinTun & system proxy cleanly restored`);
      }
      pushToast(next ? `Connected to ${activeServer.name}` : 'Disconnected');
      return next;
    });
  }, [activeServer.name, coreEngine, appendLog, pushToast]);

  const setCoreEngine = useCallback(
    (eng: 'sing-box' | 'shoes') => {
      setCoreEngineState(eng);
      appendLog('INFO', `[engine] hot-switched core driver to ${eng === 'shoes' ? 'Shoes (Rust)' : 'sing-box 1.11'}`);
      pushToast(`Active Core: ${eng === 'shoes' ? 'Shoes (Rust)' : 'sing-box'}`);
    },
    [appendLog, pushToast]
  );

  const setRoutingMode = useCallback(
    (m: RoutingMode) => {
      setRoutingModeState(m);
      const label = m === 'rule' ? 'Rule' : m === 'global' ? 'Global' : 'Direct';
      appendLog('INFO', `[router] routing mode changed to ${label}`);
      pushToast(`Routing Mode: ${label}`);
    },
    [appendLog, pushToast]
  );

  const setProxyMode = useCallback(
    (m: ProxyMode) => {
      setProxyModeState(m);
      const map: Record<ProxyMode, string> = {
        system: 'System Proxy',
        tun: 'TUN Mode',
        manual: 'Manual Port Only',
        'tun+sys': 'TUN + System Proxy',
      };
      appendLog('INFO', `[inbound] proxy mode switched to ${map[m]}`);
      pushToast(`Proxy Mode: ${map[m]}`);
    },
    [appendLog, pushToast]
  );

  const toggleAppTheme = useCallback(() => {
    setAppTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setProtocolColor = useCallback((proto: string, hex: string) => {
    setProtocolColors((prev) => ({ ...prev, [proto]: hex }));
  }, []);

  const switchActiveServer = useCallback(
    (id: string) => {
      const target = servers.find((s) => s.id === id);
      if (!target) return;
      setActiveServerId(id);
      setSelectedServerId(id);
      setAutoSelectEnabled(false);
      if (!isRunning) setIsRunning(true);
      setConnections((prev) => prev.map((c) => (!c.isDirect ? { ...c, outbound: target.name } : c)));
      appendLog('INFO', `[selector] switched outbound => ${target.name} in 2.1 ms (0 streams dropped)`);
      pushToast(`Connected to ${target.name} (<5ms)`);
    },
    [servers, isRunning, appendLog, pushToast]
  );

  const toggleFavoriteServer = useCallback((id: string) => {
    setServers((prev) => prev.map((s) => (s.id === id ? { ...s, favorite: !s.favorite } : s)));
  }, []);

  const saveServerNode = useCallback(
    (
      draft: Omit<
        ServerNode,
        'id' | 'baseLatency' | 'latency' | 'exitIp' | 'maskedIp' | 'isp' | 'asn' | 'location' | 'ai'
      > & { id?: string }
    ) => {
      if (draft.id) {
        setServers((prev) => prev.map((s) => (s.id === draft.id ? { ...s, ...draft } : s)));
        pushToast(`Updated server "${draft.name}"`);
      } else {
        const newId = `srv-${Date.now()}`;
        const created: ServerNode = {
          ...draft,
          id: newId,
          latency: 28,
          baseLatency: 28,
          exitIp: '138.199.36.44',
          maskedIp: '138.199.*.*',
          isp: 'Cloudflare / Custom Edge',
          asn: '13335',
          location: 'Custom Endpoint',
          ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
        };
        setServers((prev) => [created, ...prev]);
        setSelectedServerId(newId);
        appendLog('INFO', `[nodes] added server "${draft.name}" (${draft.protocol} ${draft.host}:${draft.port})`);
        pushToast(`Saved server "${draft.name}"`);
      }
    },
    [appendLog, pushToast]
  );

  const deleteServerNode = useCallback(
    (id: string) => {
      setServers((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.filter((s) => s.id !== id);
        if (activeServerId === id) setActiveServerId(next[0].id);
        if (selectedServerId === id) setSelectedServerId(next[0].id);
        return next;
      });
      pushToast('Server deleted');
    },
    [activeServerId, selectedServerId, pushToast]
  );

  const importShareLinks = useCallback(
    (rawText: string) => {
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) return 0;

      const added: ServerNode[] = lines.map((line, idx) => {
        const lower = line.toLowerCase();
        const proto = lower.startsWith('hy2://') || lower.startsWith('hysteria2://')
          ? 'Hysteria 2'
          : lower.startsWith('ss://')
            ? 'Shadowsocks'
            : lower.startsWith('tuic://')
              ? 'TUIC'
              : lower.startsWith('trojan://')
                ? 'Trojan'
                : 'VLESS';
        const hashIdx = line.indexOf('#');
        const tag =
          hashIdx >= 0 ? decodeURIComponent(line.slice(hashIdx + 1)) : `Imported ${proto} #${idx + 1}`;
        return {
          id: `imp-${Date.now()}-${idx}`,
          name: `🌐 ${tag}`,
          subId: 'manual',
          protocol: proto,
          host: `imported-${idx + 1}.swell-node.net`,
          port: 443,
          transport: proto === 'Hysteria 2' ? 'QUIC' : 'TCP · Reality',
          security: 'tls',
          latency: 39 + idx * 11,
          baseLatency: 39 + idx * 11,
          favorite: false,
          exitIp: '104.28.192.18',
          maskedIp: '104.28.*.*',
          isp: 'Imported Edge Network',
          asn: '13335',
          location: 'Tokyo / Los Angeles',
          ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
        };
      });

      setServers((prev) => [...added, ...prev]);
      setSelectedServerId(added[0].id);
      appendLog('INFO', `[import] parsed and added ${added.length} server(s) from share links`);
      pushToast(`Imported ${added.length} server(s)`);
      return added.length;
    },
    [appendLog, pushToast]
  );

  const addSubscription = useCallback(
    (name: string, url: string) => {
      const id = `sub-${Date.now()}`;
      const sub: SubscriptionItem = {
        id,
        name: name.trim() || 'New Subscription',
        url: url.trim(),
        lastUpdated: 'Just now',
        nodeCount: 2,
      };
      setSubscriptions((prev) => [sub, ...prev]);
      const sampleNode: ServerNode = {
        id: `subnode-${Date.now()}`,
        name: `🚀 ${sub.name} · Edge 01`,
        subId: id,
        protocol: 'VLESS',
        host: 'sub01.swell-edge.net',
        port: 443,
        transport: 'TCP · Vision · Reality',
        security: 'reality',
        latency: 29,
        baseLatency: 29,
        favorite: false,
        exitIp: '172.104.92.11',
        maskedIp: '172.104.*.*',
        isp: 'Akamai Connected Cloud',
        asn: '63949',
        location: 'Osaka, Japan',
        ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
      };
      setServers((prev) => [sampleNode, ...prev]);
      setSelectedServerId(sampleNode.id);
      appendLog('INFO', `[subscription] synced "${sub.name}" · imported nodes & applied OnSubscribe plugins`);
      pushToast(`Imported & synced "${sub.name}"`);
    },
    [appendLog, pushToast]
  );

  const syncSubscription = useCallback(
    (id: string) => {
      setSubscriptions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, lastUpdated: 'Just now' } : s))
      );
      pushToast('Subscription synced');
    },
    [pushToast]
  );

  const syncAllSubscriptions = useCallback(() => {
    setSubscriptions((prev) => prev.map((s) => ({ ...s, lastUpdated: 'Just now' })));
    appendLog('INFO', `[subscription] refreshed ${subscriptions.length} subscriptions (${servers.length} nodes)`);
    pushToast(`Synced all ${subscriptions.length} subscriptions`);
  }, [subscriptions.length, servers.length, appendLog, pushToast]);

  const deleteSubscription = useCallback(
    (id: string) => {
      setSubscriptions((prev) => prev.filter((s) => s.id !== id));
      pushToast('Subscription removed');
    },
    [pushToast]
  );

  const pingSingleServer = useCallback((id: string) => {
    setServers((prev) => prev.map((s) => (s.id === id ? { ...s, latency: -1 } : s)));
    window.setTimeout(() => {
      setServers((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          const jitter = Math.round((Math.random() - 0.5) * 6);
          return { ...s, latency: Math.max(9, s.baseLatency + jitter) };
        })
      );
    }, 260);
  }, []);

  const pingAllServers = useCallback(() => {
    setServers((prev) => prev.map((s) => ({ ...s, latency: -1 })));
    servers.forEach((srv, idx) => {
      window.setTimeout(() => {
        setServers((prev) =>
          prev.map((s) => {
            if (s.id !== srv.id) return s;
            const jitter = Math.round(Math.sin(Date.now() * 0.004 + idx) * 4);
            return { ...s, latency: Math.max(9, s.baseLatency + jitter) };
          })
        );
      }, 130 + idx * 80);
    });
    window.setTimeout(() => {
      appendLog('DEBUG', `[urltest] HTTP 204 latency check completed for ${servers.length} servers`);
      pushToast('HTTP 204 latency test completed');
    }, 700);
  }, [servers, appendLog, pushToast]);

  const recheckServerAiAndIp = useCallback(
    (id: string) => {
      setIsCheckingAiIp(true);
      setServers((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, ai: { openai: 'checking', claude: 'checking', gemini: 'checking' } } : s
        )
      );
      window.setTimeout(() => {
        const orig = INITIAL_SERVERS.find((x) => x.id === id);
        setServers((prev) =>
          prev.map((s) =>
            s.id === id
              ? { ...s, ai: orig?.ai ?? { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' } }
              : s
          )
        );
        setIsCheckingAiIp(false);
        pushToast('AI availability & Exit IP verified');
      }, 500);
    },
    [pushToast]
  );

  const setPolicyOutbound = useCallback(
    (ruleId: string, outbound: string) => {
      setPolicyGroups((prev) => prev.map((r) => (r.id === ruleId ? { ...r, outbound } : r)));
      pushToast('Policy outbound updated');
    },
    [pushToast]
  );

  const addCustomPolicyRule = useCallback(
    (domain: string, outbound: string) => {
      const clean = domain.trim().toLowerCase();
      if (!clean) return;
      const item: PolicyGroupRule = {
        id: `custom-${Date.now()}`,
        name: `Custom · ${clean}`,
        subtitle: `domain_suffix:${clean} · Priority #1`,
        ruleSet: `custom:${clean}`,
        fallbackGlyph: '\uE8B1',
        keywords: [clean],
        outbound,
        isCustom: true,
      };
      setPolicyGroups((prev) => [item, ...prev]);
      setSimInput(clean);
      appendLog('INFO', `[router] added priority custom rule "${clean}" => ${outbound}`);
      pushToast(`Added custom rule: ${clean}`);
    },
    [appendLog, pushToast]
  );

  const deletePolicyRule = useCallback(
    (ruleId: string) => {
      setPolicyGroups((prev) => prev.filter((r) => r.id !== ruleId));
      pushToast('Custom rule deleted');
    },
    [pushToast]
  );

  const resetPolicyGroups = useCallback(() => {
    setPolicyGroups(INITIAL_POLICY_GROUPS);
    pushToast('Restored default rules');
  }, [pushToast]);

  const closeConnection = useCallback((id: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearConnections = useCallback(() => {
    setConnections([]);
    pushToast('Cleared active connections');
    window.setTimeout(() => setConnections(INITIAL_CONNECTIONS), 1800);
  }, [pushToast]);

  const quickRouteProcess = useCallback(
    (processName: string, outbound: string) => {
      const isDirect = outbound === 'direct';
      const targetName = isDirect ? 'direct' : activeServer.name;
      setConnections((prev) =>
        prev.map((c) =>
          c.process === processName
            ? { ...c, isDirect, outbound: targetName, rule: `process_name:${processName}` }
            : c
        )
      );
      appendLog('INFO', `[router] applied quick process rule: ${processName} => ${targetName}`);
      pushToast(`Routed ${processName} → ${isDirect ? 'Direct' : activeServer.name}`);
    },
    [activeServer.name, appendLog, pushToast]
  );

  const clearLogs = useCallback(() => {
    setLogs([]);
    pushToast('Log buffer cleared');
  }, [pushToast]);

  const togglePlugin = useCallback((id: string) => {
    setPlugins((prev) => prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)));
  }, []);

  const runPluginManual = useCallback(
    (id: string) => {
      const target = plugins.find((p) => p.id === id);
      if (!target) return;
      const msg = `Executed OnManual (${new Date().toLocaleTimeString()}) · OK in 14 ms`;
      setPlugins((prev) => prev.map((p) => (p.id === id ? { ...p, lastRunResult: msg } : p)));
      appendLog('INFO', `[plugin:${target.filename}] OnManual completed cleanly`);
      pushToast(`Ran ${target.filename}`);
    },
    [plugins, appendLog, pushToast]
  );

  const addSamplePlugin = useCallback(() => {
    const id = `pl-${Date.now()}`;
    setPlugins((prev) => [
      ...prev,
      {
        id,
        filename: 'speedtest-cron.js',
        name: 'Scheduled Latency Sorter',
        version: '1.0.0',
        description: 'Periodically benchmarks active group and promotes lowest-jitter node.',
        triggers: ['OnStartup', 'OnManual'],
        enabled: true,
        lastRunResult: 'Imported from local .js file',
      },
    ]);
    pushToast('Added plugin speedtest-cron.js');
  }, [pushToast]);

  const uploadSpeed = uploadSeries[uploadSeries.length - 1] ?? 0;
  const downloadSpeed = downloadSeries[downloadSeries.length - 1] ?? 0;

  return (
    <SwellContext.Provider
      value={{
        isRunning,
        toggleRunning,
        coreEngine,
        setCoreEngine,
        routingMode,
        setRoutingMode,
        proxyMode,
        setProxyMode,
        appTheme,
        setAppTheme,
        toggleAppTheme,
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
        miniMode,
        setMiniMode,
        maximized,
        setMaximized,
        navDrawerOpen,
        setNavDrawerOpen,
        overviewSheetOpen,
        setOverviewSheetOpen,
        activePage,
        setActivePage,
        trayOpen,
        setTrayOpen,
        autoSelectEnabled,
        setAutoSelectEnabled,
        tourPausedByUser,
        takeOverByUser,
        resumeTour,
        uptimeSec,
        uploadSpeed,
        downloadSpeed,
        uploadSeries,
        downloadSeries,
        sessionUpload,
        sessionDownload,
        totalCumulativeBytes,
        servers,
        subscriptions,
        activeServerId,
        activeServer,
        selectedServerId,
        selectedServer,
        setSelectedServerId,
        switchActiveServer,
        toggleFavoriteServer,
        saveServerNode,
        deleteServerNode,
        importShareLinks,
        addSubscription,
        syncSubscription,
        syncAllSubscriptions,
        deleteSubscription,
        pingAllServers,
        pingSingleServer,
        recheckServerAiAndIp,
        isCheckingAiIp,
        ipUnmasked,
        setIpUnmasked,
        qrModalOpen,
        setQrModalOpen,
        policyGroups,
        setPolicyOutbound,
        addCustomPolicyRule,
        deletePolicyRule,
        resetPolicyGroups,
        simInput,
        setSimInput,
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
        logs,
        appendLog,
        clearLogs,
        plugins,
        togglePlugin,
        runPluginManual,
        addSamplePlugin,
        toast,
        pushToast,
      }}
    >
      {children}
    </SwellContext.Provider>
  );
}

export function useSwell() {
  const ctx = useContext(SwellContext);
  if (!ctx) throw new Error('useSwell must be used inside SwellReplicaProvider');
  return ctx;
}
