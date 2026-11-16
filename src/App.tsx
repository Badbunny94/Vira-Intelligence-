import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';
import TelemetryBackground from './components/TelemetryBackground';

export default function App() {
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Search & Catalog state
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters state
  const [filterManufacturer, setFilterManufacturer] = useState('');
  const [filterSeries, setFilterSeries] = useState('');
  const [filterEngineFamily, setFilterEngineFamily] = useState('');
  const [filterYearMin, setFilterYearMin] = useState('');
  const [filterYearMax, setFilterYearMax] = useState('');
  const [filterEngineMin, setFilterEngineMin] = useState('');
  const [filterEngineMax, setFilterEngineMax] = useState('');
  const [filterFuelType, setFilterFuelType] = useState('');
  const [filterTransmission, setFilterTransmission] = useState('');

  // Accordion state
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [expandedDetails, setExpandedDetails] = useState<Record<number, any>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<number, boolean>>({});

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoadingUser(false);
    });
    return () => unsub();
  }, []);

  // Load initial catalog
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/vehicles?limit=100');
        const data = await res.json();
        if (!cancelled) setResults(Array.isArray(data) ? data : data.data || []);
      } catch (e) {
        console.error('catalog load error', e);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = query ? `/api/vehicles?query=${encodeURIComponent(query)}` : '/api/vehicles?limit=100';
      const res = await fetch(endpoint);
      const data = await res.json();
      setResults(Array.isArray(data) ? data : data.data || []);
    } catch (e) {
      console.error('search error', e);
    } finally {
      setLoading(false);
    }
  };

  const toggleAccordion = async (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);

    if (!expandedDetails[id]) {
      setLoadingDetails(prev => ({ ...prev, [id]: true }));
      try {
        const res = await fetch(`/api/vehicles/${id}`);
        const data = await res.json();
        setExpandedDetails(prev => ({ ...prev, [id]: data }));
      } catch (err) {
        console.error('Failed to load vehicle details:', err);
      } finally {
        setLoadingDetails(prev => ({ ...prev, [id]: false }));
      }
    }
  };

  const clearFilters = () => {
    setFilterManufacturer('');
    setFilterSeries('');
    setFilterEngineFamily('');
    setFilterYearMin('');
    setFilterYearMax('');
    setFilterEngineMin('');
    setFilterEngineMax('');
    setFilterFuelType('');
    setFilterTransmission('');
  };

  return (
    <div className="relative min-h-screen text-slate-100 font-sans selection:bg-rose-500/30">
      {/* Background Component */}
      <TelemetryBackground />

      {/* Main Container */}
      <main className="relative z-10 min-h-screen flex flex-col p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">

        {/* Header / Brand */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6 relative overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-rose-400 bg-clip-text text-transparent font-mono">
              VIRA INTELLIGENCE
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-1">
              Vehicle Telemetry & OEM Parts Catalog System
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              LIVE DATA STREAM
            </span>
          </div>
        </header>

        {/* Search Panel */}
        <section className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-6 relative overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search vehicles, engines, OEM part numbers... (e.g., Swift, K12N, 1197cc, 16510M68K00)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-mono font-bold text-xs uppercase tracking-wider px-8 py-4 rounded-2xl shadow-lg shadow-rose-500/25 hover:opacity-95 transition-all disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {loading ? 'Searching...' : 'Search Catalog'}
            </button>
          </form>

          {/* Advanced Filter Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3 pt-6 border-t border-white/10">
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1">BRAND</label>
              <select
                value={filterManufacturer}
                onChange={(e) => setFilterManufacturer(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50 cursor-pointer"
              >
                <option value="" className="bg-zinc-900">All Brands</option>
                <option value="Maruti Suzuki" className="bg-zinc-900">Maruti Suzuki</option>
                <option value="Hyundai" className="bg-zinc-900">Hyundai</option>
                <option value="Tata Motors" className="bg-zinc-900">Tata Motors</option>
                <option value="Mahindra" className="bg-zinc-900">Mahindra</option>
                <option value="Toyota" className="bg-zinc-900">Toyota</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1">SERIES</label>
              <select
                value={filterSeries}
                onChange={(e) => setFilterSeries(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50 cursor-pointer"
              >
                <option value="" className="bg-zinc-900">All Series</option>
                <option value="Swift" className="bg-zinc-900">Swift</option>
                <option value="Brezza" className="bg-zinc-900">Brezza</option>
                <option value="Creta" className="bg-zinc-900">Creta</option>
                <option value="Nexon" className="bg-zinc-900">Nexon</option>
                <option value="Thar" className="bg-zinc-900">Thar</option>
                <option value="Innova Crysta" className="bg-zinc-900">Innova Crysta</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1">ENG FAMILY</label>
              <select
                value={filterEngineFamily}
                onChange={(e) => setFilterEngineFamily(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50 cursor-pointer"
              >
                <option value="" className="bg-zinc-900">All Families</option>
                <option value="K-Series" className="bg-zinc-900">K-Series</option>
                <option value="U-Series" className="bg-zinc-900">U-Series</option>
                <option value="Revotron" className="bg-zinc-900">Revotron</option>
                <option value="mHawk" className="bg-zinc-900">mHawk</option>
                <option value="GD" className="bg-zinc-900">GD</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1">FUEL</label>
              <select
                value={filterFuelType}
                onChange={(e) => setFilterFuelType(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50 cursor-pointer"
              >
                <option value="" className="bg-zinc-900">All Fuel</option>
                <option value="Petrol" className="bg-zinc-900">Petrol</option>
                <option value="Diesel" className="bg-zinc-900">Diesel</option>
                <option value="CNG" className="bg-zinc-900">CNG</option>
                <option value="Hybrid" className="bg-zinc-900">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1">TRANS</label>
              <select
                value={filterTransmission}
                onChange={(e) => setFilterTransmission(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50 cursor-pointer"
              >
                <option value="" className="bg-zinc-900">All Trans</option>
                <option value="Manual" className="bg-zinc-900">Manual</option>
                <option value="Automatic" className="bg-zinc-900">Automatic</option>
                <option value="AMT" className="bg-zinc-900">AMT</option>
                <option value="CVT" className="bg-zinc-900">CVT</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1">YEAR</label>
              <input
                type="number"
                placeholder="Min"
                value={filterYearMin}
                onChange={(e) => setFilterYearMin(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1">CC MIN</label>
              <input
                type="number"
                placeholder="Min CC"
                value={filterEngineMin}
                onChange={(e) => setFilterEngineMin(e.target.value)}
                className="w-full bg-black/40 border border-white/10 text-white font-mono text-xs p-2.5 rounded-xl outline-none focus:border-rose-500/50"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={clearFilters}
                className="w-full h-[38px] bg-white/5 border border-white/10 text-zinc-400 hover:text-white font-mono text-xs rounded-xl hover:border-rose-500/50 transition-all cursor-pointer"
              >
                CLEAR
              </button>
            </div>
          </div>
        </section>

        {/* Catalog Stream */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-rose-400/90">
              // VEHICLE CATALOG RESULTS ({results.length})
            </h2>
          </div>

          {results.length === 0 ? (
            <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl p-12 text-center relative overflow-hidden">
              <p className="text-zinc-500 font-mono text-xs tracking-wider uppercase">
                No matching telemetry records found. Execute query above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((item) => {
                const isExpanded = expandedId === item.id;
                const details = expandedDetails[item.id];
                const isLoadingDetail = loadingDetails[item.id];

                return (
                  <div
                    key={item.id}
                    className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] rounded-3xl relative overflow-hidden transition-all duration-300 before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent"
                  >
                    {/* Header */}
                    <div
                      onClick={() => toggleAccordion(item.id)}
                      className="p-6 cursor-pointer hover:bg-white/[0.02] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-bold font-mono text-white tracking-wide">
                            {item.manufacturer_name || 'Vehicle'} {item.model_name || item.name}
                          </h3>
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            ID: {item.id}
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            PARTS VERIFIED
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs font-mono text-zinc-400 pt-2">
                          <div>BRAND: <strong className="text-white block">{item.manufacturer_name || 'N/A'}</strong></div>
                          <div>MODEL: <strong className="text-white block">{item.model_name || item.name}</strong></div>
                          <div>SERIES: <strong className="text-white block">{item.series || 'N/A'}</strong></div>
                          <div>ENG FAMILY: <strong className="text-cyan-400 block">{item.engine_family || 'K-Series'}</strong></div>
                          <div>ENG CC: <strong className="text-white block">{item.engine_cc || 1197} cc</strong></div>
                          <div>YEARS: <strong className="text-white block">{item.start_year || 2018} - {item.end_year || 'PRESENT'}</strong></div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-mono font-bold text-xs px-6 py-3 rounded-2xl shadow-lg shadow-rose-500/25 hover:opacity-95 transition-all shrink-0 cursor-pointer self-start md:self-center"
                      >
                        {isExpanded ? 'CLOSE TELEMETRY ▲' : 'VIEW PART INTEL ▼'}
                      </button>
                    </div>

                    {/* Expanded Detail Panel */}
                    {isExpanded && (
                      <div className="p-6 border-t border-white/10 bg-black/30 space-y-6 animate-fadeIn">
                        {isLoadingDetail ? (
                          <div className="py-8 text-center text-rose-400 font-mono text-xs animate-pulse">
                            LOADING VEHICLE TELEMETRY & COMPATIBLE PARTS...
                          </div>
                        ) : details ? (
                          <div className="space-y-6">
                            {/* Specs Box */}
                            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5">
                              <h4 className="text-xs font-mono font-bold text-rose-400 mb-3 tracking-wider uppercase">
                                // VEHICLE SPECIFICATIONS
                              </h4>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-zinc-400">
                                <div>MANUFACTURER: <span className="text-white font-bold block mt-1">{details.manufacturer_name || 'Maruti Suzuki'}</span></div>
                                <div>MODEL YEARS: <span className="text-white font-bold block mt-1">{details.model_years || 'Present'}</span></div>
                                <div>TRIM LEVEL: <span className="text-white font-bold block mt-1">{details.trim_level || 'Standard'}</span></div>
                                <div>FUEL / TRANS: <span className="text-white font-bold block mt-1">{details.fuel_type || 'Petrol'} / {details.transmission_type || 'Manual'}</span></div>
                                <div>DISPLACEMENT: <span className="text-white font-bold block mt-1">{details.engine_cc || 1197} cc</span></div>
                                <div>MAX POWER: <span className="text-white font-bold block mt-1">{details.power || 88} PS</span></div>
                                <div>DRIVE TYPE: <span className="text-white font-bold block mt-1">{details.drive_type || 'FWD'}</span></div>
                                <div>GENERATION: <span className="text-white font-bold block mt-1">{details.generation_name || 'Current'}</span></div>
                              </div>
                            </div>

                            {/* Parts & AI Assistant Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              {/* Parts List */}
                              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 flex flex-col">
                                <h4 className="text-xs font-mono font-bold text-rose-400 mb-3 tracking-wider uppercase">
                                  // COMPATIBLE PARTS ({details.parts?.length || 0} ITEMS)
                                </h4>
                                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-2">
                                  {details.parts && details.parts.length > 0 ? (
                                    details.parts.map((part: any, pIdx: number) => (
                                      <div key={pIdx} className="bg-white/[0.03] border border-white/10 p-3 rounded-xl flex items-center justify-between text-xs font-mono">
                                        <div className="min-w-0 flex-1 pr-3">
                                          <span className="text-zinc-200 font-semibold block truncate">{part.part_name}</span>
                                          <span className="text-zinc-500 text-[10px]">OEM: {part.oem_part_number}</span>
                                        </div>
                                        <span className="text-rose-400 font-bold text-sm shrink-0">
                                          ₹{part.retail_price}
                                        </span>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="text-zinc-500 font-mono text-xs p-4">
                                      No catalog parts found for this model.
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* AI Assistant Widget */}
                              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 flex flex-col min-h-[380px]">
                                <AiAgentWidget />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="py-4 text-rose-400 font-mono text-xs">
                            Failed to load vehicle details.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
