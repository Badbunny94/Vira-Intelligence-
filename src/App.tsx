import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';
import TelemetryBackground from './components/TelemetryBackground';
import { partsDatabase } from './data/partsDatabase';

export default function App() {
  const [query, setQuery] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [filterFuelType, setFilterFuelType] = useState('');
  const [filterYearMin, setFilterYearMin] = useState('');
  const [filterYearMax, setFilterYearMax] = useState('');
  const [filterCcMin, setFilterCcMin] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Compute filtered results
  const filteredResults = useMemo(() => {
    const results: any[] = [];
    const lowerQuery = query.toLowerCase();

    Object.entries(partsDatabase).forEach(([brandKey, brandData]) => {
      if (filterBrand && brandData.brand !== filterBrand) return;

      brandData.models.forEach((model) => {
        const matchesQuery = !query ||
          model.name.toLowerCase().includes(lowerQuery) ||
          brandData.brand.toLowerCase().includes(lowerQuery);

        if (!matchesQuery) return;

        model.engineFamilies.forEach((eng) => {
          if (filterFuelType && eng.fuel !== filterFuelType) return;
          if (filterCcMin && eng.displacement < parseInt(filterCcMin)) return;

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
  }, [query, filterBrand, filterFuelType, filterYearMin, filterYearMax, filterCcMin]);

  const clearFilters = () => {
    setFilterBrand('');
    setFilterFuelType('');
    setFilterYearMin('');
    setFilterYearMax('');
    setFilterCcMin('');
    setQuery('');
  };

  return (
    <div className="relative min-h-screen text-slate-100 font-sans selection:bg-rose-500/30">
      <TelemetryBackground />

      <main className="relative z-10 min-h-screen flex flex-col p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
        <header className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6 relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-rose-400 bg-clip-text text-transparent font-mono uppercase">Vira Intelligence</h1>
            <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-1 uppercase tracking-widest">Global Parts Telemetry Hub [2010 - 2026]</p>
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>CORE DATABASE ONLINE
          </span>
        </header>

        <section className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6">
          <input
            type="text"
            placeholder="Search vehicles, engines, OEM parts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500/50 transition-all mb-6"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 border-t border-white/10 pt-6">
            <select value={filterBrand} onChange={(e) => setFilterBrand(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50">
              <option value="">ALL BRANDS</option>
              {Object.keys(partsDatabase).map(b => <option key={b} value={b}>{b.replace('_', ' ').toUpperCase()}</option>)}
            </select>
            <select value={filterFuelType} onChange={(e) => setFilterFuelType(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50">
              <option value="">ALL FUEL</option>
              <option value="Petrol">PETROL</option>
              <option value="Diesel">DIESEL</option>
              <option value="Hybrid">HYBRID</option>
            </select>
            <input type="number" placeholder="Year Min" value={filterYearMin} onChange={(e) => setFilterYearMin(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none" />
            <input type="number" placeholder="Year Max" value={filterYearMax} onChange={(e) => setFilterYearMax(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none" />
            <input type="number" placeholder="CC Min" value={filterCcMin} onChange={(e) => setFilterCcMin(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none" />
            <button onClick={clearFilters} className="bg-white/5 border border-white/10 text-zinc-400 hover:text-white font-mono text-xs rounded-xl hover:border-rose-500 transition-all">RESET</button>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-rose-400/80">// TELEMETRY STREAM ({filteredResults.length})</h2>
          </div>

          {filteredResults.map((item) => (
            <div key={item.id} className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden">
              <div onClick={() => setExpandedId(expandedId === item.id ? null : item.id)} className="p-6 cursor-pointer flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold font-mono text-white uppercase">{item.brand} {item.model_name}</h3>
                  <div className="flex gap-4 text-[10px] font-mono text-zinc-500 pt-2">
                    <span>{item.fuel_type}</span>
                    <span>{item.engine_cc} CC</span>
                    <span>{item.start_year}-{item.end_year}</span>
                  </div>
                </div>
                <button className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-mono text-[10px] px-6 py-3 rounded-2xl">
                  {expandedId === item.id ? 'COLLAPSE' : 'VIEW PARTS'}
                </button>
              </div>
              {expandedId === item.id && (
                <div className="p-6 border-t border-white/10 bg-black/30">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-mono text-rose-400 uppercase">Parts Catalog</h4>
                      {item.parts.map((p: any, i: number) => (
                        <div key={i} className="flex justify-between bg-white/[0.03] p-3 rounded-xl text-xs font-mono">
                          <span>{p.name} ({p.oem})</span>
                          <span className="text-rose-400">₹{p.price}</span>
                        </div>
                      ))}
                    </div>
                    <AiAgentWidget />
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}