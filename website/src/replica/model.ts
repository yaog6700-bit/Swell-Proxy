export type RoutingMode = 'rule' | 'global' | 'direct';
export type ProxyMode = 'system' | 'tun' | 'manual' | 'tun+sys';
export type ReplicaPage =
  | 'dashboard'
  | 'servers'
  | 'routing'
  | 'traffic'
  | 'connections'
  | 'logs'
  | 'plugins'
  | 'settings';
export type AiState = 'unlocked' | 'restricted' | 'checking';

export type ServerProtocol =
  | 'VLESS'
  | 'VMess'
  | 'Shadowsocks'
  | 'Trojan'
  | 'Hysteria 2'
  | 'TUIC'
  | 'AnyTLS'
  | 'WireGuard'
  | 'Snell'
  | 'Custom JSON';

export interface ServerNode {
  id: string;
  name: string;
  subId: string; // 'manual' | subscription id
  protocol: ServerProtocol;
  host: string;
  port: number;
  transport: string;
  security: 'none' | 'tls' | 'reality';
  sni?: string;
  latency: number | null; // null = Untested, -1 = Testing...
  baseLatency: number;
  favorite: boolean;
  exitIp: string;
  maskedIp: string;
  isp: string;
  asn: string;
  location: string;
  customJson?: string;
  ai: {
    openai: AiState;
    claude: AiState;
    gemini: AiState;
  };
}

export interface SubscriptionItem {
  id: string;
  name: string;
  url: string;
  lastUpdated: string;
  nodeCount: number;
}

export interface PolicyGroupRule {
  id: string;
  name: string;
  subtitle: string;
  ruleSet: string;
  icon?: string;
  fallbackGlyph?: string;
  keywords: string[];
  outbound: string; // 'proxy' | 'direct' | 'block' | serverId
  isCustom?: boolean;
}

export interface LiveConnection {
  id: string;
  type: 'HTTPS' | 'QUIC' | 'TCP';
  process: string;
  host: string;
  port: number;
  outbound: string;
  isDirect: boolean;
  rule: string;
  rateBps: number;
  sizeBytes: number;
  durationSec: number;
}

export interface LogEntry {
  id: number;
  time: string;
  level: 'INFO' | 'WARN' | 'DEBUG';
  message: string;
}

export interface JsPluginItem {
  id: string;
  filename: string;
  name: string;
  version: string;
  description: string;
  triggers: string[];
  enabled: boolean;
  lastRunResult?: string;
}

export interface RouteSimulationResult {
  input: string;
  badgeType: 'proxy' | 'direct' | 'block';
  outboundBadge: string;
  matchedRule: string;
  dnsResolution: string;
  ruleId?: string;
}

export const DEFAULT_PROTOCOL_COLORS: Record<string, string> = {
  Shadowsocks: '#60a5fa',
  VLESS: '#34d399',
  'Hysteria 2': '#a78bfa',
  TUIC: '#fbbf24',
  AnyTLS: '#38bdf8',
  VMess: '#f472b6',
  Trojan: '#fb7185',
  WireGuard: '#2dd4bf',
  Snell: '#818cf8',
  'Custom JSON': '#f59e0b',
};

export const INITIAL_SUBSCRIPTIONS: SubscriptionItem[] = [
  {
    id: 'sub-cloud',
    name: 'Swell Global Premium',
    url: 'https://sub.swell-edge.net/api/v1/client/subscribe?token=9f8a7b6c',
    lastUpdated: 'Today 23:15',
    nodeCount: 5,
  },
  {
    id: 'sub-backup',
    name: 'Asia Low-Latency BGP',
    url: 'https://bgp-feed.example.org/clash/meta.yaml',
    lastUpdated: 'Yesterday 18:40',
    nodeCount: 2,
  },
];

export const INITIAL_SERVERS: ServerNode[] = [
  {
    id: 'us-att',
    name: '🚁 US-ATT Residential',
    subId: 'sub-cloud',
    protocol: 'Shadowsocks',
    host: 'us-lax-att01.swell-edge.net',
    port: 5432,
    transport: 'TCP',
    security: 'none',
    latency: 23,
    baseLatency: 23,
    favorite: true,
    exitIp: '99.88.142.19',
    maskedIp: '99.88.*.*',
    isp: 'AT&T Enterprises, LLC',
    asn: '7018',
    location: 'Irvine, California, United States',
    ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
  },
  {
    id: 'tyo-vless',
    name: '🛸 Tokyo BGP Vision #01',
    subId: 'sub-cloud',
    protocol: 'VLESS',
    host: 'tyo-bgp01.swell-edge.net',
    port: 443,
    transport: 'TCP · Vision · Reality',
    security: 'reality',
    sni: 'dl.google.com',
    latency: 16,
    baseLatency: 16,
    favorite: true,
    exitIp: '45.88.194.62',
    maskedIp: '45.88.*.*',
    isp: 'xTom Japan Co., Ltd.',
    asn: '3258',
    location: 'Tokyo, Japan',
    ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
  },
  {
    id: 'sg-hy2',
    name: '🎈 Singapore Direct QUIC',
    subId: 'sub-cloud',
    protocol: 'Hysteria 2',
    host: 'sin-quic02.swell-edge.net',
    port: 8443,
    transport: 'QUIC · Brutal',
    security: 'tls',
    sni: 'cdn.cloudflare.com',
    latency: 32,
    baseLatency: 32,
    favorite: false,
    exitIp: '103.214.20.118',
    maskedIp: '103.214.*.*',
    isp: 'Equinix Asia Pacific Pte. Ltd.',
    asn: '139341',
    location: 'Singapore',
    ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
  },
  {
    id: 'hk-iepl',
    name: '⚡ Hong Kong IEPL #03',
    subId: 'sub-backup',
    protocol: 'Shadowsocks',
    host: 'hkg-iepl03.swell-edge.net',
    port: 8388,
    transport: 'TCP · ShadowTLS v3',
    security: 'tls',
    latency: null,
    baseLatency: 12,
    favorite: false,
    exitIp: '154.17.28.91',
    maskedIp: '154.17.*.*',
    isp: 'Zenlayer Inc.',
    asn: '21859',
    location: 'Hong Kong SAR',
    ai: { openai: 'restricted', claude: 'unlocked', gemini: 'restricted' },
  },
  {
    id: 'sjc-anytls',
    name: '🌊 San Jose Core IX',
    subId: 'sub-cloud',
    protocol: 'AnyTLS',
    host: 'sjc-ix01.swell-edge.net',
    port: 443,
    transport: 'TLS 1.3 Padding',
    security: 'tls',
    latency: 112,
    baseLatency: 112,
    favorite: false,
    exitIp: '142.171.44.19',
    maskedIp: '142.171.*.*',
    isp: 'Misaka Network, Inc.',
    asn: '50673',
    location: 'San Jose, California, United States',
    ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
  },
  {
    id: 'fra-tuic',
    name: '🛰️ Frankfurt DE-CIX',
    subId: 'sub-backup',
    protocol: 'TUIC',
    host: 'fra-ix01.swell-edge.net',
    port: 2083,
    transport: 'UDP QUIC 0-RTT',
    security: 'tls',
    latency: null,
    baseLatency: 158,
    favorite: false,
    exitIp: '185.212.60.41',
    maskedIp: '185.212.*.*',
    isp: 'Datacamp Limited',
    asn: '60068',
    location: 'Frankfurt, Germany',
    ai: { openai: 'unlocked', claude: 'unlocked', gemini: 'unlocked' },
  },
];

export const INITIAL_POLICY_GROUPS: PolicyGroupRule[] = [
  {
    id: 'pg-google',
    name: 'Google Services',
    subtitle: 'Assign dedicated node for Google Search, Play Store & Gemini',
    ruleSet: 'geosite:google',
    icon: './assets/routing/Google.png',
    keywords: ['google.com', 'googleapis.com', 'gstatic.com', 'gemini.google.com', 'b1.nel.goog'],
    outbound: 'proxy',
  },
  {
    id: 'pg-telegram',
    name: 'Telegram',
    subtitle: 'Assign dedicated outbound for Telegram IP CIDRs & domains',
    ruleSet: 'geosite:telegram + geoip:telegram',
    icon: './assets/routing/Telegram.png',
    keywords: ['telegram.org', 't.me', '149.154.', '91.108.'],
    outbound: 'proxy',
  },
  {
    id: 'pg-netflix',
    name: 'Netflix',
    subtitle: 'Assign dedicated low-jitter outbound for Netflix media streams',
    ruleSet: 'geosite:netflix',
    icon: './assets/routing/Netflix.png',
    keywords: ['netflix.com', 'nflxvideo.net', 'fast.com'],
    outbound: 'us-att',
  },
  {
    id: 'pg-youtube',
    name: 'YouTube',
    subtitle: 'Assign high-throughput node for YouTube 4K video streams',
    ruleSet: 'geosite:youtube',
    icon: './assets/routing/YouTube.png',
    keywords: ['youtube.com', 'youtu.be', 'googlevideo.com', 'ytimg.com'],
    outbound: 'tyo-vless',
  },
  {
    id: 'pg-tiktok',
    name: 'TikTok',
    subtitle: 'Assign dedicated outbound route for TikTok CDN & APIs',
    ruleSet: 'geosite:tiktok',
    icon: './assets/routing/TikTok.png',
    keywords: ['tiktok.com', 'tiktokv.com', 'byteoversea.com'],
    outbound: 'us-att',
  },
  {
    id: 'pg-openai',
    name: 'ChatGPT / OpenAI',
    subtitle: 'Assign native clean-IP node for ChatGPT & OpenAI API',
    ruleSet: 'geosite:openai',
    icon: './assets/routing/ChatGPT.png',
    keywords: ['openai.com', 'chatgpt.com', 'oaistatic.com'],
    outbound: 'us-att',
  },
  {
    id: 'pg-claude',
    name: 'Claude / Anthropic',
    subtitle: 'Assign dedicated clean-IP node for Claude AI & Desktop',
    ruleSet: 'geosite:anthropic',
    icon: './assets/routing/Claude.png',
    keywords: ['claude.ai', 'anthropic.com', 'claude.exe'],
    outbound: 'us-att',
  },
];

export const INITIAL_PLUGINS: JsPluginItem[] = [
  {
    id: 'pl-claude',
    filename: 'claude-routing-check.js',
    name: 'Claude Clean-IP Guard',
    version: '1.2.0',
    description: 'Verifies Anthropic endpoint reachability & ASN purity before routing Claude traffic.',
    triggers: ['OnCoreStarted', 'OnManual'],
    enabled: true,
    lastRunResult: 'Verified US-ATT Residential (AS7018) · Clean residential exit',
  },
  {
    id: 'pl-rename',
    filename: 'node-region-rename.js',
    name: 'Smart Region Flag Formatter',
    version: '1.0.4',
    description: 'Automatically normalizes subscription node names and prepends regional emoji badges.',
    triggers: ['OnSubscribe', 'OnManual'],
    enabled: true,
  },
  {
    id: 'pl-iprisk',
    filename: 'ip-risk.js',
    name: 'Exit IP Risk & Fraud Inspector',
    version: '1.1.2',
    description: 'Queries ASN type (ISP vs Hosting) and attaches risk telemetry on manual run.',
    triggers: ['OnManual'],
    enabled: true,
  },
  {
    id: 'pl-alert',
    filename: 'disconnect-alert.js',
    name: 'Tunnel Drop Watchdog',
    version: '1.0.1',
    description: 'Monitors core health and logs automatic selector failover events.',
    triggers: ['OnCoreStopped', 'OnStartup'],
    enabled: false,
  },
];

export const INITIAL_LOGS: LogEntry[] = [
  { id: 1, time: '23:41:02', level: 'INFO', message: '[sing-box] inbound/tun[tun-in]: started WinTun interface (172.19.0.1/30, MTU 9000)' },
  { id: 2, time: '23:41:02', level: 'INFO', message: '[sing-box] inbound/mixed[mixed-in]: TCP/UDP listener ready at 127.0.0.1:7890' },
  { id: 3, time: '23:41:03', level: 'INFO', message: '[rule-set] loaded geosite-private.srs, geoip-private.srs, geosite-category-ads-all.srs' },
  { id: 4, time: '23:41:04', level: 'DEBUG', message: '[urltest] selector pre-warmed 6 outbounds · fastest: Tokyo BGP Vision #01 (16 ms)' },
  { id: 5, time: '23:41:09', level: 'INFO', message: '[router] match[geosite:anthropic] Claude.exe -> api.anthropic.com:443 => US-ATT Residential' },
  { id: 6, time: '23:41:14', level: 'INFO', message: '[router] match[geosite:youtube] chrome.exe -> rr3---sn-ogueln67.googlevideo.com:443 => Tokyo BGP Vision #01' },
  { id: 7, time: '23:41:18', level: 'WARN', message: '[dns] blocked tracker query ads.doubleclick.net via geosite:category-ads-all (rcode://refused)' },
  { id: 8, time: '23:41:25', level: 'INFO', message: '[router] match[geosite:microsoft-Direct] svchost.exe -> ctldl.windowsupdate.com:443 => direct' },
];

export const SAMPLE_SINGBOX_JSON = `{
  "log": { "level": "info", "timestamp": true },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7890
    }
  ],
  "outbounds": [
    {
      "type": "vless",
      "tag": "custom-vless-reality",
      "server": "edge.swell-net.io",
      "server_port": 443,
      "uuid": "8a3c49f0-12b4-4d8a-9f1c-001122334455",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "www.microsoft.com",
        "reality": { "enabled": true, "public_key": "mX9_samplePublicKey_Swell2026" }
      }
    },
    { "type": "direct", "tag": "direct" }
  ]
}`;

export function resolveOutboundLabel(outbound: string, servers: ServerNode[]): string {
  if (outbound === 'proxy') return 'Default (Proxy)';
  if (outbound === 'direct') return 'Direct';
  if (outbound === 'block') return 'Block (Reject)';
  if (outbound === 'urltest') return 'Auto (Fastest)';
  const found = servers.find((s) => s.id === outbound);
  return found ? found.name : 'Default (Proxy)';
}

// Exact glyph mapping from ViewModels/RoutingViewModel.cs lines 26-44
export function resolveOutboundGlyph(outbound: string): string | null {
  if (outbound === 'proxy') return '\uE724';
  if (outbound === 'direct') return '\uE945';
  if (outbound === 'block') return '\uE733';
  if (outbound === 'urltest') return '\uE81C';
  return null; // Specific server node has no leading glyph in RoutingViewModel.cs!
}

export function simulateRoute(
  rawInput: string,
  rules: PolicyGroupRule[],
  servers: ServerNode[],
  routingMode: RoutingMode,
  activeNodeName: string,
  bypassChina: boolean,
  blockAds: boolean
): RouteSimulationResult {
  const input = rawInput.trim().toLowerCase();
  if (!input) {
    return {
      input: '',
      badgeType: 'proxy',
      outboundBadge: `PROXY · ${activeNodeName}`,
      matchedRule: 'Enter a domain, IPv4/CIDR, or process name above to test routing',
      dnsResolution: 'Remote DoH (1.1.1.1)',
    };
  }

  if (
    input.startsWith('192.168.') ||
    input.startsWith('10.') ||
    input.startsWith('127.') ||
    input === 'localhost'
  ) {
    return {
      input,
      badgeType: 'direct',
      outboundBadge: 'DIRECT',
      matchedRule: 'ip_is_private (LAN / NRPT Bypass)',
      dnsResolution: 'System Local DNS',
    };
  }

  if (blockAds && (input.includes('doubleclick.net') || input.includes('adservice') || input.startsWith('ads.'))) {
    return {
      input,
      badgeType: 'block',
      outboundBadge: 'BLOCK',
      matchedRule: 'geosite:category-ads-all (Ad & Tracker Shield)',
      dnsResolution: 'rcode://refused',
    };
  }

  if (
    bypassChina &&
    routingMode !== 'global' &&
    (input.includes('windowsupdate.com') ||
      input.includes('msftconnecttest.com') ||
      input.includes('intranet.') ||
      input.endsWith('.local') ||
      input.includes('apple.com'))
  ) {
    return {
      input,
      badgeType: 'direct',
      outboundBadge: 'DIRECT',
      matchedRule: 'geosite:direct-bypass (Regional & OS Direct)',
      dnsResolution: 'Local System DNS',
    };
  }

  if (routingMode === 'direct') {
    return {
      input,
      badgeType: 'direct',
      outboundBadge: 'DIRECT',
      matchedRule: 'Routing Mode: Direct',
      dnsResolution: 'Local Direct DNS',
    };
  }

  if (routingMode === 'global') {
    return {
      input,
      badgeType: 'proxy',
      outboundBadge: `PROXY · ${activeNodeName}`,
      matchedRule: 'Routing Mode: Global',
      dnsResolution: 'Remote FakeIP / DoH',
    };
  }

  for (const r of rules) {
    if (r.keywords.some((k) => input.includes(k.toLowerCase()))) {
      if (r.outbound === 'block') {
        return {
          input,
          badgeType: 'block',
          outboundBadge: 'BLOCK',
          matchedRule: `${r.ruleSet} (${r.name})`,
          dnsResolution: 'rcode://refused',
          ruleId: r.id,
        };
      }
      if (r.outbound === 'direct') {
        return {
          input,
          badgeType: 'direct',
          outboundBadge: 'DIRECT',
          matchedRule: `${r.ruleSet} (${r.name})`,
          dnsResolution: '223.5.5.5 (Direct DNS)',
          ruleId: r.id,
        };
      }
      const srv = servers.find((s) => s.id === r.outbound);
      const targetName = srv ? srv.name : activeNodeName;
      return {
        input,
        badgeType: 'proxy',
        outboundBadge: `PROXY · ${targetName}`,
        matchedRule: `${r.ruleSet} (${r.name})`,
        dnsResolution: 'Remote DoH (Tunnel)',
        ruleId: r.id,
      };
    }
  }

  return {
    input,
    badgeType: 'proxy',
    outboundBadge: `PROXY · ${activeNodeName}`,
    matchedRule: 'final → Default Proxy Selector',
    dnsResolution: 'Remote DoH (Tunnel)',
  };
}

export function sampleBandwidthAt(tick: number, running: boolean): { up: number; down: number } {
  if (!running) return { up: 0, down: 0 };
  const phase = tick % 18;
  const spike =
    phase >= 10 && phase <= 14
      ? Math.pow(Math.sin(((phase - 10) / 4) * Math.PI), 2) * 1_650_000
      : phase >= 15 && phase <= 17
        ? Math.sin(((phase - 15) / 2) * Math.PI) * 320_000
        : 0;
  const ripple = (Math.sin(tick * 0.7) + 1) * 24_000 + (Math.cos(tick * 1.3) + 1) * 11_500;
  const down = Math.round(14_800 + ripple + spike);
  const up = Math.round(3_200 + ripple * 0.28 + spike * 0.16);
  return { up, down };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function formatSpeed(bytesPerSec: number): string {
  if (bytesPerSec <= 0) return '0.0 B/s';
  if (bytesPerSec < 1024) return `${bytesPerSec.toFixed(0)} B/s`;
  if (bytesPerSec < 1024 * 1024) return `${(bytesPerSec / 1024).toFixed(1)} KB/s`;
  return `${(bytesPerSec / (1024 * 1024)).toFixed(2)} MB/s`;
}

export function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export const INITIAL_CONNECTIONS: LiveConnection[] = [
  {
    id: 'c1',
    type: 'HTTPS',
    process: 'Claude.exe',
    host: 'api.anthropic.com',
    port: 443,
    outbound: '🚁 US-ATT Residential',
    isDirect: false,
    rule: 'geosite:anthropic',
    rateBps: 184_000,
    sizeBytes: 1_840_320,
    durationSec: 18,
  },
  {
    id: 'c2',
    type: 'QUIC',
    process: 'chrome.exe',
    host: 'rr3---sn-ogueln67.googlevideo.com',
    port: 443,
    outbound: '🛸 Tokyo BGP Vision #01',
    isDirect: false,
    rule: 'geosite:youtube',
    rateBps: 842_000,
    sizeBytes: 24_480_000,
    durationSec: 46,
  },
  {
    id: 'c3',
    type: 'HTTPS',
    process: 'chrome.exe',
    host: 'chatgpt.com',
    port: 443,
    outbound: '🚁 US-ATT Residential',
    isDirect: false,
    rule: 'geosite:openai',
    rateBps: 42_500,
    sizeBytes: 696_400,
    durationSec: 14,
  },
  {
    id: 'c4',
    type: 'HTTPS',
    process: 'Code.exe',
    host: 'github.com',
    port: 443,
    outbound: '🚁 US-ATT Residential',
    isDirect: false,
    rule: 'final',
    rateBps: 26_100,
    sizeBytes: 342_100,
    durationSec: 9,
  },
  {
    id: 'c5',
    type: 'HTTPS',
    process: 'Telegram.exe',
    host: 'venus.web.telegram.org',
    port: 443,
    outbound: '🚁 US-ATT Residential',
    isDirect: false,
    rule: 'geoip:telegram',
    rateBps: 31_400,
    sizeBytes: 1_128_900,
    durationSec: 63,
  },
  {
    id: 'c6',
    type: 'HTTPS',
    process: 'chrome.exe',
    host: 'cdn.jsdelivr.net',
    port: 443,
    outbound: '🚁 US-ATT Residential',
    isDirect: false,
    rule: 'final',
    rateBps: 12_200,
    sizeBytes: 164_200,
    durationSec: 7,
  },
  {
    id: 'c7',
    type: 'HTTPS',
    process: 'svchost.exe',
    host: 'ctldl.windowsupdate.com',
    port: 443,
    outbound: 'direct',
    isDirect: true,
    rule: 'geosite:direct',
    rateBps: 19_400,
    sizeBytes: 431_800,
    durationSec: 4,
  },
  {
    id: 'c8',
    type: 'HTTPS',
    process: 'Teams.exe',
    host: 'intranet.corp.local',
    port: 443,
    outbound: 'direct',
    isDirect: true,
    rule: 'ip_is_private',
    rateBps: 54_800,
    sizeBytes: 2_158_400,
    durationSec: 11,
  },
];

export const DAILY_BARS_30 = Array.from({ length: 24 }, (_, idx) => {
  const downMb = Math.round(600 + Math.abs(Math.sin((idx + 2) * 0.75)) * 2800 + (idx % 5 === 0 ? 1100 : 0));
  const upMb = Math.round(downMb * (0.16 + (idx % 3) * 0.05));
  const d = new Date(2026, 11, 1);
  d.setDate(d.getDate() - (23 - idx));
  return {
    label: `${d.getMonth() + 1}/${d.getDate()}`,
    upMb,
    downMb,
  };
});

export const YEAR_HEATMAP_WEEKS: number[][] = Array.from({ length: 42 }, (_, w) =>
  Array.from({ length: 7 }, (__, d) => {
    const v = Math.sin(w * 0.41 + d * 0.9) + Math.cos(w * 0.19 - d * 0.5);
    if (v < -0.6) return 0;
    if (v < 0.0) return 1;
    if (v < 0.65) return 2;
    if (v < 1.25) return 3;
    return 4;
  })
);
