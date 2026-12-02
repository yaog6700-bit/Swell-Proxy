import { useEffect, useState, type CSSProperties } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cloud,
  Code2,
  Copy,
  Database,
  Eye,
  Filter,
  FolderOpen,
  Gauge,
  Globe,
  Home,
  Info,
  Layers,
  LayoutGrid,
  Link2,
  Maximize2,
  Menu,
  Minimize2,
  Minus,
  Monitor,
  Moon,
  Palette,
  Pause,
  Pencil,
  PictureInPicture2,
  Play,
  Plug,
  Plus,
  Power,
  Puzzle,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings,
  Shield,
  ShieldBan,
  Shuffle,
  Square,
  Star,
  Sun,
  Terminal,
  Trash2,
  Unlock,
  Volume2,
  Wifi,
  X,
  Zap,
   Cable,
  ExternalLink,
  GaugeCircle,
  Lock,
   EyeOff,
  type LucideIcon,
} from 'lucide-react';

// Decode literal "\\uXXXX" passed via JSX string attributes into the real Unicode character
function normalizeGlyph(raw: string): { char: string; hex: string } {
  const decoded = raw.replace(/\\u([0-9a-fA-F]{4})/g, (_, h: string) =>
    String.fromCharCode(parseInt(h, 16))
  );
  const code = decoded.codePointAt(0) ?? 0;
  return {
    char: decoded,
    hex: code.toString(16).toUpperCase().padStart(4, '0'),
  };
}

// Fallback vector icons for macOS / Linux / iOS / Android visitors who don't have Windows Segoe Fluent Icons installed
const FALLBACK_ICONS: Record<string, LucideIcon> = {
  E700: Menu,
  EA49: PictureInPicture2,
  E706: Sun,
  E708: Moon,
  E770: Monitor,
  E921: Minus,
  E922: Square,
  E923: Minimize2,
  E8BB: X,
  E711: X,
  E740: Maximize2,
  E80F: Home,
  E128: Globe,
  E8B1: Shuffle,
  ECAA: Puzzle,
  E713: Settings,
  E7E8: Power,
  E710: Plus,
  E943: Code2,
  E71B: Link2,
  EBC3: Cloud,
  EC4A: Gauge,
  ED14: QrCode,
  E890: Eye,
  ED1A: EyeOff,
  EC27: Monitor,
  E839: Cable,
  E83D: Shield,
  F384: Plug,
  E909: Shuffle,
  E12B: Globe,
  E733: ShieldBan,
  E81C: GaugeCircle,
  E8A7: ExternalLink,
  E72E: Lock,
  E785: Unlock,
  E721: Search,
  E8A9: LayoutGrid,
  EA37: Filter,
  E8CB: ArrowUpDown,
  E70D: ChevronDown,
  E70E: ChevronUp,
  E76C: ChevronRight,
  E734: Star,
  E735: Star,
  E70F: Pencil,
  E72C: RefreshCw,
  E895: RefreshCw,
  E8C8: Copy,
  E74D: Trash2,
  E8A5: Code2,
  E73E: Check,
  E945: Zap,
  E701: Wifi,
  E767: Volume2,
  E768: Play,
  E769: Pause,
  E71C: Filter,
  F6FA: Globe,
  E756: Terminal,
  E8AB: Shuffle,
  E777: RotateCcw,
  E724: Send,
  E9D9: Activity,
  E93E: Check,
  E898: ArrowUp,
  E896: ArrowDown,
  E8D7: Database,
  E8B7: FolderOpen,
  E790: Palette,
  E771: Palette,
  E81E: Layers,
  E703: Monitor,
  E753: Cloud,
  E946: Info,
};

let cachedNativeFontSupport: boolean | null = null;

function hasNativeSegoeFluent(): boolean {
  if (cachedNativeFontSupport !== null) return cachedNativeFontSupport;
  if (typeof document === 'undefined') return true;
  try {
    // Windows 11 has "Segoe Fluent Icons"; Windows 10 has "Segoe MDL2 Assets"
    const isWin = /Win/i.test(navigator.platform) || /Windows/i.test(navigator.userAgent);
    cachedNativeFontSupport =
      isWin ||
      document.fonts?.check('12px "Segoe Fluent Icons"') ||
      document.fonts?.check('12px "Segoe MDL2 Assets"');
    return cachedNativeFontSupport;
  } catch {
    return true;
  }
}

export function FluentIcon({
  glyph,
  size = 16,
  className = '',
  style,
}: {
  glyph: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const [useNative, setUseNative] = useState(true);
  useEffect(() => {
    setUseNative(hasNativeSegoeFluent());
  }, []);

  const { char, hex } = normalizeGlyph(glyph);

  if (!useNative) {
    const Fallback = FALLBACK_ICONS[hex];
    if (Fallback) {
      return (
        <Fallback
          size={size}
          strokeWidth={1.8}
          className={`inline-block shrink-0 ${hex === 'E735' ? 'fill-current' : ''} ${className}`}
          style={style}
        />
      );
    }
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center leading-none ${className}`}
      style={{
        fontFamily: '"Segoe Fluent Icons", "Segoe MDL2 Assets"',
        fontSize: size,
        fontWeight: 'normal',
        fontStyle: 'normal',
        lineHeight: 1,
        ...style,
      }}
    >
      {char}
    </span>
  );
}

// Exact PathIcon Data strings copied verbatim from MainWindow.xaml lines 96 & 107
export function ConnectionsPathIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9 7C9.55228 7 10 7.44772 10 8C10 8.51284 9.61396 8.93551 9.11662 8.99327L9 9H7C5.34315 9 4 10.3431 4 12C4 13.5977 5.24892 14.9037 6.82373 14.9949L7 15H9C9.55228 15 10 15.4477 10 16C10 16.5128 9.61396 16.9355 9.11662 16.9933L9 17H7C4.23858 17 2 14.7614 2 12C2 9.31125 4.12231 7.11818 6.78311 7.00462L7 7H9ZM17 7C19.7614 7 22 9.23858 22 12C22 14.6888 19.8777 16.8818 17.2169 16.9954L17 17H15C14.4477 17 14 16.5523 14 16C14 15.4872 14.386 15.0645 14.8834 15.0067L15 15H17C18.6569 15 20 13.6569 20 12C20 10.4023 18.7511 9.09634 17.1763 9.00509L17 9H15C14.4477 9 14 8.55228 14 8C14 7.48716 14.386 7.06449 14.8834 7.00673L15 7H17ZM7 11H17C17.5523 11 18 11.4477 18 12C18 12.5128 17.614 12.9355 17.1166 12.9933L17 13H7C6.44772 13 6 12.5523 6 12C6 11.4872 6.38604 11.0645 6.88338 11.0067L7 11H17H7Z" />
    </svg>
  );
}

export function LogsPathIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M15.9862 3.99944C15.8616 2.87472 14.9079 2 13.75 2H10.25C9.09205 2 8.13841 2.87472 8.01379 3.99944L6.25 4C5.00736 4 4 5.00736 4 6.25V19.75C4 20.9926 5.00736 22 6.25 22H11.0014C10.9942 21.8075 11.0139 21.6088 11.0642 21.4075L11.2911 20.5H6.25C5.83579 20.5 5.5 20.1642 5.5 19.75V6.25C5.5 5.83579 5.83579 5.5 6.25 5.5L8.37902 5.5002C8.78267 6.1031 9.46997 6.5 10.25 6.5H13.75C14.53 6.5 15.2174 6.10307 15.621 5.50016L17.75 5.5C18.1642 5.5 18.5 5.83579 18.5 6.25V11.8606C18.9371 11.4604 19.4561 11.1998 20 11.0788V6.25C20 5.00736 18.9926 4 17.75 4L15.9862 3.99944ZM15.9948 4.09595L16 4.25C16 4.19822 15.9983 4.14685 15.9948 4.09595ZM10.25 3.5H13.75C14.1642 3.5 14.5 3.83579 14.5 4.25C14.5 4.66421 14.1642 5 13.75 5H10.25C9.83579 5 9.5 4.66421 9.5 4.25C9.5 3.83579 9.83579 3.5 10.25 3.5ZM13.356 17H8C7.58579 17 7.25 17.3358 7.25 17.75C7.25 18.1642 7.58579 18.5 8 18.5H11.983C12.1278 18.2712 12.298 18.058 12.4912 17.8648L13.356 17ZM12 14.5H8C7.58579 14.5 7.25 14.1642 7.25 13.75C7.25 13.3358 7.58579 13 8 13H12C12.4142 13 12.75 13.3358 12.75 13.75C12.75 14.1642 12.4142 14.5 12 14.5ZM16 10.5H8C7.58579 10.5 7.25 10.1642 7.25 9.75C7.25 9.33579 7.58579 9 8 9H16C16.4142 9 16.75 9.33579 16.75 9.75C16.75 10.1642 16.4142 10.5 16 10.5ZM19.0999 12.6695L13.1974 18.5719C12.8533 18.916 12.6092 19.3472 12.4911 19.8194L12.0334 21.6501C11.8344 22.4462 12.5556 23.1674 13.3517 22.9683L15.1824 22.5106C15.6545 22.3926 16.0857 22.1485 16.4299 21.8043L22.3323 15.9019C23.2249 15.0093 23.2249 13.5621 22.3323 12.6695C21.4397 11.7768 19.9925 11.7768 19.0999 12.6695Z" />
    </svg>
  );
}

export function WinToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-[20px] w-[40px] shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150"
      style={{
        background: checked ? 'var(--sw-accent)' : 'transparent',
        borderColor: checked ? 'var(--sw-accent)' : 'var(--sw-text-secondary)',
      }}
    >
      <span
        className="inline-block h-[12px] w-[12px] rounded-full transition-transform duration-150"
        style={{
          transform: checked ? 'translateX(22px)' : 'translateX(3px)',
          background: checked ? 'var(--sw-accent-fg)' : 'var(--sw-text-secondary)',
        }}
      />
    </button>
  );
}
