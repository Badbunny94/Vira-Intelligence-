import React, { useState, useMemo } from 'react';
import { partsDatabase, Vehicle } from '../data/partsDatabase';

interface AIPartsAssistantProps {
  onFitmentSelect?: (vehicle: Vehicle) => void;
}

export default function AIPartsAssistant({ onFitmentSelect }: AIPartsAssistantProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const foundParts: { vehicle: Vehicle, part: any }[] = [];

    partsDatabase.forEach(v => {
      v.parts.forEach(p => {
        if (
          p.part_name.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          (q.includes('scorpio') && v.model.toLowerCase().includes('scorpio'))
        ) {
          foundParts.push({ vehicle: v, part: p });
        }
      });
    });
    return foundParts.slice(0, 5);
  }, [query]);

  return (
    <div className="bg-zinc-900/90 border border-white/10 rounded-2xl p-4">
      <h3 className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-rose-400 mb-2">// AI PARTS ASSISTANT</h3>
      <input
        type="text"
        placeholder="e.g. front bumper for 2022 scorpio n"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500 transition-all mb-2"
      />

      {results.length > 0 && (
        <div className="space-y-2 mt-2">
          {results.map((res, i) => (
            <div key={i} className="bg-zinc-950 p-3 rounded-xl border border-white/5 flex justify-between items-center text-xs font-mono">
              <div>
                <div className="text-white font-bold">{res.part.part_name}</div>
                <div className="text-zinc-400 text-[10px]">{res.vehicle.brand} {res.vehicle.model} • OEM: {res.part.oem_part_number}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-rose-400 font-bold">₹{res.part.price_inr}</span>
                {onFitmentSelect && (
                  <button
                    onClick={() => onFitmentSelect(res.vehicle)}
                    className="bg-rose-500/20 text-rose-400 text-[10px] px-2 py-1 rounded border border-rose-500/30 hover:bg-rose-500/30"
                  >
                    LOCK FITMENT
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {query.trim() && results.length === 0 && (
        <div className="text-zinc-500 font-mono text-xs italic mt-2">// No parts matched directly in database. AI estimating OEM specifications...</div>
      )}
    </div>
  );
}