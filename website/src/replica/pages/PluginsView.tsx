import { FluentIcon, WinToggleSwitch } from '../FluentIcon';
import { useSwell } from '../store';

// Exact match to Views/PluginsPage.xaml
export function PluginsView() {
  const { plugins, togglePlugin, runPluginManual, addSamplePlugin, pushToast } = useSwell();

  return (
    <div className="flex h-full flex-col px-6 pt-3 pb-6">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight">Plugins</h2>
          <p className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
            Extend Swell Proxy lifecycle events with lightweight JavaScript plugins
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addSamplePlugin}
            className="flex h-8 items-center gap-1.5 rounded-[4px] px-3 text-[12.5px] font-semibold"
            style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
          >
            <FluentIcon glyph="\uE710" size={12} />
            <span>Add Plugin</span>
          </button>

          <button
            type="button"
            title="Open Plugins Folder"
            onClick={() => pushToast('%LOCALAPPDATA%\\SwellProxy\\plugins')}
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border hover:bg-[var(--sw-btn-hover)]"
            style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
          >
            <FluentIcon glyph="\uE8B7" size={13} />
          </button>
        </div>
      </div>

      <div className="swell-scroll flex-1 space-y-2.5 overflow-y-auto pr-1">
        {plugins.map((pl) => (
          <div
            key={pl.id}
            className="flex items-center justify-between gap-4 rounded-[8px] border px-4 py-3.5"
            style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <FluentIcon glyph="\uECAA" size={14} style={{ color: 'var(--sw-accent)' }} />
                <span className="text-[14px] font-semibold">{pl.name}</span>
                <span className="font-mono text-[11px]" style={{ color: 'var(--sw-text-tertiary)' }}>
                  v{pl.version} · {pl.filename}
                </span>
              </div>

              <p className="text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                {pl.description}
              </p>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {pl.triggers.map((t) => (
                  <span
                    key={t}
                    className="rounded px-1.5 py-0.5 font-mono text-[10.5px]"
                    style={{ background: 'var(--sw-btn-bg)', color: 'var(--sw-text-secondary)' }}
                  >
                    {t}
                  </span>
                ))}
                {pl.lastRunResult && (
                  <span className="ml-2 text-[11px] text-[#22c55e]">✓ {pl.lastRunResult}</span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {pl.triggers.includes('OnManual') && (
                <button
                  type="button"
                  disabled={!pl.enabled}
                  onClick={() => runPluginManual(pl.id)}
                  className="flex h-8 items-center gap-1.5 rounded-[4px] border px-2.5 text-[12px] hover:bg-[var(--sw-btn-hover)] disabled:opacity-40"
                  style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                >
                  <FluentIcon glyph="\uE768" size={11} className="text-[#4cc2ff]" />
                  <span>Run</span>
                </button>
              )}

              <WinToggleSwitch checked={pl.enabled} onChange={() => togglePlugin(pl.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
