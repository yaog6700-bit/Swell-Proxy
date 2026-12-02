import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  Feather,
  Globe,
  HelpCircle,
  Layers,
  MousePointerClick,
  Route,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SwellInteractiveShowcase } from './replica/SwellInteractiveShowcase';

const GITHUB_REPO = 'https://github.com/yaog6700-bit/Swell-Proxy';
const RELEASES_LATEST = `${GITHUB_REPO}/releases/latest`;

interface ReleaseMeta {
  tagName: string;
  x64Url: string;
  arm64Url: string;
}

const FEATURES = [
  {
    icon: Cpu,
    badge: 'Dual-Core Architecture',
    title: 'sing-box + Shoes (Rust) Engine',
    description:
      'Powered by the official sing-box core with one-click switching to the experimental ultra-light Shoes Rust engine—automatically borrowing sing-box for unsupported protocols.',
    accent: 'from-sky-500/20 to-blue-600/5 text-sky-400 border-sky-500/25',
  },
  {
    icon: Zap,
    badge: '< 5 ms Hot-Switch',
    title: 'Zero-Drop Instant Node Switching',
    description:
      'Pre-warmed selector groups and urltest health checks let you hop across VLESS Reality, Hysteria 2, TUIC v5, AnyTLS, SS-2022, WireGuard, and Snell without dropping active streams.',
    accent: 'from-emerald-500/20 to-teal-600/5 text-emerald-400 border-emerald-500/25',
  },
  {
    icon: Layers,
    badge: 'L3 Virtual NIC + NRPT',
    title: 'TUN Adapter & Enterprise Intranet Split',
    description:
      'Binds automatically to your physical outbound NIC with corporate NRPT DNS split-tunneling, System Proxy tamper protection, and silent UAC-free startup.',
    accent: 'from-indigo-500/20 to-violet-600/5 text-indigo-400 border-indigo-500/25',
  },
  {
    icon: Route,
    badge: 'Pre-Flight Verification',
    title: 'Interactive Route Hit Simulator',
    description:
      'Test any domain, CIDR, or Windows executable against binary .srs routing and ad-filtering rule-sets in real time—or route running processes with a single click.',
    accent: 'from-cyan-500/20 to-sky-600/5 text-cyan-400 border-cyan-500/25',
  },
  {
    icon: Sparkles,
    badge: 'API & Mesh Ready',
    title: 'Endpoint Diagnostics & Tailscale Mesh',
    description:
      'Verify OpenAI, Anthropic Claude, and Google Cloud/Gemini endpoint reachability per exit node at a glance, and join private Tailscale or Headscale tailnets natively.',
    accent: 'from-amber-500/20 to-orange-600/5 text-amber-400 border-amber-500/25',
  },
  {
    icon: Code2,
    badge: '5–10 MB Tray RAM',
    title: 'JS Lifecycle Plugins & Native WinUI 3',
    description:
      'Automate subscription filtering, node renaming, IP risk checks, and config mutation via JavaScript hooks—all inside a trimmed native build with EcoQoS memory reclamation.',
    accent: 'from-fuchsia-500/20 to-pink-600/5 text-fuchsia-400 border-fuchsia-500/25',
  },
];

const FAQS = [
  {
    q: 'Are Clash / Clash Meta (mihomo) subscriptions supported?',
    a: 'Yes. Swell Proxy parses Base64 share links, native sing-box JSON, and Clash / Clash Meta YAML subscriptions out of the box. It imports the proxies array directly while letting Swell’s native rule engine handle split routing cleanly.',
  },
  {
    q: 'Why does Swell Proxy use only ~5–10 MB of RAM in the system tray?',
    a: 'Unlike Electron or Chromium-wrapped clients that bundle an entire browser engine, Swell Proxy is a native WinUI 3 desktop application with trimmed compilation and Windows EcoQoS background throttling when minimized to the tray.',
  },
  {
    q: 'Does TUN mode require Administrator privileges every time Windows boots?',
    a: 'TUN mode needs initial Administrator authorization to provision the virtual network adapter and routing table, after which Swell Proxy supports silent scheduled startup without prompting UAC on every login.',
  },
  {
    q: 'What if the app does not open on older Windows 10 or clean-installed systems?',
    a: 'Swell Proxy is a portable zero-install executable that relies on two standard Microsoft runtimes: the Visual C++ Redistributable (x64/ARM64) and the Microsoft Edge WebView2 Runtime (pre-installed on Windows 11 22H2+).',
  },
  {
    q: 'How does the built-in JavaScript plugin system work?',
    a: 'Plugins subscribe to lifecycle hooks including OnStartup, OnSubscribe, OnBeforeCoreStart, OnCoreStarted, and OnManual—allowing you to filter or rename nodes, mutate sing-box JSON before launch, or run automated diagnostics with visual settings.',
  },
];

export default function App() {
  const [release, setRelease] = useState<ReleaseMeta>({
    tagName: 'Latest Release',
    x64Url: `${GITHUB_REPO}/releases/latest/download/Swell-win-x64.zip`,
    arm64Url: `${GITHUB_REPO}/releases/latest/download/Swell-win-arm64.zip`,
  });
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.github.com/repos/yaog6700-bit/Swell-Proxy/releases/latest', {
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.tag_name) return;
        const assets: { name: string; browser_download_url: string }[] = Array.isArray(data.assets)
          ? data.assets
          : [];
        const x64 = assets.find((a) => a.name.toLowerCase().includes('x64'))?.browser_download_url;
        const arm64 = assets.find((a) => a.name.toLowerCase().includes('arm64'))?.browser_download_url;
        setRelease((prev) => ({
          tagName: data.tag_name,
          x64Url: x64 ?? prev.x64Url,
          arm64Url: arm64 ?? prev.arm64Url,
        }));
      })
      .catch(() => {
        // Offline or rate-limited: fallback URLs remain valid
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#060911] text-slate-100">
      {/* Ambient Top Aurora Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[540px] w-[1100px] rounded-full opacity-30 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(56,189,248,0.42) 0%, rgba(99,102,241,0.22) 45%, transparent 75%)',
        }}
      />

      {/* ── STICKY NAVIGATION HEADER ── */}
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#060911]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-2.5">
            <img src="./assets/logo_ui.png" alt="Swell Proxy" className="h-7 w-7" />
            <span className="text-[16px] font-bold tracking-tight text-white">Swell Proxy</span>
            <span className="hidden sm:inline-block rounded-full border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-300">
              {release.tagName}
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            <a href="#demo" className="transition hover:text-white">
              Interactive Demo
            </a>
            <a href="#features" className="transition hover:text-white">
              Capabilities
            </a>
            <a href="#download" className="transition hover:text-white">
              Download
            </a>
            <a href="#faq" className="transition hover:text-white">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={GITHUB_REPO}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[13px] font-medium text-slate-200 transition hover:bg-white/[0.09]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>GitHub</span>
            </a>

            <a
              href="#download"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-[0_0_20px_rgba(14,165,233,0.35)] transition hover:bg-sky-400"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </a>
          </div>
        </div>
      </header>

      {/* ── HERO + INTERACTIVE REPLICA STAGE ── */}
      <main>
        <section className="relative mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3.5 py-1 text-[12px] font-medium text-sky-300">
              <Feather className="h-3.5 w-3.5" />
              <span>Native WinUI 3 · Powered by sing-box &amp; Shoes (Rust)</span>
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
              Modern Proxy Control,{' '}
              <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                Native to Windows.
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-300/90 sm:text-lg">
              Import subscriptions, hot-switch nodes in under 5 ms, simulate routing rules live, inspect per-app connections, and check AI service availability—all in a sleek Fluent 2 client that idles under 10 MB in your tray.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-3 text-[14px] font-semibold text-white shadow-[0_10px_30px_-6px_rgba(14,165,233,0.55)] transition hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                <span>Download for Windows</span>
                <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[11px]">x64 / ARM64</span>
              </a>

              <a
                href={GITHUB_REPO}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-[14px] font-semibold text-slate-200 transition hover:bg-white/[0.08]"
              >
                <span>Explore Source on GitHub</span>
                <ArrowRight className="h-4 w-4 opacity-75" />
              </a>
            </div>
          </div>

          {/* Interactive Desktop Hint Header */}
          <div id="demo" className="mt-12 scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-sky-300">
                <MousePointerClick className="h-4 w-4" />
                Live Browser Replica — Click, drag, resize, test route rules, or open the bottom-right tray flyout
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Simulated deterministic telemetry · Zero install required
              </span>
            </div>

            <SwellInteractiveShowcase />
          </div>
        </section>

        {/* ── NATIVE EFFICIENCY STRIP ── */}
        <section className="border-y border-white/[0.07] bg-white/[0.015] py-10">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
            {[
              { value: '< 5 ms', label: 'Zero-Drop Node Switch', sub: 'Pre-warmed selector & urltest' },
              { value: '5–10 MB', label: 'Tray Idle Memory', sub: 'Trimmed WinUI 3 + EcoQoS' },
              { value: '12+ Protocols', label: 'Universal Core Support', sub: 'VLESS Reality, HY2, TUIC, AnyTLS' },
              { value: 'x64 & ARM64', label: 'Native Windows Builds', sub: 'Intel, AMD & Snapdragon X' },
            ].map((stat) => (
              <div key={stat.label} className="text-center md:text-left">
                <div className="font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-[13px] font-semibold text-sky-300">{stat.label}</div>
                <div className="mt-0.5 text-[12px] text-slate-400">{stat.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── BENTO CAPABILITIES GRID ── */}
        <section id="features" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="text-[12px] font-semibold uppercase tracking-widest text-sky-400">
              Engineered for Daily Reliability
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Everything you need to tame complex networks—in one native window.
            </h2>
            <p className="mt-3 text-slate-400">
              Built from the ground up with WinUI 3 Mica materials and direct sing-box orchestration, replacing clunky config editors and memory-hungry web wrappers.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.045] to-white/[0.015] p-6 transition duration-300 hover:-translate-y-0.5 hover:border-sky-400/35"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border bg-gradient-to-br ${feat.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                        {feat.badge}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-semibold text-white">{feat.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-slate-400">{feat.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Protocol Ecosystem Pills */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="text-[15px] font-semibold text-white flex items-center gap-2">
                  <Globe className="h-4 w-4 text-sky-400" /> Full-Spectrum Protocol &amp; Subscription Compatibility
                </h3>
                <p className="mt-1 text-[13px] text-slate-400">
                  Import Base64 links, Clash / Mihomo YAML, or raw sing-box JSON configurations with automatic HTTP 204 latency verification.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'VLESS Reality / Vision',
                  'Hysteria 2',
                  'TUIC v5',
                  'AnyTLS',
                  'SS-2022 + ShadowTLS',
                  'VMess',
                  'Trojan',
                  'WireGuard',
                  'NaiveProxy',
                  'Snell',
                  'Tailscale',
                ].map((proto) => (
                  <span
                    key={proto}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200"
                  >
                    {proto}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── DOWNLOAD SECTION ── */}
        <section id="download" className="scroll-mt-20 border-t border-white/[0.07] bg-gradient-to-b from-sky-950/15 to-transparent py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <div className="text-[12px] font-semibold uppercase tracking-widest text-emerald-400">
                Portable &amp; Telemetry-Free
              </div>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready in 30 seconds. Zero installer clutter.
              </h2>
              <p className="mt-3 text-slate-400">
                Extract anywhere and launch <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">Swell Proxy.exe</code>. Built for Windows 10 (1809+) and Windows 11.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              {/* x64 Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-sky-400/35 bg-gradient-to-b from-sky-500/[0.09] to-white/[0.02] p-7 shadow-[0_20px_50px_-20px_rgba(14,165,233,0.35)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-sky-500/20 px-3 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                      Recommended · x64
                    </span>
                    <span className="font-mono text-[12px] text-slate-400">{release.tagName}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-white">Windows x64 Portable</h3>
                  <p className="mt-1.5 text-[13px] text-slate-300/85">
                    For mainstream Intel Core and AMD Ryzen Windows 10 / 11 desktops and laptops.
                  </p>
                  <ul className="mt-5 space-y-2 text-[13px] text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Bundled official sing-box + Shoes cores</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Compiled .srs routing &amp; ad-filtering rule-sets included</span>
                    </li>
                  </ul>
                </div>

                <a
                  href={release.x64Url}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 py-3 text-[14px] font-semibold text-white transition hover:bg-sky-400"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Swell-win-x64.zip</span>
                </a>
              </div>

              {/* ARM64 Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.03] p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 font-mono text-[11px] font-semibold text-slate-300">
                      Native ARM64
                    </span>
                    <span className="font-mono text-[12px] text-slate-400">{release.tagName}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-white">Windows ARM64 Portable</h3>
                  <p className="mt-1.5 text-[13px] text-slate-300/85">
                    Compiled natively for Snapdragon X Elite / Plus, Surface Pro, and Copilot+ ARM64 PCs.
                  </p>
                  <ul className="mt-5 space-y-2 text-[13px] text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Zero x86 emulation overhead · Peak battery efficiency</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Full WinTun ARM64 virtual adapter support</span>
                    </li>
                  </ul>
                </div>

                <a
                  href={release.arm64Url}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] py-3 text-[14px] font-semibold text-white transition hover:bg-white/[0.12]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Swell-win-arm64.zip</span>
                </a>
              </div>
            </div>

            {/* Runtime dependencies note */}
            <div className="mx-auto mt-8 max-w-4xl rounded-xl border border-white/10 bg-white/[0.02] px-5 py-4 text-[13px] text-slate-400 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-sky-400 shrink-0" />
                <span>
                  System prerequisites (pre-installed on modern Windows 11):{' '}
                  <a
                    href="https://aka.ms/vs/17/release/vc_redist.x64.exe"
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-300 underline decoration-sky-400/40 hover:text-sky-200"
                  >
                    VC++ Redistributable
                  </a>{' '}
                  &amp;{' '}
                  <a
                    href="https://go.microsoft.com/fwlink/p/?LinkId=2124703"
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-300 underline decoration-sky-400/40 hover:text-sky-200"
                  >
                    Edge WebView2 Runtime
                  </a>
                  .
                </span>
              </div>

              <a
                href={RELEASES_LATEST}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-slate-200 hover:text-sky-300"
              >
                <span>All Releases &amp; Checksums</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* ── FAQ SECTION ── */}
        <section id="faq" className="scroll-mt-20 mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-widest text-sky-400">
              <HelpCircle className="h-3.5 w-3.5" /> Frequently Asked Questions
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Common Questions &amp; Setup Details
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] transition hover:border-white/20"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-[15px] font-semibold text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-sky-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.06] px-6 py-4 text-[14px] leading-relaxed text-slate-300/90">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/[0.08] bg-[#04060c] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-[13px] text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <img src="./assets/logo_ui.png" alt="" className="h-5 w-5" />
            <span className="font-semibold text-slate-200">Swell Proxy</span>
            <span>· Native WinUI 3 Client for Windows</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#demo" className="hover:text-white transition">
              Live Demo
            </a>
            <a href={RELEASES_LATEST} target="_blank" rel="noreferrer" className="hover:text-white transition">
              Releases
            </a>
            <a href={`${GITHUB_REPO}/issues`} target="_blank" rel="noreferrer" className="hover:text-white transition">
              Report Issue
            </a>
            <a href={GITHUB_REPO} target="_blank" rel="noreferrer" className="hover:text-white transition">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
