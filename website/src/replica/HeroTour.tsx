import { useEffect, useRef, useState } from 'react';
import { FluentIcon } from './FluentIcon';
import { useSwell } from './store';

interface TourStep {
  chapter: number;
  caption: string;
  selector: string;
  run: (ctx: ReturnType<typeof useSwell>) => void;
  holdMs?: number;
}

export const TOUR_CHAPTERS = [
  { id: 0, label: 'Servers & Overview' },
  { id: 1, label: 'Routing & Simulator' },
  { id: 2, label: 'Connections & App Rank' },
  { id: 3, label: 'Plugins, Settings & Tray' },
];

const STEPS: TourStep[] = [
  {
    chapter: 0,
    caption: 'Servers Hub: Inspect node details, AI availability & Exit IP — move your mouse into the window anytime to take over!',
    selector: '[data-tour="server-row-us-att"]',
    run: (s) => {
      s.setTrayOpen(false);
      s.setNavDrawerOpen(false);
      s.setOverviewSheetOpen(false);
      s.setActivePage('servers');
      s.setSelectedServerId('us-att');
    },
    holdMs: 3000,
  },
  {
    chapter: 0,
    caption: 'One-click HTTP 204 latency check across all nodes',
    selector: '[data-tour="btn-ping-all"]',
    run: (s) => {
      s.pingAllServers();
    },
    holdMs: 2500,
  },
  {
    chapter: 0,
    caption: 'Slide down the Acrylic Overview sheet to inspect real-time Win2D dual-spline curves',
    selector: '[data-tour="btn-overview-sheet"]',
    run: (s) => {
      s.setOverviewSheetOpen(true);
    },
    holdMs: 3000,
  },
  {
    chapter: 1,
    caption: 'Open the top-left LeftMinimal floating menu card',
    selector: '[data-tour="btn-hamburger"]',
    run: (s) => {
      s.setOverviewSheetOpen(false);
      s.setNavDrawerOpen(true);
    },
    holdMs: 1800,
  },
  {
    chapter: 1,
    caption: 'Routing: Test any domain/IP in the Route Hit Simulator & assign per-service Policy Groups',
    selector: '[data-tour="nav-routing"]',
    run: (s) => {
      s.setNavDrawerOpen(false);
      s.setActivePage('routing');
      s.setSimInput('claude.ai');
    },
    holdMs: 3000,
  },
  {
    chapter: 2,
    caption: 'Connections: Live Sankey ribbon topology + Per-App Traffic Leaderboard + 9-column socket table',
    selector: '[data-tour="btn-hamburger"]',
    run: (s) => {
      s.setActivePage('connections');
    },
    holdMs: 3200,
  },
  {
    chapter: 3,
    caption: 'Settings: Customize Mica/Acrylic backdrop, Light/Dark theme, Tailscale & dual-core engine',
    selector: '[data-tour="btn-hamburger"]',
    run: (s) => {
      s.setActivePage('settings');
    },
    holdMs: 2800,
  },
  {
    chapter: 3,
    caption: 'System Tray: Quick toggle, routing mode & <5ms auto-failover selector',
    selector: '[data-tour="tray-btn"]',
    run: (s) => {
      s.setTrayOpen(true);
    },
    holdMs: 3200,
  },
];

export function useGuidedTour() {
  const swell = useSwell();
  const swellRef = useRef(swell);
  swellRef.current = swell;

  const { tourPausedByUser, resumeTour } = swell;
  const [stepIdx, setStepIdx] = useState(0);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [clicking, setClicking] = useState(false);

  useEffect(() => {
    if (tourPausedByUser) {
      setCursorPos(null);
      return;
    }

    const step = STEPS[stepIdx] ?? STEPS[0];
    const locateTimer = window.setTimeout(() => {
      const stage = document.querySelector<HTMLElement>('[data-swell-stage]');
      const target = stage?.querySelector<HTMLElement>(step.selector);
      if (stage && target) {
        const sRect = stage.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        const scale = sRect.width / stage.offsetWidth || 1;
        const x = (tRect.left - sRect.left + Math.min(tRect.width * 0.5, 80)) / scale;
        const y = (tRect.top - sRect.top + tRect.height * 0.55) / scale;
        setCursorPos({ x, y });
      }
    }, 100);

    const actionTimer = window.setTimeout(() => {
      setClicking(true);
      step.run(swellRef.current);
      window.setTimeout(() => setClicking(false), 220);
    }, 620);

    const nextTimer = window.setTimeout(() => {
      setStepIdx((prev) => (prev + 1) % STEPS.length);
    }, step.holdMs ?? 2800);

    return () => {
      window.clearTimeout(locateTimer);
      window.clearTimeout(actionTimer);
      window.clearTimeout(nextTimer);
    };
  }, [stepIdx, tourPausedByUser]);

  const jumpToChapter = (chapterId: number) => {
    const idx = STEPS.findIndex((s) => s.chapter === chapterId);
    if (idx >= 0) {
      resumeTour();
      setStepIdx(idx);
    }
  };

  return {
    tourPausedByUser,
    resumeTour,
    activeChapter: STEPS[stepIdx]?.chapter ?? 0,
    activeCaption: STEPS[stepIdx]?.caption ?? '',
    jumpToChapter,
    cursorOverlay:
      !tourPausedByUser && cursorPos ? (
        <div
          className="pointer-events-none absolute z-50 transition-all duration-500 ease-out"
          style={{ left: cursorPos.x, top: cursorPos.y }}
        >
          <div className={`relative transition-transform duration-150 ${clicking ? 'scale-90' : 'scale-100'}`}>
            {clicking && (
              <span className="absolute -left-3 -top-3 h-7 w-7 rounded-full bg-sky-400/45 animate-ping" />
            )}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
            >
              <path
                d="M4 3L11.5 20.5L14.2 13.8L21 11.2L4 3Z"
                fill="#4cc2ff"
                stroke="#FFFFFF"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      ) : null,
  };
}

export function TourControlsBar({
  tourPausedByUser,
  activeChapter,
  activeCaption,
  jumpToChapter,
  resumeTour,
}: {
  tourPausedByUser: boolean;
  activeChapter: number;
  activeCaption: string;
  jumpToChapter: (ch: number) => void;
  resumeTour: () => void;
}) {
  return (
    <div className="tour-bar mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 backdrop-blur-md sm:flex-row">
      <div className="flex flex-wrap items-center gap-1.5">
        {TOUR_CHAPTERS.map((ch) => {
          const active = !tourPausedByUser && activeChapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(ch.id)}
              className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition ${
                active
                  ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {ch.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 text-[12px]">
        {tourPausedByUser ? (
          <>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <FluentIcon glyph="\uE73E" size={12} /> Interactive Mode · Operate the window directly
            </span>
            <button
              type="button"
              onClick={resumeTour}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11.5px] font-medium text-slate-200 hover:bg-white/10"
            >
              <FluentIcon glyph="\uE768" size={10} className="text-sky-400" /> Replay Tour
            </button>
          </>
        ) : (
          <span className="text-slate-300/90 truncate max-w-[460px]">{activeCaption}</span>
        )}
      </div>
    </div>
  );
}
