import { Router } from 'express';
import { getDatabase } from '../../db/client.js';

const router = Router();

// GET /api/search?q=...&limit=...&brand=...&model=...&series=...&engine_family=...&engine_capacity_min=...&engine_capacity_max=...&engine_code=...&fuel_type=...&transmission_type=...&year_min=...&year_max=...
// Universal Google-like search across manufacturers, models, engines, and parts with advanced filtering
router.get('/', (req, res) => {
  const q = String(req.query.q ?? '').trim();
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const series = req.query.series ? String(req.query.series).trim() : '';
  const engineCapacityMin = req.query.engine_capacity_min ? Number(req.query.engine_capacity_min) : null;
  const engineCapacityMax = req.query.engine_capacity_max ? Number(req.query.engine_capacity_max) : null;
  const fuelType = req.query.fuel_type ? String(req.query.fuel_type).trim() : '';
  const transmissionType = req.query.transmission_type ? String(req.query.transmission_type).trim() : '';
  const manufacturer = req.query.brand ? String(req.query.brand).trim() : '';
  const model = req.query.model ? String(req.query.model).trim() : '';
  const engineFamily = req.query.engine_family ? String(req.query.engine_family).trim() : '';
  const engineCode = req.query.engine_code ? String(req.query.engine_code).trim() : '';
  const yearMin = req.query.year_min ? Number(req.query.year_min) : null;
  const yearMax = req.query.year_max ? Number(req.query.year_max) : null;

  if (!q && !series && !engineCapacityMin && !engineCapacityMax && !fuelType && !transmissionType && !manufacturer && !model && !engineFamily && !engineCode && !yearMin && !yearMax) {
    return res.json({ data: [], query: q, total: 0, filters: { series, engine_capacity_min: engineCapacityMin, engine_capacity_max: engineCapacityMax, fuel_type: fuelType, transmission_type: transmissionType, manufacturer, model, engine_family: engineFamily, engine_code: engineCode, year_min: yearMin, year_max: yearMax } });
  }

  const db = getDatabase();
  const like = `%${q}%`;
  const results: any[] = [];

  try {
    // Build dynamic WHERE clauses for vehicle search
    const whereClauses: string[] = [];
    const params: any[] = [];

    if (q) {
      whereClauses.push('(man.name LIKE ? OR m.name LIKE ? OR g.name LIKE ? OR v.name LIKE ? OR v.series LIKE ? OR p.name LIKE ? OR p.oem_part_number LIKE ? OR p.brand LIKE ? OR e.code LIKE ? OR e.family LIKE ?)');
      params.push(like, like, like, like, like, like, like, like, like, like, like);
    }

    if (manufacturer) {
      whereClauses.push('man.name LIKE ?');
      params.push(`%${manufacturer}%`);
    }

    if (model) {
      whereClauses.push('m.name LIKE ?');
      params.push(`%${model}%`);
    }

    if (series) {
      whereClauses.push('v.series = ?');
      params.push(series);
    }

    if (engineFamily) {
      whereClauses.push('e.family LIKE ?');
      params.push(`%${engineFamily}%`);
    }

    if (engineCode) {
      whereClauses.push('e.code LIKE ?');
      params.push(`%${engineCode}%`);
    }

    if (fuelType) {
      whereClauses.push('v.fuel_type = ?');
      params.push(fuelType);
    }

    if (transmissionType) {
      whereClauses.push('v.transmission_type = ?');
      params.push(transmissionType);
    }

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // 1. Search vehicles (manufacturer + model + generation + variant) with filters
    // Build vehicle-specific WHERE clauses (no parts/engine table references)
    const vehicleWhereClauses: string[] = [];
    const vehicleParams: any[] = [];

    if (q) {
      // Only search vehicle/variant tables, not parts or engines
      vehicleWhereClauses.push('(man.name LIKE ? OR m.name LIKE ? OR g.name LIKE ? OR v.name LIKE ? OR v.series LIKE ?)');
      vehicleParams.push(like, like, like, like, like);
    }
    if (manufacturer) {
      vehicleWhereClauses.push('man.name LIKE ?');
      vehicleParams.push(`%${manufacturer}%`);
    }
    if (model) {
      vehicleWhereClauses.push('m.name LIKE ?');
      vehicleParams.push(`%${model}%`);
    }
    if (series) {
      vehicleWhereClauses.push('v.series = ?');
      vehicleParams.push(series);
    }
    if (engineFamily) {
      vehicleWhereClauses.push('e.family LIKE ?');
      vehicleParams.push(`%${engineFamily}%`);
    }
    if (engineCode) {
      vehicleWhereClauses.push('e.code LIKE ?');
      vehicleParams.push(`%${engineCode}%`);
    }
    if (fuelType) {
      vehicleWhereClauses.push('v.fuel_type = ?');
      vehicleParams.push(fuelType);
    }
    if (transmissionType) {
      vehicleWhereClauses.push('v.transmission_type = ?');
      vehicleParams.push(transmissionType);
    }

    const vehicleWhereSQL = vehicleWhereClauses.length > 0 ? `WHERE ${vehicleWhereClauses.join(' AND ')}` : '';

    const vehicles = db.prepare(`
      SELECT DISTINCT
        v.id as variant_id,
        v.name as variant_name,
        v.trim_level,
        v.series,
        v.fuel_type,
        v.transmission_type,
        v.drive_type,
        v.start_year,
        v.end_year,
        m.name as model_name,
        man.name as manufacturer_name,
        g.name as generation_name,
        g.code as generation_code,
        e.displacement_cc,
        e.max_power_ps,
        e.code as engine_code,
        e.family as engine_family,
        'vehicle' as result_type
      FROM variants v
      JOIN generations g ON v.generation_id = g.id
      JOIN models m ON g.model_id = m.id
      JOIN manufacturers man ON m.manufacturer_id = man.id
      LEFT JOIN engine_fitments ef ON v.id = ef.variant_id AND ef.is_primary = 1
      LEFT JOIN engines e ON ef.engine_id = e.id
      ${vehicleWhereSQL}
      ORDER BY man.name ASC, m.name ASC, v.name ASC
      LIMIT 30
    `).all(...vehicleParams);

    for (const v of vehicles) {
      // Apply engine capacity filters in JS since we join after WHERE
      if (engineCapacityMin && v.displacement_cc && Number(v.displacement_cc) < engineCapacityMin) continue;
      if (engineCapacityMax && v.displacement_cc && Number(v.displacement_cc) > engineCapacityMax) continue;

      // Apply production year range filters
      if (yearMin && v.start_year && Number(v.start_year) > yearMin) continue;
      if (yearMax && v.end_year && Number(v.end_year) < yearMax) continue;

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
      // Find which vehicles this part fits with compatibility status
      const compat = db.prepare(`
        SELECT DISTINCT v.id as variant_id, v.name as variant_name, v.series,
               m.name as model_name, man.name as manufacturer_name,
               pc.fitment_note, pc.confidence_level, pc.fitment_type
        FROM part_compatibility pc
        JOIN variants v ON pc.variant_id = v.id
        JOIN generations g ON v.generation_id = g.id
        JOIN models m ON g.model_id = m.id
        JOIN manufacturers man ON m.manufacturer_id = man.id
        WHERE pc.part_id = ?
        LIMIT 5
      `).all(p.id);

      // Determine compatibility status: Verified if fitment_type='exact' or 'verified' and confidence_level is 'verified' or numeric >= 80
      const isVerified = compat.length > 0 && compat.every((c: any) => {
        const fitmentOk = c.fitment_type === 'exact' || c.fitment_type === 'verified';
        const confidenceVal = c.confidence_level;
        const confidenceOk = confidenceVal === 'verified' ||
          (confidenceVal !== null && confidenceVal !== undefined && !isNaN(Number(confidenceVal)) && Number(confidenceVal) >= 80);
        return fitmentOk && confidenceOk;
      });

      results.push({
        ...p,
        fits: compat,
        compatibility_status: isVerified ? 'Verified' : (compat.length > 0 ? 'Incompatibility Flagged' : 'No Fitment Data'),
        compatibility_confidence: compat.length > 0 ? Math.max(...compat.map((c: any) => Number(c.confidence_level) || 0)) : 0,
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
        SELECT DISTINCT v.id as variant_id, v.name as variant_name, v.series,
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
      // Apply engine capacity filters
      if (engineCapacityMin && engCc < engineCapacityMin) continue;
      if (engineCapacityMax && engCc > engineCapacityMax) continue;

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
      filters: {
        series,
        engine_capacity_min: engineCapacityMin,
        engine_capacity_max: engineCapacityMax,
        fuel_type: fuelType,
        transmission_type: transmissionType,
        manufacturer,
        model,
        engine_family: engineFamily,
        engine_code: engineCode,
        year_min: yearMin,
        year_max: yearMax,
      },
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed', details: (err as Error).message });
  }
});

export default router;