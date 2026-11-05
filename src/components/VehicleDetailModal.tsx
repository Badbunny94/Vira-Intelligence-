import React, { useEffect, useState } from 'react';

interface Part {
    id: number;
    oem_part_number: string;
    name: string;
    category: string;
    unit_cost?: number;
}

interface VariantDetail {
    id: number;
    name: string;
    fuel_type: string;
    transmission_type: string;
    start_year: number;
    end_year?: number;
    engines?: Array<{
        code: string;
        family: string;
        displacement_cc: number;
        max_power_ps: number;
    }>;
    parts?: Part[];
}

interface Props {
    variantId: number;
    onClose: () => void;
}

export default function VehicleDetailModal({ variantId, onClose }: Props) {
    const [data, setData] = useState<VariantDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/vehicles/${variantId}`)

            .then(res => res.json())
            .then(result => {
                setData(result);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to load vehicle variant details:", err);
                setLoading(false);
            });
    }, [variantId]);

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center text-white z-50">
                Loading vehicle specifications...
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl font-bold">
                    &times;
                </button>

                <div className="mb-6">
                    <span className="text-xs uppercase tracking-wider text-blue-400 font-semibold">Vehicle Specification</span>
                    <h2 className="text-2xl font-bold mt-1">{data.name}</h2>
                    <p className="text-slate-400 text-sm">Model Years: {data.start_year} - {data.end_year || 'Present'}</p>
                </div>

                {/* Engine & Specs Grid */}
                <div className="grid grid-cols-2 gap-4 bg-slate-800/60 p-4 rounded-lg mb-6 border border-slate-700/50">
                    <div>
                        <span className="text-xs text-slate-400 block">Fuel & Transmission</span>
                        <span className="font-medium text-emerald-400">{data.fuel_type} / {data.transmission_type}</span>
                    </div>
                    {data.engines && data.engines.length > 0 && (
                        <div>
                            <span className="text-xs text-slate-400 block">Engine Details</span>
                            <span className="font-medium text-amber-400">
                                {data.engines[0].family} ({data.engines[0].displacement_cc}cc - {data.engines[0].max_power_ps} PS)
                            </span>
                        </div>
                    )}
                </div>

                {/* Compatible Parts Section */}
                <div>
                    <h3 className="text-lg font-semibold mb-3 border-b border-slate-700 pb-2">Compatible Part Numbers</h3>
                    {data.parts && data.parts.length > 0 ? (
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {data.parts.map(part => (
                                <div key={part.id} className="flex justify-between items-center bg-slate-800 p-3 rounded border border-slate-700 text-sm">
                                    <div>
                                        <span className="font-mono text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/50 text-xs mr-2">
                                            {part.oem_part_number}
                                        </span>
                                        <span className="font-medium">{part.name}</span>
                                    </div>
                                    <span className="text-xs text-slate-400 bg-slate-700 px-2 py-1 rounded">{part.category}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-400 text-sm italic">No parts cataloged for this variant yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
