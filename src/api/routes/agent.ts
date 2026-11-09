import express from 'express';
import { z } from 'zod';
import { getDatabase } from '../../db/client.js';

const router = express.Router();

const agentRequestSchema = z.object({
  prompt: z.string().min(1).max(500),
  vehicleId: z.number().int().positive().optional(),
});

function buildSearchTerms(prompt: string): string[] {
  const lower = prompt.toLowerCase();
  const terms = lower
    .split(/[\s,]+/)
    .filter(t => t.length > 2)
    .slice(0, 8);
  return terms;
}

function extractPartCategoryTerms(prompt: string): string[] {
  const lower = prompt.toLowerCase();
  const categoryMap: [string, string[]][] = [
    ['oil filter', ['oil', 'filter']],
    ['air filter', ['air', 'filter']],
    ['fuel filter', ['fuel', 'filter']],
    ['cabin filter', ['cabin', 'filter']],
    ['brake pad', ['brake', 'pad']],
    ['brake disc', ['brake', 'disc']],
    ['brake rotor', ['brake', 'rotor']],
    ['brake caliper', ['brake', 'caliper']],
    ['spark plug', ['spark', 'plug']],
    ['ignition coil', ['ignition', 'coil']],
    ['glow plug', ['glow', 'plug']],
    ['shock absorber', ['shock', 'absorber']],
    ['strut', ['strut']],
    ['spring', ['spring']],
    ['control arm', ['control', 'arm']],
    ['battery', ['battery']],
    ['alternator', ['alternator']],
    ['starter motor', ['starter', 'motor']],
    ['timing belt', ['timing', 'belt']],
    ['timing chain', ['timing', 'chain']],
    ['water pump', ['water', 'pump']],
    ['radiator', ['radiator']],
    ['thermostat', ['thermostat']],
    ['coolant hose', ['coolant', 'hose']],
    ['clutch', ['clutch']],
    ['flywheel', ['flywheel']],
    ['release bearing', ['release', 'bearing']],
    ['transmission', ['transmission']],
    ['gearbox', ['gearbox']],
    ['cv joint', ['cv', 'joint']],
    ['drive shaft', ['drive', 'shaft']],
    ['exhaust', ['exhaust']],
    ['muffler', ['muffler']],
    ['catalytic converter', ['catalytic', 'converter']],
    ['ac compressor', ['ac', 'compressor']],
    ['condenser', ['condenser']],
    ['evaporator', ['evaporator']],
    ['wiper blade', ['wiper', 'blade']],
    ['headlight', ['headlight']],
    ['taillight', ['taillight']],
    ['bulb', ['bulb']],
    ['sensor', ['sensor']],
    ['ecu', ['ecu']],
    ['module', ['module']],
    ['relay', ['relay']],
    ['fuse', ['fuse']],
  ];
  for (const [phrase, terms] of categoryMap) {
    if (lower.includes(phrase)) return terms;
  }
  return [];
}

function buildSuggestions(prompt: string, vehicleId?: number): string[] {
  const suggestions: string[] = [];
  const lower = prompt.toLowerCase();

  if (lower.includes('oil')) {
    suggestions.push('Try "oil filter" or "engine oil"');
    if (vehicleId) {
      suggestions.push('Check if the vehicle has a compatible oil filter in the parts catalogue');
    }
  }
  if (lower.includes('filter')) {
    suggestions.push('Try "air filter", "oil filter", or "cabin filter"');
  }
  if (lower.includes('brake')) {
    suggestions.push('Try "brake pads", "brake discs", or "brake caliper"');
  }
  if (lower.includes('spark')) {
    suggestions.push('Try "spark plug" with the engine code');
  }
  if (lower.includes('battery')) {
    suggestions.push('Try "battery" or "battery charger"');
  }

  if (vehicleId && suggestions.length === 0) {
    suggestions.push(`No parts found for vehicle ID ${vehicleId}`);
    suggestions.push('Try a broader search or check part compatibility');
  }
  if (!vehicleId && suggestions.length === 0) {
    suggestions.push('Specify a vehicle ID for precise fitment');
    suggestions.push('Try different keywords');
  }

  return suggestions.slice(0, 3);
}

router.post('/', async (req, res) => {
  const parse = agentRequestSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({
      reply: '// DIAGNOSTIC REPORT: INVALID REQUEST',
      parts: [],
      suggestions: ['Provide a non-empty prompt (max 500 chars).'],
      error: parse.error.flatten(),
    });
  }

  const { prompt, vehicleId } = parse.data;
  const terms = buildSearchTerms(prompt);
  const categoryTerms = extractPartCategoryTerms(prompt);

  const db = getDatabase();

  try {
    let query = `
      SELECT
        p.id,
        p.name as part_name,
        p.category,
        p.subcategory,
        p.brand,
        p.oem_part_number,
        p.description,
        p.retail_price,
        p.unit,
        p.stock_quantity,
        pc.fitment_note,
        pc.confidence_level as fitment_confidence,
        v.name as variant_name,
        m.name as manufacturer_name,
        g.name as generation_name
      FROM parts p
      LEFT JOIN part_compatibility pc ON p.id = pc.part_id
      LEFT JOIN variants v ON pc.variant_id = v.id
      LEFT JOIN generations g ON v.generation_id = g.id
      LEFT JOIN models m ON g.model_id = m.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (vehicleId) {
      query += ` AND pc.variant_id = ?`;
      params.push(vehicleId);
    }

    if (terms.length > 0) {
      const likeConditions = terms.map(() => `(p.name LIKE ? OR p.category LIKE ? OR p.subcategory LIKE ? OR p.oem_part_number LIKE ? OR p.brand LIKE ?)`).join(' OR ');
      query += ` AND (${likeConditions})`;
      for (const term of terms) {
        const likeTerm = `%${term}%`;
        params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
      }
    }

    if (categoryTerms.length > 0) {
      const catConditions = categoryTerms.map(() => `(p.category LIKE ? OR p.subcategory LIKE ? OR p.name LIKE ? OR p.brand LIKE ?)`).join(' OR ');
      query += ` AND (${catConditions})`;
      for (const term of categoryTerms) {
        const likeTerm = `%${term}%`;
        params.push(likeTerm, likeTerm, likeTerm, likeTerm);
      }
    }

    query += ` ORDER BY pc.confidence_level DESC, p.name ASC LIMIT 20`;

    const rows = db.prepare(query).all(...params) as any[];

    if (rows.length === 0) {
      return res.json({
        reply: `// DIAGNOSTIC REPORT: NO MATCH FOUND`,
        parts: [],
        suggestions: buildSuggestions(prompt, vehicleId),
      });
    }

    const parts = rows.map(row => ({
      id: row.id,
      part_name: row.part_name,
      oem_part_number: row.oem_part_number,
      category: row.category,
      subcategory: row.subcategory,
      brand: row.brand,
      description: row.description,
      retail_price: row.retail_price ? Math.round(row.retail_price) : null,
      unit: row.unit,
      stock_quantity: row.stock_quantity,
      fitment_note: row.fitment_note,
      fitment_confidence: row.fitment_confidence,
      vehicle: row.variant_name ? `${row.manufacturer_name} ${row.generation_name} ${row.variant_name}` : undefined,
    }));

    const vehicleContext = vehicleId
      ? ` for vehicle ID ${vehicleId}`
      : '';

    const reply = `// DIAGNOSTIC REPORT: ${parts.length} match${parts.length !== 1 ? 'es' : ''} found${vehicleContext} for "${prompt}"`;

    return res.json({ reply, parts });
  } catch (err) {
    console.error('Agent query error:', err);
    return res.status(500).json({
      reply: '// DIAGNOSTIC REPORT: QUERY FAILURE',
      parts: [],
      suggestions: ['Database query failed. Please try again.'],
      error: (err as Error).message,
    });
  }
});

export default router;