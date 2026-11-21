import React, { useState, useMemo } from 'react';
import EngineDiagnosticVisual from './components/EngineDiagnosticVisual';
import AIPartsAssistant from './components/AIPartsAssistant';
import { partsDatabase, Vehicle, VehiclePart } from './data/partsDatabase';
import { categorizePart, inferPosition } from './utils/smartPartsSearch';

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [fitment, setFitment] = useState<Vehicle | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [selBrand, setSelBrand] = useState('');
  const [selModel, setSelModel] = useState('');
  const [selYear, setSelYear] = useState('');
  const [selEngine, setSelEngine] = useState('');

  // Active only when there is an actual non-empty search / filter choice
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

  const clearFitment = () => {
    setFitment(null);
    setExpandedId(null);
  };

  const unlockSearch = () => {
    setFitment(null);
    setSelBrand('');
    setSelModel('');
    setSelYear('');
    setSelEngine('');
    setQuery('');
    setExpandedId(null);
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

  // Build active query summary text for the results header
  const querySummary = (() => {
    const parts: string[] = [];
    if (selBrand) parts.push(selBrand);
    if (selModel) parts.push(selModel);
    if (selYear) parts.push(selYear);
    if (selEngine) parts.push('Engine');
    if (query.trim()) parts.push(`"${query.trim()}"`);
    return parts.join(' · ') || 'Search Results';
  })();

  return (
    <div className="min-h-screen bg-[#07090f] text-slate-100 font-sans selection:bg-blue-500/30 flex flex-col">
      {/* ===== TOP NAV BAR ===== */}
      <nav className="w-full border-b border-white/10 bg-[#07090f]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          {/* Animated wordmark */}
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 bg-gradient-to-br from-blue-500 to-blue-700 rounded-sm flex items-center justify-center shadow-lg shadow-blue-500/30">
              <span className="text-white text-xs font-black">V</span>
            </span>
            <span className="text-lg font-black tracking-[0.25em] uppercase italic">
              <span className="animate-pulse text-white">VIRA </span>
              <span className="text-blue-400">INTELLIGENCE</span>
            </span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-6 font-mono text-xs uppercase text-zinc-400">
            <a href="#" className="hover:text-white transition-colors duration-200">Workshop Login</a>
            <button className="bg-white/95 text-[#07090f] px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-wide hover:bg-white transition-colors duration-200 flex items-center gap-2 shadow-lg shadow-white/10">
              Get Started
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* ===== HERO SECTION — always visible ===== */}
      <main className="flex-1 max-w-7xl mx-auto px-8 w-full pb-8">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center py-16 min-h-[60vh]">
          {/* Left: editorial content */}
          <div className="space-y-10">
            {/* Serif hero headline */}
            <h1 className="font-serif text-5xl lg:text-7xl font-semibold leading-tight">
              <span className="block text-white">VIRA INTELLIGENCE</span>
              <span className="block text-zinc-400 text-2xl lg:text-3xl mt-5 tracking-wide">SOLUTIONS. ADVANCED.</span>
              <span className="block text-zinc-500 text-2xl lg:text-3xl mt-2 tracking-wide">RELIABLE.</span>
            </h1>

            <p className="text-base text-zinc-400 max-w-md leading-relaxed mt-4">
              Precision OEM part fitment, engine diagnostics, and real-time vehicle intelligence engineered for modern automotive workshops.
            </p>

            {/* Search-first input bar */}
            <div className="bg-[#0d111a] border border-white/15 p-1.5 rounded-full flex items-center shadow-2xl shadow-blue-900/20 max-w-xl">
              <input
                type="text"
                placeholder="Enter vehicle, model, year, CC or OEM part ID…"
                className="bg-transparent flex-1 px-6 py-3 text-sm outline-none placeholder:text-zinc-600 font-mono"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <button
                className="bg-blue-600 text-white px-8 py-3 rounded-full font-mono text-xs font-bold uppercase hover:bg-blue-700 transition-colors whitespace-nowrap"
                onClick={() => {}}
              >
                Analyze &amp; Search
              </button>
            </div>

            {/* Optional exact vehicle fitment selector */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-widest">Exact Fitment →</span>

              <select
                className="bg-[#0d111a] border border-white/15 rounded-xl px-4 py-2.5 text-xs font-mono text-zinc-300 outline-none focus:border-blue-500/60 cursor-pointer"
                value={selBrand}
                onChange={e => { setSelBrand(e.target.value); setSelModel(''); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Brand</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>

              <select
                className="bg-[#0d111a] border border-white/15 rounded-xl px-4 py-2.5 text-xs font-mono text-zinc-300 outline-none focus:border-blue-500/60 cursor-pointer disabled:opacity-40"
                value={selModel}
                disabled={!selBrand}
                onChange={e => { setSelModel(e.target.value); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Model</option>
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>

              <select
                className="bg-[#0d111a] border border-white/15 rounded-xl px-4 py-2.5 text-xs font-mono text-zinc-300 outline-none focus:border-blue-500/60 cursor-pointer disabled:opacity-40"
                value={selYear}
                disabled={!selModel}
                onChange={e => { setSelYear(e.target.value); setSelEngine(''); }}
              >
                <option value="">Year</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>

              <select
                className="bg-[#0d111a] border border-white/15 rounded-xl px-4 py-2.5 text-xs font-mono text-zinc-300 outline-none focus:border-blue-500/60 cursor-pointer disabled:opacity-40"
                value={selEngine}
                disabled={!selYear}
                onChange={e => setSelEngine(e.target.value)}
              >
                <option value="">Engine</option>
                {engines.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.brand} {eng.model} {eng.model_years} — {eng.engine_family}
                  </option>
                ))}
              </select>

              {(selBrand || selModel || selYear || selEngine) && (
                <button
                  onClick={() => { setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); }}
                  className="text-zinc-500 hover:text-zinc-300 text-xs font-mono underline transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Right: SVG engine diagnostic visual */}
          <div className="hidden md:block">
            <EngineDiagnosticVisual />
          </div>
        </div>

        {/* Mobile engine visual (always shown) */}
        <div className="md:hidden mb-8">
          <EngineDiagnosticVisual />
        </div>

        {/* ===== RESULTS SECTION — only renders when a real query is active ===== */}
        {hasActiveQuery && (
          <section className="mt-4 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Results header with active filters and clear button */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500 mb-1">Active Query</p>
                <p className="text-sm text-zinc-300 font-mono">{querySummary}</p>
              </div>
              <button
                onClick={unlockSearch}
                className="text-zinc-500 hover:text-white font-mono text-xs uppercase underline transition-colors"
              >
                Clear Search
              </button>
            </div>

            {/* AI Parts Assistant (compact, within results area) */}
            <section className="bg-zinc-950/60 border border-white/10 rounded-2xl p-5">
              <AIPartsAssistant onFitmentSelect={handleSelectVehicle} />
            </section>

            {/* Category strip (only within results) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2.5 rounded-xl font-mono text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${
                    activeCategory === cat
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'bg-zinc-900 border-white/10 text-zinc-400 hover:border-white/20'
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

            {/* Matching vehicles & parts — dark card style */}
            <div className="grid gap-4">
              {filteredResults.length === 0 ? (
                <div className="text-center py-16 bg-[#0b101b] border border-white/10 rounded-2xl text-zinc-500 font-mono text-sm">
                  No matching vehicles or parts found for your query.
                </div>
              ) : (
                filteredResults.map(vehicle => (
                  <div key={vehicle.id} className="bg-[#0b101b] border border-white/10 rounded-2xl p-6">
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
                            <div key={i} className="bg-zinc-900/60 p-4 rounded-xl border border-white/5 space-y-2">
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

      {/* ===== BOTTOM SHOWCASE STRIP — always visible ===== */}
      <footer className="border-t border-white/10 bg-[#0a0d14] mt-auto">
        <div className="max-w-7xl mx-auto px-8 py-10 text-center space-y-4">
          <p className="font-serif text-lg italic text-zinc-300 max-w-2xl mx-auto">
            &ldquo;Precision OEM fitment and instant diagnostics&mdash;built for real workshop speed.&rdquo;
          </p>
          <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
            — Dhanesh Sheth, Founder &amp; Managing Director, Vira Auto, Vasai
          </p>
          <div className="border-t border-white/10 pt-5 max-w-xs mx-auto">
            <p className="text-[11px] font-bold tracking-[0.22em] text-white uppercase">
              THE EXACT SERVICE YOUR CAR NEEDS.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
