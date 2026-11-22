import React, { useState, useMemo } from 'react';
import HeroSwoosh from './components/HeroSwoosh';
import AIPartsAssistant from './components/AIPartsAssistant';
import { partsDatabase, Vehicle } from './data/partsDatabase';
import { categorizePart } from './utils/smartPartsSearch';
import './landing.css';

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [fitment, setFitment] = useState<Vehicle | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [selBrand, setSelBrand] = useState('');
  const [selModel, setSelModel] = useState('');
  const [selYear, setSelYear] = useState('');
  const [selEngine, setSelEngine] = useState('');

  const hasActiveQuery = Boolean(
    query.trim().length > 0 ||
    selBrand ||
    selModel ||
    selYear ||
    selEngine ||
    fitment !== null
  );

  const categories = ['All', 'Engine', 'Braking', 'Suspension', 'Body & Lighting', 'Electrical', 'Cooling & HVAC'];
  const brands = useMemo(() => Array.from(new Set(partsDatabase.map(v => v.brand))), []);
  const models = useMemo(
    () => (selBrand ? Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand).map(v => v.model))) : []),
    [selBrand],
  );
  const years = useMemo(
    () =>
      selBrand && selModel
        ? Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand && v.model === selModel).map(v => v.model_years)))
        : [],
    [selBrand, selModel],
  );
  const engines = useMemo(
    () =>
      selBrand && selModel && selYear
        ? partsDatabase.filter(v => v.brand === selBrand && v.model === selModel && v.model_years === selYear)
        : [],
    [selBrand, selModel, selYear],
  );

  const handleSelectVehicle = (vehicle: Vehicle) => {
    if (fitment?.id === vehicle.id) unlockSearch();
    else {
      setFitment(vehicle);
      setExpandedId(vehicle.id);
      setSelBrand(vehicle.brand);
      setSelModel(vehicle.model);
      setSelYear(vehicle.model_years);
      setSelEngine(vehicle.id);
    }
  };

  const unlockSearch = () => {
    setFitment(null);
    setSelBrand('');
    setSelModel('');
    setSelYear('');
    setSelEngine('');
    setQuery('');
    setExpandedId(null);
    setActiveCategory('All');
  };

  const filteredResults = useMemo(() => {
    if (!hasActiveQuery) return [];
    if (fitment && selEngine === fitment.id) return [fitment];
    let results = partsDatabase;
    if (selBrand) results = results.filter(v => v.brand === selBrand);
    if (selModel) results = results.filter(v => v.model === selModel);
    if (selYear) results = results.filter(v => v.model_years === selYear);
    if (selEngine) results = results.filter(v => v.id === selEngine);
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      results = results.filter(
        v =>
          v.model.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.parts.some(p => p.part_name.toLowerCase().includes(q) || p.oem_part_number.toLowerCase().includes(q)),
      );
    }
    return results;
  }, [hasActiveQuery, query, fitment, selBrand, selModel, selYear, selEngine]);

  const querySummary = (() => {
    const parts: string[] = [];
    if (selBrand) parts.push(selBrand);
    if (selModel) parts.push(selModel);
    if (selYear) parts.push(selYear);
    if (selEngine) parts.push('Engine');
    if (query.trim()) parts.push(`"${query.trim()}"`);
    return parts.join(' · ') || 'Search Results';
  })();

  const handleAnalyze = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!hasActiveQuery) return;
    // Results already filter live as the user types; on submit just bring them into view.
    requestAnimationFrame(() => {
      document.getElementById('vira-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div className="vira-page selection:bg-blue-500/30">

      {/* ════════════════════════════════════════════════════════════
          TOP NAVBAR
      ════════════════════════════════════════════════════════════ */}
      <header className="vira-nav">
        <span className="vira-brand">Vira Intelligence</span>
        <nav className="vira-nav-actions" aria-label="Account">
          <a href="#" className="vira-nav-link">Login</a>
          <button type="button" className="vira-btn-outline">
            Get started
            <span className="vira-dot" aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* ════════════════════════════════════════════════════════════
          HERO — editorial text left, engine sculpture bleeding off the right
      ════════════════════════════════════════════════════════════ */}
      <main className="vira-main">
        <section className={`vira-hero${hasActiveQuery ? ' vira-hero--active' : ''}`}>
          <HeroSwoosh />

          {/* ── LEFT: Editorial copy ── */}
          <div className="vira-hero-copy">
            <h1 className="vira-h1">
              <span>Vira Intelligence</span>
              <span>Solutions. Advanced.</span>
              <span>Reliable.</span>
            </h1>

            <p className="vira-lede">
              Engineering the future with state-of-the-art mechanical systems. Our patented designs ensure efficiency and longevity in every component.
            </p>

            {/* Single search bar */}
            <form className="vira-search" onSubmit={handleAnalyze} autoComplete="off">
              <label className="vira-field">
                <span className="vira-field-icon" aria-hidden="true">
                  AI
                  <svg className="vira-field-spark" width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z" />
                  </svg>
                </span>
                <span className="vira-sr-only">Mechanical part ID or need</span>
                <input
                  type="text"
                  name="q"
                  placeholder="Enter your specific mech part ID or need..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>
              <button className="vira-btn-solid" type="submit">
                Analyze Mech Data
              </button>
            </form>

            {/* Compact fitment selector row */}
            <div className="vira-fitment">
              <span className="vira-fitment-label">Exact Fitment →</span>
              <select
                className="vira-select"
                aria-label="Brand"
                value={selBrand}
                onChange={e => { setSelBrand(e.target.value); setSelModel(''); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Brand</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <select
                className="vira-select"
                aria-label="Model"
                value={selModel}
                disabled={!selBrand}
                onChange={e => { setSelModel(e.target.value); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Model</option>
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select
                className="vira-select"
                aria-label="Year"
                value={selYear}
                disabled={!selModel}
                onChange={e => { setSelYear(e.target.value); setSelEngine(''); }}
              >
                <option value="">Year</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <select
                className="vira-select"
                aria-label="Engine"
                value={selEngine}
                disabled={!selYear}
                onChange={e => setSelEngine(e.target.value)}
              >
                <option value="">Engine</option>
                {engines.map((eng) => (
                  <option key={eng.id} value={eng.id}>{eng.engine_family}</option>
                ))}
              </select>
              {(selBrand || selModel || selYear || selEngine) && (
                <button
                  type="button"
                  onClick={() => { setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); }}
                  className="vira-link-btn"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* ── RIGHT: engine render, bleeds off the edge and tucks behind the quote panel ── */}
          <div className="vira-hero-visual">
            <img
              className="vira-engine"
              src="/engine.webp"
              width={1017}
              height={955}
              alt="Illuminated engine on a display pedestal"
              draggable={false}
            />
          </div>
        </section>

        {/* ══ RESULTS — only when active query, no duplicate search bar ══ */}
        {hasActiveQuery && (
          <section id="vira-results" className="vira-results mt-10 space-y-6 pb-12">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500 mb-1">Active Query</p>
                <p className="text-sm text-zinc-300 font-mono">{querySummary}</p>
              </div>
              <button onClick={unlockSearch} className="text-zinc-500 hover:text-white font-mono text-xs uppercase underline transition-colors">
                Clear Search
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-lg font-mono text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${
                    activeCategory === cat
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'bg-[#0d121f] border-white/10 text-zinc-400 hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
              {(selBrand || selModel || selYear || selEngine || query.trim()) && (
                <button
                  onClick={() => { setActiveCategory('All'); setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); setQuery(''); setFitment(null); setExpandedId(null); }}
                  className="ml-auto text-zinc-500 hover:text-zinc-300 text-xs font-mono underline transition-colors shrink-0"
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="grid gap-4">
              {filteredResults.length === 0 ? (
                <div className="text-center py-16 bg-[#0d121f] border border-white/10 rounded-2xl text-zinc-500 font-mono text-sm">
                  No matching vehicles or parts found.
                </div>
              ) : (
                filteredResults.map(vehicle => (
                  <div key={vehicle.id} className="bg-[#0d121f] border border-white/10 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-5">
                      <div>
                        <h3 className="text-lg font-bold text-white uppercase">{vehicle.brand} {vehicle.model}</h3>
                        <p className="text-[10px] font-mono text-zinc-500 mt-1">
                          {vehicle.engine_family} · {vehicle.engine_cc} · {vehicle.model_years}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {fitment?.id === vehicle.id && (
                          <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Selected</span>
                        )}
                        <button
                          onClick={() => setExpandedId(expandedId === vehicle.id ? null : vehicle.id)}
                          className="text-rose-500 text-xs font-mono font-bold uppercase hover:text-rose-400 transition-colors"
                        >
                          View Parts ↗
                        </button>
                      </div>
                    </div>
                    {expandedId === vehicle.id && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-white/10 pt-5">
                        {vehicle.parts
                          .filter(p => activeCategory === 'All' || (categorizePart(p.part_name) as string) === activeCategory)
                          .map((p, i) => (
                            <div key={i} className="bg-zinc-900/40 p-4 rounded-xl border border-white/5 space-y-2">
                              <div className="flex justify-between">
                                <h4 className="text-xs font-bold text-white uppercase">{p.part_name}</h4>
                                <span className="text-rose-500 font-mono text-xs">₹{p.price_inr.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                                <span>OEM: {p.oem_part_number}</span>
                                <button
                                  onClick={() => navigator.clipboard.writeText(p.oem_part_number)}
                                  className="hover:text-white transition-colors"
                                >
                                  COPY
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>

      {/* ════════════════════════════════════════════════════════════
          BOTTOM QUOTE PANEL — wide dark rounded banner, matching the mockup
      ════════════════════════════════════════════════════════════ */}
      <footer className="vira-panel">
        <blockquote className="vira-quote">
          &ldquo;Precision OEM fitment and instant diagnostics&mdash;built for real workshop speed.&rdquo;
        </blockquote>
        <p className="vira-cite">
          &mdash; Dhanesh Sheth, Founder &amp; Managing Director, Vira Auto, Vasai
        </p>
        <h2 className="vira-tagline">
          <span className="vira-rule" aria-hidden="true" />
          <span className="vira-tagline-text">The exact service your car needs.</span>
          <span className="vira-rule" aria-hidden="true" />
        </h2>
      </footer>
    </div>
  );
}
