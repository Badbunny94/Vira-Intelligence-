import { Router } from 'express';
import { getDatabase } from '../../db/client.js';

const router = Router();

// GET /api/search?q=...&limit=...
// Universal Google-like search across manufacturers, models, engines, and parts
router.get('/', (req, res) => {
  const q = String(req.query.q ?? '').trim();
  const limit = Math.min(Number(req.query.limit) || 20, 50);

  if (!q) {
    return res.json({ data: [], query: q, total: 0 });
  }

  const db = getDatabase();
  const like = `%${q}%`;
  const results: any[] = [];

  try {
    // 1. Search vehicles (manufacturer + model + generation + variant)
    const vehicles = db.prepare(`
      SELECT DISTINCT
        v.id as variant_id,
        v.name as variant_name,
        v.trim_level,
        v.fuel_type,
        v.transmission_type,
        v.start_year,
        v.end_year,
        m.name as model_name,
        man.name as manufacturer_name,
        g.name as generation_name,
        g.code as generation_code,
        e.displacement_cc,
        e.max_power_ps,
        'vehicle' as result_type
      FROM variants v
      JOIN generations g ON v.generation_id = g.id
      JOIN models m ON g.model_id = m.id
      JOIN manufacturers man ON m.manufacturer_id = man.id
      LEFT JOIN engine_fitments ef ON v.id = ef.variant_id AND ef.is_primary = 1
      LEFT JOIN engines e ON ef.engine_id = e.id
      WHERE man.name LIKE ? OR m.name LIKE ? OR g.name LIKE ? OR v.name LIKE ?
      ORDER BY man.name ASC, m.name ASC, v.name ASC
      LIMIT 30
    `).all(like, like, like, like);

    for (const v of vehicles) {
      // Get compatible parts for this variant
      const parts = db.prepare(`
        SELECT p.id, p.name as part_name, p.oem_part_number, p.category,
               p.brand, p.retail_price, p.unit, p.stock_quantity
        FROM parts p
        JOIN part_compatibility pc ON p.id = pc.part_id
        WHERE pc.variant_id = ?
        ORDER BY p.category, p.name
        LIMIT 10
      `).all(v.variant_id);

      const cc = v.displacement_cc ? Number(v.displacement_cc) : null;
      results.push({
        ...v,
        model_years: `${v.start_year}${v.end_year ? `–${v.end_year}` : '–Present'}`,
        engine_capacity_cc: cc,
        engine_capacity_l: cc ? (cc / 1000).toFixed(2) : null,
        parts: parts,
      });
    }

    // 2. Search parts directly (name, OEM number, brand)
    const parts = db.prepare(`
      SELECT p.id, p.name as part_name, p.oem_part_number, p.category,
             p.brand, p.retail_price, p.unit, p.stock_quantity,
             'part' as result_type
      FROM parts p
      WHERE p.name LIKE ? OR p.oem_part_number LIKE ? OR p.brand LIKE ? OR p.category LIKE ?
      ORDER BY p.name ASC
      LIMIT 30
    `).all(like, like, like, like);

    for (const p of parts) {
      // Find which vehicles this part fits
      const compat = db.prepare(`
        SELECT DISTINCT v.id as variant_id, v.name as variant_name,
               m.name as model_name, man.name as manufacturer_name
        FROM part_compatibility pc
        JOIN variants v ON pc.variant_id = v.id
        JOIN generations g ON v.generation_id = g.id
        JOIN models m ON g.model_id = m.id
        JOIN manufacturers man ON m.manufacturer_id = man.id
        WHERE pc.part_id = ?
        LIMIT 5
      `).all(p.id);

      results.push({
        ...p,
        fits: compat,
      });
    }

    // 3. Search engines (code, family, manufacturer)
    const engines = db.prepare(`
      SELECT e.id, e.code, e.family, e.manufacturer,
             e.displacement_cc, e.max_power_ps, e.aspiration, e.fuel_system,
             'engine' as result_type
      FROM engines e
      WHERE e.code LIKE ? OR e.family LIKE ? OR e.manufacturer LIKE ?
      ORDER BY e.manufacturer ASC, e.code ASC
      LIMIT 20
    `).all(like, like, like);

    for (const e of engines) {
      // Find vehicles using this engine
      const vehiclesUsing = db.prepare(`
        SELECT DISTINCT v.id as variant_id, v.name as variant_name,
               m.name as model_name, man.name as manufacturer_name
        FROM engine_fitments ef
        JOIN variants v ON ef.variant_id = v.id
        JOIN generations g ON v.generation_id = g.id
        JOIN models m ON g.model_id = m.id
        JOIN manufacturers man ON m.manufacturer_id = man.id
        WHERE ef.engine_id = ?
        LIMIT 5
      `).all(e.id);

      const engCc = Number(e.displacement_cc);
      results.push({
        ...e,
        engine_capacity_l: (engCc / 1000).toFixed(2),
        fits: vehiclesUsing,
      });
    }

    // Sort by relevance: exact matches first, then by type
    const qLower = q.toLowerCase();
    results.sort((a, b) => {
      const aName = (a.part_name || a.model_name || a.variant_name || a.code || '').toLowerCase();
      const bName = (b.part_name || b.model_name || b.variant_name || b.code || '').toLowerCase();
      const aExact = aName.startsWith(qLower) ? 0 : 1;
      const bExact = bName.startsWith(qLower) ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      return aName.localeCompare(bName);
    });

    res.json({
      data: results.slice(0, limit),
      query: q,
      total: results.length,
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed', details: (err as Error).message });
  }
});

export default router;