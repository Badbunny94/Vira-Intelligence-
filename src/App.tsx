import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';
import TelemetryBackground from './components/TelemetryBackground';
import { partsDatabase } from './data/partsDatabase';

export default function App() {
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Search & Catalog state
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Filters state
  const [filterBrand, setFilterBrand] = useState('');
  const [filterSeries, setFilterSeries] = useState('');
  const [filterEngineFamily, setFilterEngineFamily] = useState('');
  const [filterYearMin, setFilterYearMin] = useState('');
  const [filterYearMax, setFilterYearMax] = useState('');
  const [filterFuelType, setFilterFuelType] = useState('');
  const [filterTransmission, setFilterTransmission] = useState('');
  const [filterCcMin, setFilterCcMin] = useState('');

  // Accordion state
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoadingUser(false);
    });
    return () => unsub();
  }, []);

  // Compute filtered results locally for instant response
  const filteredResults = useMemo(() => {
    const results: any[] = [];

    Object.entries(partsDatabase).forEach(([brandKey, brandData]) => {
      if (filterBrand && brandData.brand !== filterBrand) return;

      brandData.models.forEach((model) => {
        // Filter by Series
        if (filterSeries && !model.series.includes(filterSeries)) return;

        // Filter by Query (Name or Series)
        const lowerQuery = query.toLowerCase();
        const matchesQuery = !query ||
          model.name.toLowerCase().includes(lowerQuery) ||
          brandData.brand.toLowerCase().includes(lowerQuery) ||
          model.series.some(s => s.toLowerCase().includes(lowerQuery));

        if (!matchesQuery) return;

        // Filter by Engines
        model.engineFamilies.forEach((eng) => {
          if (filterEngineFamily && eng.family !== filterEngineFamily) return;
          if (filterFuelType && eng.fuel !== filterFuelType) return;
          if (filterCcMin && eng.displacement < parseInt(filterCcMin)) return;

          // Filter by Year
          const yearMatch = model.years.some(y => {
            const min = filterYearMin ? parseInt(filterYearMin) : 2010;
            const max = filterYearMax ? parseInt(filterYearMax) : 2026;
            return y >= min && y <= max;
          });

          if (!yearMatch) return;

          results.push({
            id: `${brandKey}-${model.name}-${eng.code}`,
            brand: brandData.brand,
            model_name: model.name,
            series: model.series.join(', '),
            engine_family: eng.family,
            engine_cc: eng.displacement,
            fuel_type: eng.fuel,
            power: eng.power,
            torque: eng.torque,
            start_year: Math.min(...model.years),
            end_year: Math.max(...model.years),
            parts: model.parts
          });
        });
      });
    });

    return results;
  }, [query, filterBrand, filterSeries, filterEngineFamily, filterYearMin, filterYearMax, filterFuelType, filterCcMin]);

  const clearFilters = () => {
    setFilterBrand('');
    setFilterSeries('');
    setFilterEngineFamily('');
    setFilterYearMin('');
    setFilterYearMax('');
    setFilterFuelType('');
    setFilterTransmission('');
    setFilterCcMin('');
    setQuery('');
  };

  return (
    <div className="relative min-h-screen text-slate-100 font-sans selection:bg-rose-500/30">
      <TelemetryBackground />

      <main className="relative z-10 min-h-screen flex flex-col p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">

        {/* Header */}
        <header className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6 relative overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-rose-400 bg-clip-text text-transparent font-mono uppercase">
              Vira Intelligence
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-1 uppercase tracking-widest">
              Global Parts Telemetry Hub [2010 - 2026]
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              CORE DATABASE ONLINE
            </span>
          </div>
        </header>

        {/* Search & Filter Panel */}
        <section className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6 relative overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Quick Search (e.g. Swift, K12N, 1493cc...)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20 transition-all"
              />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono text-zinc-500 uppercase hidden lg:block">System Status: Scanning</span>
            </div>
          </div>

          {/* Filter Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3 pt-6 border-t border-white/10">
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 mb-1">BRAND</label>
              <select
                value={filterBrand}
                onChange={(e) => setFilterBrand(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50"
              >
                <option value="">ALL BRANDS</option>
                {Object.values(partsDatabase).map(b => <option key={b.brand} value={b.brand}>{b.brand.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 mb-1">FUEL</label>
              <select
                value={filterFuelType}
                onChange={(e) => setFilterFuelType(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50"
              >
                <option value="">ALL FUEL</option>
                <option value="Petrol">PETROL</option>
                <option value="Diesel">DIESEL</option>
                <option value="Hybrid">HYBRID</option>
                <option value="CNG">CNG</option>
                <option value="EV">EV</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 mb-1">YEAR MIN</label>
              <input
                type="number"
                placeholder="2010"
                value={filterYearMin}
                onChange={(e) => setFilterYearMin(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 mb-1">YEAR MAX</label>
              <input
                type="number"
                placeholder="2026"
                value={filterYearMax}
                onChange={(e) => setFilterYearMax(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 mb-1">CC MIN</label>
              <input
                type="number"
                placeholder="800"
                value={filterCcMin}
                onChange={(e) => setFilterCcMin(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50"
              />
            </div>
            <div className="flex items-end lg:col-span-3">
              <button
                onClick={clearFilters}
                className="w-full h-[38px] bg-white/5 border border-white/10 text-zinc-400 hover:text-white font-mono text-xs rounded-xl hover:border-rose-500/50 transition-all cursor-pointer uppercase tracking-tighter"
              >
                Reset Telemetry Filters
              </button>
            </div>
          </div>
        </section>

        {/* Results Stream */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-rose-400/80">
              // TELEMETRY STREAM ({filteredResults.length} NODES)
            </h2>
          </div>

          <div className="space-y-4">
            {filteredResults.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl relative overflow-hidden transition-all duration-300 before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent"
                >
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="p-6 cursor-pointer hover:bg-white/[0.02] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold font-mono text-white tracking-wide uppercase">
                          {item.brand} {item.model_name}
                        </h3>
                        <span className="px-2.5 py-1 rounded-full text-[9px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          {item.engine_family}
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {item.fuel_type.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[10px] font-mono text-zinc-500">
                        <div>SERIES: <span className="text-zinc-300 block truncate">{item.series}</span></div>
                        <div>DISPLACEMENT: <span className="text-zinc-300 block">{item.engine_cc} CC</span></div>
                        <div>POWER: <span className="text-zinc-300 block">{item.power} PS / {item.torque} NM</span></div>
                        <div>TIMELINE: <span className="text-zinc-300 block">{item.start_year} - {item.end_year}</span></div>
                      </div>
                    </div>
                    <button className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-mono font-bold text-[10px] px-6 py-3 rounded-2xl shadow-lg shadow-rose-500/25 hover:opacity-95 transition-all shrink-0 cursor-pointer uppercase tracking-wider">
                      {isExpanded ? 'Collapse ▲' : 'View Parts ▼'}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="p-6 border-t border-white/10 bg-black/30 animate-fadeIn">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h4 className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-widest">// OEM CATALOG</h4>
                          <div className="space-y-2.5">
                            {item.parts.map((part: any, pIdx: number) => (
                              <div key={pIdx} className="bg-white/[0.03] border border-white/10 p-4 rounded-2xl flex items-center justify-between text-xs font-mono">
                                <div className="min-w-0 flex-1 pr-4">
                                  <span className="text-zinc-200 font-semibold block uppercase">{part.name}</span>
                                  <span className="text-zinc-500 text-[10px]">PN: {part.oem}</span>
                                </div>
                                <span className="text-rose-400 font-bold text-sm">₹{part.price}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 min-h-[400px]">
                          <AiAgentWidget />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
