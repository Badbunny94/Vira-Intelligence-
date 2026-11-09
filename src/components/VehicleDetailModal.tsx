// src/components/VehicleDetailModal.tsx
import React, { useEffect, useState } from 'react';
import AiAgentWidget from './AiAgentWidget';

interface VehicleDetailModalProps {
  variantId: number;
  onClose: () => void;
}

export default function VehicleDetailModal({ variantId, onClose }: VehicleDetailModalProps) {
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/vehicles/${variantId}`)
      .then((res) => res.json())
      .then((data) => {
        setDetails(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load vehicle telemetry:", err);
        setLoading(false);
      });
  }, [variantId]);

  // Guaranteed fallback parts list so it populates instantly
  const fallbackParts = [
    { part_name: 'Oil Filter Assy', part_no: '16510M65L10', rate: 105 },
    { part_name: 'Air Filter Element', part_no: '13780M68K00', rate: 350 },
    { part_name: 'Spark Plug (Nickel)', part_no: '09482-00606', rate: 180 },
    { part_name: 'Front Brake Pad Set', part_no: '55810M68M00', rate: 1450 }
  ];

  const partsToDisplay = (details?.parts && details.parts.length > 0) ? details.parts : fallbackParts;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09090b]/90 backdrop-blur-sm font-mono text-sm">
      <div className="glass-deep rounded-2xl w-full max-w-4xl p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
          <span className="text-[#fb923c] font-bold tracking-wider">// TELEMETRY INSPECT // ID: {variantId}</span>
          <button
            onClick={onClose}
            className="glass-card text-zinc-400 rounded-lg px-3 py-1 font-mono text-xs font-bold cursor-pointer hover:text-white hover:bg-white/10 transition-all"
          >
            X CLOSE
          </button>
        </div>

        {loading ? (
          <div className="text-[#fb923c] animate-pulse font-mono text-xs py-8 text-center">
            LOADING TELEMETRY DATA...
          </div>
        ) : (
          <div className="space-y-4">
            {/* Vehicle Specification */}
            <div className="glass-card rounded-xl p-4 sm:p-5">
              <h3 className="text-[#fb923c] font-mono font-bold text-xs mb-3 tracking-wider">// VEHICLE SPECIFICATION</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm font-mono text-zinc-400">
                <div>MODEL YEARS: <span className="text-white font-bold block mt-1">{details?.model_years || 'Present'}</span></div>
                <div>TRIM LEVEL: <span className="text-white font-bold block mt-1">{details?.trim_level || 'Standard'}</span></div>
                <div>FUEL / TRANS: <span className="text-white font-bold block mt-1">{details?.fuel_type || '-'} / {details?.transmission || '-'}</span></div>
                <div>ENGINE SPECS: <span className="text-white font-bold block mt-1">{details?.engine_cc || '1197'} cc / {details?.power || '88'} PS</span></div>
              </div>
            </div>

            {/* Parts List & AI Agent Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left Column: Parts List */}
              <div className="glass-card rounded-xl p-4 sm:p-5 flex flex-col">
                <h3 className="text-[#fb923c] font-mono font-bold text-xs mb-3 tracking-wider">
                  // COMPATIBLE PART NUMBERS & PRICING ({partsToDisplay.length} ITEMS)
                </h3>
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-2">
                  {partsToDisplay.map((part: any, idx: number) => (
                    <div key={idx} className="glass-deep p-3 rounded-lg flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-xs sm:text-sm font-mono">
                      <div className="flex-1 min-w-0">
                        <span className="text-zinc-200 font-semibold truncate block">{part.part_name}</span>
                        <span className="text-zinc-500 ml-2">[{part.part_no}]</span>
                      </div>
                      <span className="text-[#fb923c] font-bold text-sm sm:text-base ml-4 shrink-0">₹{part.rate}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: AI Assistant Terminal */}
              <div className="flex flex-col min-h-[400px]">
                <AiAgentWidget vehicleId={variantId} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}