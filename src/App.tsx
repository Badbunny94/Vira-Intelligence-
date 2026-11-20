import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';
import AIPartsAssistant from './components/AIPartsAssistant';
import TelemetryBackground from './components/TelemetryBackground';
import SplashIntro from './components/SplashIntro';
import LiquidGlassSurface from './components/LiquidGlassSurface';
import { partsDatabase, Vehicle } from './data/partsDatabase';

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
    return partsDatabase.filter((part: Vehicle) => {
      // Brand filter
      if (filterBrand && part.brand !== filterBrand) return false;

      // Query filter (model or brand)
      const lowerQuery = query.toLowerCase();
      if (query && !(
        part.model.toLowerCase().includes(lowerQuery) ||
        part.brand.toLowerCase().includes(lowerQuery)
      )) return false;

      // Fuel type filter
      if (filterFuelType && part.fuel_type !== filterFuelType) return false;

      // CC filter
      if (filterCcMin && parseInt(part.engine_cc.replace(' cc', '')) < parseInt(filterCcMin)) return false;

      // Year range filter
      const years = part.model_years.split(/[-–]/);
      const partStartYear = parseInt(years[0]);
      const partEndYear = parseInt(years[1] || years[0]);
      const minYear = filterYearMin ? parseInt(filterYearMin) : 2010;
      const maxYear = filterYearMax ? parseInt(filterYearMax) : 2026;
      if (!(partStartYear <= maxYear && partEndYear >= minYear)) return false;

      return true;
    });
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
      <SplashIntro />
      <TelemetryBackground />

      <main className="relative z-10 min-h-screen flex flex-col p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
        <LiquidGlassSurface
          refraction={true}
          frost={true}
          interactive={false}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <header className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6 relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative overflow-hidden inline-block">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-300 to-white bg-clip-text text-transparent font-mono uppercase">
              Vira Intelligence
            </h1>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent w-full h-full -translate-x-full animate-[scanline_2.5s_infinite_linear]" />
            <style>{`
              @keyframes scanline {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
              }
            `}</style>
            <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-1 uppercase tracking-widest">Global Vehicles Telemetry Hub [2010 - 2026]</p>
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>CORE DATABASE ONLINE
          </span>
        </header>
        </LiquidGlassSurface>

        <LiquidGlassSurface
          refraction={false}
          frost={true}
          interactive={false}
          className="rounded-3xl p-6"
        >
        <section className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6">
          <AIPartsAssistant />
          <div className="mt-8 border-t border-white/10 pt-8">
            <input
              type="text"
              placeholder="Search vehicles, engines, OEM parts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500/50 transition-all mb-6"
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2">
              <select value={filterBrand} onChange={(e) => setFilterBrand(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50">
                <option value="">ALL BRANDS</option>
                {Array.from(new Set(partsDatabase.map(p => p.brand))).map(b => <option key={b} value={b}>{b.replace('_', ' ').toUpperCase()}</option>)}
              </select>
              <select value={filterFuelType} onChange={(e) => setFilterFuelType(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50">
                <option value="">ALL FUEL</option>
                <option value="Petrol">PETROL</option>
                <option value="Diesel">DIESEL</option>
                <option value="Hybrid">HYBRID</option>
                <option value="CNG">CNG</option>
                <option value="Electric">ELECTRIC</option>
              </select>
              <input type="number" placeholder="Year Min" value={filterYearMin} onChange={(e) => setFilterYearMin(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none" />
              <input type="number" placeholder="Year Max" value={filterYearMax} onChange={(e) => setFilterYearMax(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none" />
              <input type="number" placeholder="CC Min" value={filterCcMin} onChange={(e) => setFilterCcMin(e.target.value)} className="bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none" />
              <button onClick={clearFilters} className="bg-white/5 border border-white/10 text-zinc-400 hover:text-white font-mono text-xs rounded-xl hover:border-rose-500 transition-all">RESET</button>
            </div>
          </div>
        </section>
        </LiquidGlassSurface>

        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-rose-400/80">// TELEMETRY STREAM ({filteredResults.length})</h2>
          </div>

          {filteredResults.map((vehicle: Vehicle) => (
            <LiquidGlassSurface
              key={vehicle.id}
              refraction={false}
              frost={true}
              interactive={false}
              className="overflow-hidden"
            >
            <div key={vehicle.id} className="flex flex-col md:flex-row justify-between gap-4">
              <div onClick={() => setExpandedId(expandedId === vehicle.id ? null : vehicle.id)} className="p-6 cursor-pointer flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold font-mono text-white uppercase">{vehicle.brand} {vehicle.model}</h3>
                  <div className="flex gap-4 text-[10px] font-mono text-zinc-500 pt-2">
                    <span>{vehicle.fuel_type}</span>
                    <span>{vehicle.engine_cc}</span>
                    <span>{vehicle.model_years}</span>
                  </div>
                </div>
                <button className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-mono text-[10px] px-6 py-3 rounded-2xl">
                  {expandedId === vehicle.id ? 'COLLAPSE' : 'VIEW PARTS'}
                </button>
              </div>
              {expandedId === vehicle.id && (
                <div className="p-6 border-t border-white/10 bg-black/30">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-mono text-rose-400 uppercase">Parts Catalog</h4>
                      {vehicle.parts.map((p: any, i: number) => (
                        <div key={i} className="flex justify-between bg-white/[0.03] p-3 rounded-xl text-xs font-mono">
                          <span>{p.part_name} ({p.oem_part_number})</span>
                          <span className="text-rose-400">₹{p.price_inr}</span>
                        </div>
                      ))}
                    </div>
                    <AiAgentWidget />
                  </div>
                </div>
              )}
            </div>
            </LiquidGlassSurface>
          ))}
        </section>
      </main>
    </div>
  );
}
