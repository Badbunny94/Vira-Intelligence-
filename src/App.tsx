import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';
import TelemetryBackground from './components/TelemetryBackground';

export default function App() {
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Search state
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Filter state (simplified)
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

  // Telemetry HUD (demo values)
  const [rpm, setRpm] = useState(5350);
  const [temp, setTemp] = useState(91.2);
  const [pressure, setPressure] = useState(2.5);

  // Overlays
  const [telemetryOverlays, setTelemetryOverlays] = useState<any[]>([]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoadingUser(false);
    });
    return () => unsub();
  }, []);

  // Simulated RPM/Temp updates
  useEffect(() => {
    const timer = setInterval(() => {
      setRpm(Math.floor(5200 + Math.random() * 350));
      setTemp(Number((91 + Math.random() * 1.5).toFixed(1)));
      setPressure(Number((2.5 + Math.random() * 0.1 - 0.05).toFixed(2)));
    }, 1200);
    return () => clearInterval(timer);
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

  // Load overlays
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/overlays');
        const data = await res.json();
        setTelemetryOverlays(Array.isArray(data) ? data : data.data || []);
      } catch (e) {
        console.error('overlays load error', e);
      }
    };
    load();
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
      setLoadingDetails(d => ({ ...d, [id]: true }));
      try {
        const res = await fetch(`/api/vehicles/${id}`);
        const data = await res.json();
        setExpandedDetails(d => ({ ...d, [id]: data }));
      } catch (e) {
        console.error('detail load error', e);
      } finally {
        setLoadingDetails(d => ({ ...d, [id]: false }));
      }
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-[#09090b] overflow-hidden">
      <TelemetryBackground />
      <main className="relative z-10 flex-1 glass-deep rounded-2xl p-4 sm:p-6 flex flex-col gap-5 sm:gap-7 shadow-2xl mx-auto w-full box-border">
        {/* Search bar */}
        <div className="search-bar-glow glass-deep rounded-2xl p-4 border border-white/10">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center mb-4">
            <div className="relative flex-1 min-w-0 search-input-wrap">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 font-mono text-xs text-zinc-500 pointer-events-none">SEARCH UNIVERSAL</span>
              <input
                type="text"
                placeholder="Search vehicles, parts..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="w-full bg-transparent border-none py-4 pl-18 pr-4 text-white font-mono text-base outline-none"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-sunset text-white rounded-xl px-4 py-2">
              {loading ? 'QUERYING...' : 'EXECUTE'}
            </button>
          </form>
        </div>

        {/* Results list */}
        {results.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-zinc-500">No records. Execute a query.</div>
        ) : (
          <div className="flex flex-col gap-4">
            {results.map(item => {
              const isExpanded = expandedId === item.id;
              const details = expandedDetails[item.id];
              const isLoadingDetail = loadingDetails[item.id];
              return (
                <React.Fragment key={item.id}>
                  <div className="glass-card p-4 cursor-pointer" onClick={() => toggleAccordion(item.id)}>
                    <div className="flex justify-between items-center">
                      <h3 className="text-white font-mono">{item.manufacturer_name} {item.model_name}</h3>
                      <span className="text-xs text-[#fb923c]">ID: {item.id}</span>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="glass-deep p-4 mt-2 rounded-xl">
                      {isLoadingDetail ? (
                        <div className="text-[#fb923c]">Loading details…</div>
                      ) : details ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-2 text-white">
                            <div>MANUFACTURER: <span className="font-bold">{details.manufacturer_name}</span></div>
                            <div>MODEL YEARS: <span className="font-bold">{details.model_years}</span></div>
                            <div>ENGINE: <span className="font-bold">{details.engine_cc} cc</span></div>
                            <div>POWER: <span className="font-bold">{details.power} PS</span></div>
                          </div>
                          <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                            {details.parts && details.parts.length > 0 ? (
                              details.parts.map((p: any, i: number) => (
                                <div key={i} className="flex justify-between text-white">
                                  <span>{p.part_name}</span>
                                  <span className="text-[#fb923c]">₹{p.retail_price}</span>
                                </div>
                              ))
                            ) : (
                              <div className="text-zinc-400">No parts.</div>
                            )}
                          </div>
                          <AiAgentWidget />
                        </div>
                      ) : (
                        <div className="text-red-400">Failed to load.</div>
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

