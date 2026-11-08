import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import VehicleDetailModal from './components/VehicleDetailModal';

function App() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingUser, setLoadingUser] = useState(true);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);

  // Live telemetry HUD metrics
  const [rpm, setRpm] = useState(5350);
  const [temp, setTemp] = useState(91.2);
  const [pressure, setPressure] = useState(2.5);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingUser(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setRpm(Math.floor(5200 + Math.random() * 350));
      setTemp(Number((91 + Math.random() * 1.5).toFixed(1)));
      setPressure(Number((2.5 + (Math.random() * 0.1 - 0.05)).toFixed(2)));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  // Auto-load the Indian vehicle catalog on initial render
  useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      try {
        const res = await fetch('/api/vehicles?limit=100');
        const data = await res.json();
        if (!cancelled) {
          const items = Array.isArray(data) ? data : (data.data || data.results || []);
          setResults(items);
        }
      } catch (err) {
        console.error('Catalog auto-load failed:', err);
      }
    };
    loadCatalog();
    return () => { cancelled = true; };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Connect to backend route
      const endpoint = `/api/vehicles?query=${encodeURIComponent(query)}`;
      console.log("Fetching from endpoint:", endpoint);
      
      const res = await fetch(endpoint);
      const data = await res.json();
      console.log("API Response received:", data);

      // Handle various response structures (array, {data: [...]}, or {results: [...]})
      const items = Array.isArray(data) ? data : (data.data || data.results || []);
      setResults(items);
    } catch (err) {
      console.error("Search execution failed:", err);
      alert("Search failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingUser) {
    return (
      <div style={{ minHeight: '100vh', background: '#07080d', color: '#0ea5e9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', letterSpacing: '0.3em', gap: '1rem', padding: '1.5rem' }}>
        <div style={{ width: '48px', height: '48px', border: '2px solid #1e293b', borderTop: '2px solid #0ea5e9', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
        ESTABLISHING MATTE-BLUE TELEMETRY LINK...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: '#08080c', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', overflowX: 'hidden' }}>
        <form onSubmit={handleLogin} style={{ background: '#0d0d14', border: '1px solid #1e293b', borderTop: '3px solid #C5F432', padding: '2rem 1.5rem', borderRadius: '1rem', width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '1.25rem', boxShadow: '0 30px 60px rgba(0,0,0,0.8)', boxSizing: 'border-box' }}>
          <div>
            <div style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#C5F432', letterSpacing: '0.25em', marginBottom: '0.5rem' }}>SECURE GATEWAY</div>
            <h2 style={{ color: '#f8fafc', margin: 0, fontFamily: 'monospace', fontSize: '1.6rem', fontWeight: 900, letterSpacing: '0.05em' }}>VIRA ACCESS</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#64748b', letterSpacing: '0.1em' }}>OPERATOR EMAIL</label>
            <input 
              type="email" 
              placeholder="operator@vira.telemetry" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: '0.95rem 1rem', borderRadius: '0.5rem', background: '#07080d', border: '1px solid #1e293b', color: '#f8fafc', fontFamily: 'monospace', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#64748b', letterSpacing: '0.1em' }}>ACCESS KEY</label>
            <input 
              type="password" 
              placeholder="••••••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '0.95rem 1rem', borderRadius: '0.5rem', background: '#07080d', border: '1px solid #1e293b', color: '#f8fafc', fontFamily: 'monospace', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>
          <button type="submit" style={{ marginTop: '0.5rem', padding: '1rem', background: '#C5F432', color: '#08080c', border: 'none', borderRadius: '0.5rem', fontWeight: 900, fontFamily: 'monospace', cursor: 'pointer', letterSpacing: '0.2em', fontSize: '0.8rem', boxShadow: '0 0 20px rgba(197,244,50,0.4)' }}>
            AUTHENTICATE
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="vira-root" style={{ minHeight: '100vh', background: '#08080c', color: '#f8fafc', fontFamily: 'sans-serif', padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', overflowX: 'hidden', width: '100%' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .vira-root { padding: 1rem 0.75rem; }
        @media (min-width: 640px) { .vira-root { padding: 1.5rem; } }
        @media (min-width: 1024px) { .vira-root { padding: 2rem 2.5rem; } }
        @media (max-width: 639px) {
          .vira-hud { flex-wrap: wrap !important; gap: 0.5rem !important; justify-content: flex-end !important; min-width: 0 !important; }
          .vira-hud .vira-badge { flex: 1 1 100% !important; min-width: 0 !important; }
          .vira-card { flex-direction: column !important; align-items: stretch !important; gap: 0.75rem !important; width: 100% !important; box-sizing: border-box !important; }
          .vira-card .vira-inspect { width: 100% !important; min-width: 0 !important; }
          .vira-search-form { flex-direction: column !important; align-items: stretch !important; gap: 0.75rem !important; }
          .vira-search-input { width: 100% !important; min-width: 0 !important; }
          .vira-search-btn { width: 100% !important; min-width: 0 !important; }
          .vira-modal { margin: 1rem !important; max-width: calc(100% - 2rem) !important; }
          [data-vira-modal-grid="1"] { grid-template-columns: 1fr !important; }
        }
        @media (min-width: 1024px) {
          [data-vira-modal-grid="1"] { grid-template-columns: 1fr 1fr !important; }
        }
      ` }} />

      {/* Matte Black & Lime Header */}
      <header className="vira-header" style={{ background: '#0d0d14', border: '1px solid #1e293b', borderLeft: '6px solid #C5F432', borderRadius: '1rem', padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', boxShadow: '0 20px 40px rgba(0,0,0,0.6)', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#C5F432', boxShadow: '0 0 15px #C5F432' }}></div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 900, fontFamily: 'monospace', letterSpacing: '0.05em', color: '#f8fafc' }}>
                VIRA INTELLIGENCE
              </h1>
              <span style={{ fontSize: '0.6rem', padding: '0.15rem 0.5rem', background: '#121826', border: '1px solid #1e293b', color: '#C5F432', borderRadius: '4px', fontFamily: 'monospace' }}>
                CORE v2.4
              </span>
            </div>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.65rem', fontFamily: 'monospace', color: '#64748b', letterSpacing: '0.2em' }}>
              MATTE BLACK & LIME TELEMETRY DECK
            </p>
          </div>
        </div>

        {/* HUD Metrics & Disconnect Button */}
        <div className="vira-hud" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <div className="vira-badge" style={{ background: '#08080c', border: '1px solid #1e293b', borderRadius: '8px', padding: '0.5rem 0.75rem', textAlign: 'center', flex: '1 1 120px', minWidth: '0' }}>
            <div style={{ fontSize: '0.5rem', fontFamily: 'monospace', color: '#64748b', whiteSpace: 'nowrap' }}>RPM</div>
            <div style={{ fontSize: '0.9rem', fontFamily: 'monospace', fontWeight: 700, color: '#C5F432' }}>{rpm}</div>
          </div>
          <div className="vira-badge" style={{ background: '#08080c', border: '1px solid #1e293b', borderRadius: '8px', padding: '0.5rem 0.75rem', textAlign: 'center', flex: '1 1 120px', minWidth: '0' }}>
            <div style={{ fontSize: '0.5rem', fontFamily: 'monospace', color: '#64748b', whiteSpace: 'nowrap' }}>OIL TEMP</div>
            <div style={{ fontSize: '0.9rem', fontFamily: 'monospace', fontWeight: 700, color: '#C5F432' }}>{temp}°C</div>
          </div>
          <div className="vira-badge" style={{ background: '#08080c', border: '1px solid #1e293b', borderRadius: '8px', padding: '0.5rem 0.75rem', textAlign: 'center', flex: '1 1 120px', minWidth: '0' }}>
            <div style={{ fontSize: '0.5rem', fontFamily: 'monospace', color: '#64748b', whiteSpace: 'nowrap' }}>PRESS</div>
            <div style={{ fontSize: '0.9rem', fontFamily: 'monospace', fontWeight: 700, color: '#4ade80' }}>{pressure} BAR</div>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="vira-disconnect"
            style={{ height: '42px', padding: '0 1rem', background: '#121826', border: '1px solid #1e293b', color: '#94a3b8', borderRadius: '8px', fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#08080c'; e.currentTarget.style.borderColor = '#C5F432'; e.currentTarget.style.background = '#C5F432'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#1e293b'; e.currentTarget.style.background = '#121826'; }}
          >
            DISCONNECT
          </button>
        </div>
      </header>

      {/* Main Pit-Wall Deck */}
      <main style={{ flex: 1, background: '#0d0d14', border: '1px solid #1e293b', borderRadius: '1rem', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', boxShadow: '0 20px 40px rgba(0,0,0,0.6)', overflowX: 'hidden', width: '100%', boxSizing: 'border-box' }}>

        {/* Search Query Console with Fully Visible Button */}
        <div style={{ background: '#08080c', border: '1px solid #1e293b', borderRadius: '0.75rem', padding: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.7rem', fontFamily: 'monospace', color: '#64748b', letterSpacing: '0.15em', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
            // Chassis & ECU Catalog Query Terminal
          </label>
          <form className="vira-search-form" onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 280px', minWidth: '0' }}>
              <span style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)', fontFamily: 'monospace', fontSize: '0.75rem', color: '#475569' }}>SEARCH://</span>
              <input
                type="text"
                placeholder="Enter model name, chassis series, or catalog keyword (e.g., Alto, Swift)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="vira-search-input"
                style={{ width: '100%', background: '#0b0d14', border: '1px solid #1e293b', borderRadius: '0.5rem', padding: '0.9rem 1rem 0.9rem 6.5rem', color: '#f8fafc', fontFamily: 'monospace', fontSize: '0.85rem', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }}
                onFocus={(e) => { e.target.style.borderColor = '#0ea5e9'; }}
                onBlur={(e) => { e.target.style.borderColor = '#1e293b'; }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="vira-search-btn"
              style={{ height: '46px', background: '#C5F432', color: '#08080c', border: '1px solid #C5F432', borderRadius: '0.5rem', padding: '0 1.5rem', fontFamily: 'monospace', fontWeight: 900, fontSize: '0.8rem', cursor: 'pointer', letterSpacing: '0.1em', boxShadow: '0 0 20px rgba(197,244,50,0.4)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {loading ? 'SEARCHING...' : 'EXECUTE QUERY'}
            </button>
          </form>
        </div>

        {/* Results Matrix Stream */}
        {results.length === 0 ? (
          <div style={{ flex: 1, border: '1px dashed #1e293b', borderRadius: '0.75rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem', background: '#08080c', minHeight: '350px', gap: '1rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#0d0d14', border: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', fontSize: '0.85rem', color: '#64748b' }}>00</div>
            <p style={{ color: '#64748b', fontFamily: 'monospace', fontSize: '0.75rem', letterSpacing: '0.2em', margin: 0, textTransform: 'uppercase' }}>
              No telemetry records initialized. Execute query above to load database stream.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {results.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedVariantId(item.id)}
                className="vira-card"
                style={{ background: '#08080c', border: '1px solid #1e293b', borderRadius: '0.75rem', padding: '1.25rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', transition: 'all 0.2s ease', width: '100%', boxSizing: 'border-box' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#C5F432';
                  e.currentTarget.style.background = '#0d0d14';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1e293b';
                  e.currentTarget.style.background = '#08080c';
                }}
              >
                <div style={{ flex: '1 1 auto', minWidth: '0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontFamily: 'monospace', fontWeight: 800, color: '#f8fafc', letterSpacing: '0.02em' }}>
                      {item.name || item.model_name || 'Unknown Model'}
                    </h3>
                    <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', background: '#0d0d14', border: '1px solid #1e293b', color: '#C5F432', borderRadius: '4px', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      ID: {item.id}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.75rem', fontFamily: 'monospace', color: '#94a3b8', flexWrap: 'wrap' }}>
                    <span>TRIM: <strong style={{ color: '#f8fafc' }}>{item.trim_level || 'N/A'}</strong></span>
                    <span>YEAR RANGE: <strong style={{ color: '#f8fafc' }}>{item.start_year} - {item.end_year || 'PRESENT'}</strong></span>
                    <span>FUEL/TRANS: <strong style={{ color: '#f8fafc' }}>{item.fuel_type} / {item.transmission_type}</strong></span>
                  </div>
                </div>
                <span className="vira-inspect" style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#C5F432', background: 'rgba(197, 244, 50, 0.15)', border: '1px solid rgba(197, 244, 50, 0.3)', padding: '0.6rem 1.25rem', borderRadius: '6px', letterSpacing: '0.1em', fontWeight: 700, whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                  INSPECT TELEMETRY →
                </span>
              </div>
            ))}
          </div>
        )}

      </main>

      {selectedVariantId !== null && (
        <VehicleDetailModal 
          variantId={selectedVariantId} 
          onClose={() => setSelectedVariantId(null)} 
        />
      )}

    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
