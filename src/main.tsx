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

  // Workshop app states
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);

 useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
    console.log("Auth state changed! User object:", currentUser);
    setUser(currentUser);
    setLoadingUser(false);
  });
  return () => unsubscribe();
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
     const res = await fetch(`/api/vehicles?query=${encodeURIComponent(query)}`)
      const data = await res.json();
      setResults(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loadingUser) {
    return <div style={{ color: '#fff', textAlign: 'center', marginTop: '20rem' }}>Loading session...</div>;
  }

  // If not logged in, show login screen
  if (!user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0f172a' }}>
        <form onSubmit={handleLogin} style={{ background: '#1e293b', padding: '2rem', borderRadius: '0.5rem', width: '300px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ color: '#38bdf8', textAlign: 'center', margin: '0 0 1rem 0' }}>Workshop Login</h2>
          <input 
            type="email" 
            placeholder="Email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: '0.75rem', borderRadius: '0.25rem', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: '0.75rem', borderRadius: '0.25rem', background: '#0f172a', border: '1px solid #334155', color: '#fff' }}
          />
          <button type="submit" style={{ padding: '0.75rem', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '0.25rem', fontWeight: 'bold', cursor: 'pointer' }}>
            Sign In
          </button>
        </form>
      </div>
    );
  }

    // Once logged in, show your full workshop app
   return (
    <div style={{ background: '#090d16', minHeight: '100vh', color: '#f8fafc', padding: '2rem 2.5rem', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Enterprise Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', borderBottom: '1px solid #1e293b', paddingBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '12px', height: '12px', background: '#0284c7', borderRadius: '50%', boxShadow: '0 0 12px rgba(2, 132, 199, 0.6)' }} />
          <div>
            <h1 style={{ color: '#f8fafc', margin: 0, fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Vira Intelligence</h1>
            <p style={{ color: '#64748b', margin: '0.15rem 0 0 0', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Diagnostics & Telemetry Core v2.4</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.75rem', background: '#0f172a', color: '#38bdf8', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #1e293b', fontWeight: 600 }}>
            SECURE ACTIVE
          </span>
          <button onClick={() => signOut(auth)} style={{ padding: '0.5rem 1rem', background: '#1e293b', color: '#ef4444', border: '1px solid #334155', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8125rem', transition: 'all 0.2s' }}>
            Logout
          </button>
        </div>
      </div>

      {/* Search Input Control */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem' }}>
        <input
          type="text"
          placeholder="Enter model name, chassis series, or catalog keyword (e.g., Alto, Swift)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: '0.875rem 1.25rem', background: '#0f172a', border: '1px solid #1e293b', borderRadius: '0.5rem', color: '#fff', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s' }}
          onFocus={(e) => e.target.style.borderColor = '#0284c7'}
          onBlur={(e) => e.target.style.borderColor = '#1e293b'}
        />
        <button type="submit" style={{ padding: '0.875rem 2rem', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.2)' }}>
          {loading ? 'Processing...' : 'Execute Search'}
        </button>
      </form>



           <div>
        {results.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '4rem', padding: '3rem', background: '#0b0f19', border: '1px dashed #1e293b', borderRadius: '0.75rem' }}>
            <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem', fontWeight: 500 }}>No records matched or loaded yet. Type a search query above to fetch data.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {results.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedVariantId(item.id)}
                style={{
                  background: 'linear-gradient(135deg, #0f172a 0%, #090d16 100%)',
                  padding: '1.25rem 1.5rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #1e293b',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#0284c7';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1e293b';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <h3 style={{ color: '#f8fafc', margin: 0, fontSize: '1.1rem', fontWeight: 600, letterSpacing: '-0.01em' }}>{item.name}</h3>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.6rem', background: '#1e293b', color: '#38bdf8', borderRadius: '9999px', border: '1px solid #334155' }}>
                    ID: {item.id}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
                  <span>Trim Level: <strong style={{ color: '#e2e8f0' }}>{item.trim_level || 'N/A'}</strong></span>
                  <span>•</span>
                  <span>Year Range: <strong style={{ color: '#e2e8f0' }}>{item.start_year} - {item.end_year || 'Present'}</strong></span>
                  <span>•</span>
                  <span>Fuel/Trans: <strong style={{ color: '#e2e8f0' }}>{item.fuel_type} / {item.transmission_type}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>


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
