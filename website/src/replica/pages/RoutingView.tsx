import { useMemo, useState } from 'react';
import { FluentIcon } from '../FluentIcon';
import { resolveOutboundGlyph, resolveOutboundLabel, simulateRoute } from '../model';
import { useSwell } from '../store';

export function RoutingView() {
  const {
    policyGroups,
    servers,
    activeServer,
    routingMode,
    bypassChina,
    blockAds,
    setPolicyOutbound,
    addCustomPolicyRule,
    deletePolicyRule,
    resetPolicyGroups,
    simInput,
    setSimInput,
  } = useSwell();

  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customDomain, setCustomDomain] = useState('');
  const [customTarget, setCustomTarget] = useState('proxy');

  const sim = useMemo(
    () =>
      simulateRoute(
        simInput,
        policyGroups,
        servers,
        routingMode,
        activeServer.name,
        bypassChina,
        blockAds
      ),
    [simInput, policyGroups, servers, routingMode, activeServer.name, bypassChina, blockAds]
  );

  const badgeColors = {
    proxy: 'bg-[#0078d4]/20 text-[#4cc2ff]',
    direct: 'bg-[#22c55e]/20 text-[#22c55e]',
    block: 'bg-rose-500/20 text-rose-400',
  };

  return (
    <div
      className="swell-scroll h-full overflow-y-auto px-6 pt-3 pb-6 space-y-4"
      onClick={() => {
        if (openDropdownId) setOpenDropdownId(null);
      }}
    >
      <div>
        <h2 className="text-[20px] font-semibold tracking-tight">Routing Rules</h2>
        <p className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
          Configure smart split-tunneling, application rules, custom rules, and sequential matching
        </p>
      </div>

      <div className="max-w-[750px] space-y-4">
        {/* Card 1: Route Hit Simulator (RoutingPage.xaml lines 31-87) */}
        <div
          data-tour="route-sim-card"
          className="rounded-[12px] border px-6 py-4 space-y-2.5"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[14px] font-semibold">
              <FluentIcon glyph="\uE945" size={14} style={{ color: 'var(--sw-accent)' }} />
              <span>Route Hit Simulator</span>
            </div>

            <div className="flex items-center gap-1 text-[11px]">
              {['claude.ai', 'youtube.com', 'windowsupdate.com', 'ads.doubleclick.net', '192.168.1.1'].map(
                (sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setSimInput(sample)}
                    className="rounded px-1.5 py-0.5 font-mono transition hover:bg-[var(--sw-btn-hover)]"
                    style={{
                      background: simInput === sample ? 'var(--sw-row-selected)' : 'transparent',
                      color: simInput === sample ? 'var(--sw-accent)' : 'var(--sw-text-secondary)',
                    }}
                  >
                    {sample}
                  </button>
                )
              )}
            </div>
          </div>

          <input
            type="text"
            data-tour="route-sim-input"
            value={simInput}
            onChange={(e) => setSimInput(e.target.value)}
            placeholder="Enter domain, IPv4/IPv6, or process name (e.g. claude.ai)..."
            className="h-8 w-full rounded-[4px] border border-b-[1.5px] px-3 text-[13px] outline-none focus:border-b-[#4cc2ff]"
            style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
          />

          <div
            className="flex items-center justify-between gap-3 rounded-[4px] px-3 py-2 text-[12px]"
            style={{ background: 'var(--sw-btn-bg)' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`shrink-0 rounded-[4px] px-2 py-0.5 font-semibold text-[11.5px] ${badgeColors[sim.badgeType]}`}>
                {sim.outboundBadge}
              </span>
              <span className="truncate font-medium">{sim.matchedRule}</span>
            </div>
            <span className="shrink-0 text-[11.5px]" style={{ color: 'var(--sw-text-secondary)' }}>
              {sim.dnsResolution}
            </span>
          </div>
        </div>

        {/* Card 2: Policy Group Configuration (RoutingPage.xaml lines 89-144) */}
        <div
          className="rounded-[12px] border p-6"
          style={{ background: 'var(--sw-card-bg)', borderColor: 'var(--sw-stroke)' }}
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-semibold">Policy Groups</h3>
              <p className="mt-0.5 text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                {policyGroups.length} rules · Matched in top-to-bottom list order
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                title="Restore Default Rules & Order"
                onClick={resetPolicyGroups}
                className="flex h-8 px-2.5 items-center justify-center rounded-[6px] border hover:bg-[var(--sw-btn-hover)]"
                style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <FluentIcon glyph="\uE777" size={13} />
              </button>

              <button
                type="button"
                onClick={() => setCustomModalOpen((v) => !v)}
                className="rounded-[6px] px-3.5 py-1.5 text-[12px] font-semibold transition hover:brightness-110"
                style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
              >
                Custom Rules
              </button>
            </div>
          </div>

          {customModalOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customDomain.trim()) return;
                addCustomPolicyRule(customDomain, customTarget);
                setCustomDomain('');
                setCustomModalOpen(false);
              }}
              className="mb-4 flex items-center gap-2 rounded-[8px] border p-3"
              style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke-strong)' }}
            >
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                placeholder="Domain suffix or keyword (e.g. huggingface.co)"
                className="h-8 flex-1 rounded-[4px] border px-2.5 text-[12.5px] outline-none"
                style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
              />
              <select
                value={customTarget}
                onChange={(e) => setCustomTarget(e.target.value)}
                className="h-8 rounded-[4px] border px-2 text-[12.5px] outline-none"
                style={{ background: 'var(--sw-input-bg)', borderColor: 'var(--sw-stroke)' }}
              >
                <option value="proxy">Default (Proxy)</option>
                <option value="direct">Direct</option>
                <option value="block">Block</option>
                {servers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="h-8 rounded-[4px] px-3 text-[12px] font-semibold"
                style={{ background: 'var(--sw-accent)', color: 'var(--sw-accent-fg)' }}
              >
                Add Rule
              </button>
            </form>
          )}

          <div className="divide-y" style={{ borderColor: 'var(--sw-divider)' }}>
            {policyGroups.map((rule) => {
              const isOpen = openDropdownId === rule.id;
              const isMatched = sim.ruleId === rule.id;
              return (
                <div
                  key={rule.id}
                  style={{ borderColor: 'var(--sw-divider)' }}
                  className={`flex items-center justify-between py-3.5 first:pt-1 last:pb-1 ${
                    isMatched ? 'rounded-[8px] px-2.5 -mx-2.5 bg-[#4cc2ff]/10' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-4">
                    {rule.icon ? (
                      <img src={rule.icon} alt="" className="h-7 w-7 shrink-0 rounded-md object-contain" />
                    ) : (
                      <div
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                        style={{ background: 'var(--sw-btn-bg)' }}
                      >
                        <FluentIcon glyph={rule.fallbackGlyph ?? '\uE8B1'} size={14} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-medium">{rule.name}</span>
                        {isMatched && (
                          <span className="rounded bg-[#4cc2ff]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#4cc2ff]">
                            MATCHED
                          </span>
                        )}
                      </div>
                      <div className="truncate text-[12px]" style={{ color: 'var(--sw-text-secondary)' }}>
                        {rule.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="relative flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenDropdownId(isOpen ? null : rule.id);
                      }}
                      className="flex h-8 min-w-[172px] max-w-[215px] items-center justify-between gap-2 rounded-[6px] border px-3 text-[12px] hover:bg-[var(--sw-btn-hover)]"
                      style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {resolveOutboundGlyph(rule.outbound) && (
                          <FluentIcon
                            glyph={resolveOutboundGlyph(rule.outbound)!}
                            size={13}
                            className="opacity-85"
                          />
                        )}
                        <span className="truncate">{resolveOutboundLabel(rule.outbound, servers)}</span>
                      </span>
                      <FluentIcon glyph={'\uE70D'} size={9} className="opacity-55" />
                    </button>

                    {rule.isCustom && (
                      <button
                        type="button"
                        title="Delete Custom Rule"
                        onClick={() => deletePolicyRule(rule.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-[6px] border text-rose-400 hover:bg-rose-500/15"
                        style={{ background: 'var(--sw-btn-bg)', borderColor: 'var(--sw-stroke)' }}
                      >
                        <FluentIcon glyph={'\uE74D'} size={12} />
                      </button>
                    )}

                    {isOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ background: 'var(--sw-flyout-bg)', borderColor: 'var(--sw-stroke-strong)' }}
                        className="absolute right-0 top-9 z-30 w-56 rounded-[6px] border p-1 shadow-2xl"
                      >
                        {(
                          [
                            { val: 'proxy', label: 'Default (Proxy)', glyph: '\uE724' },
                            { val: 'direct', label: 'Direct', glyph: '\uE945' },
                            { val: 'block', label: 'Block (Reject)', glyph: '\uE733' },
                            { val: 'urltest', label: 'Auto (Fastest)', glyph: '\uE81C' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => {
                              setPolicyOutbound(rule.id, opt.val);
                              setOpenDropdownId(null);
                            }}
                            className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-[12px] hover:bg-[var(--sw-row-hover)]"
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <FluentIcon glyph={opt.glyph} size={13} className="opacity-80" />
                              <span>{opt.label}</span>
                            </span>
                            {rule.outbound === opt.val && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#4cc2ff]" />
                            )}
                          </button>
                        ))}

                        <div className="my-1 h-px" style={{ background: 'var(--sw-divider)' }} />

                        {servers.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setPolicyOutbound(rule.id, s.id);
                              setOpenDropdownId(null);
                            }}
                            className="flex w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-[12px] hover:bg-[var(--sw-row-hover)]"
                          >
                            <span className="truncate pl-5">{s.name}</span>
                            {rule.outbound === s.id && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#4cc2ff]" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
