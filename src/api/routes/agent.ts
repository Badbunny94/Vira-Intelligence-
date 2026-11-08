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

function extractPartCategory(prompt: string): string | null {
  const lower = prompt.toLowerCase();
  const categories = [
    'oil filter', 'air filter', 'fuel filter', 'cabin filter',
    'brake pad', 'brake disc', 'brake rotor', 'brake caliper',
    'spark plug', 'ignition coil', 'glow plug',
    'shock absorber', 'strut', 'spring', 'control arm',
    'battery', 'alternator', 'starter motor',
    'timing belt', 'timing chain', 'water pump',
    'radiator', 'thermostat', 'coolant hose',
    'clutch', 'flywheel', 'release bearing',
    'transmission', 'gearbox', 'cv joint', 'drive shaft',
    'exhaust', 'muffler', 'catalytic converter',
    'ac compressor', 'condenser', 'evaporator',
    'wiper blade', 'headlight', 'taillight', 'bulb',
    'sensor', 'ecu', 'module', 'relay', 'fuse'
  ];
  for (const cat of categories) {
    if (lower.includes(cat)) return cat;
  }
  return null;
}

router.post('/', async (req, res) => {
  const parse = agentRequestSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'Invalid request', details: parse.error.flatten() });
  }

  const { prompt, vehicleId } = parse.data;
  const terms = buildSearchTerms(prompt);
  const category = extractPartCategory(prompt);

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
        pc.confidence as fitment_confidence,
        v.name as variant_name,
        m.name as manufacturer_name,
        g.name as generation_name
      FROM parts p
      LEFT JOIN part_compatibility pc ON p.id = pc.part_id
      LEFT JOIN variants v ON pc.variant_id = v.id
      LEFT JOIN models m ON v.generation_id = g.id AND g.model_id = m.id
      LEFT JOIN generations g ON v.generation_id = g.id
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

    if (category) {
      query += ` AND (p.category LIKE ? OR p.subcategory LIKE ?)`;
      params.push(`%${category}%`, `%${category}%`);
    }

    query += ` ORDER BY pc.confidence DESC, p.name ASC LIMIT 20`;

    const rows = db.prepare(query).all(...params) as any[];

    if (rows.length === 0) {
      return res.json({
        reply: vehicleId
          ? `No compatible parts found for this vehicle matching "${prompt}". Try a broader search or check part compatibility.`
          : `No parts found matching "${prompt}". Try different keywords or specify a vehicle for precise fitment.`,
        parts: [],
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

    const reply = `Found ${parts.length} compatible part${parts.length !== 1 ? 's' : ''}${vehicleContext} matching "${prompt}":`;

    return res.json({ reply, parts });
  } catch (err) {
    console.error('Agent query error:', err);
    return res.status(500).json({
      reply: 'Database query failed. Please try again.',
      parts: [],
    });
  }
});

export default router;