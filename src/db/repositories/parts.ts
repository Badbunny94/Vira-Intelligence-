import { getDatabase, getStatement } from '../client.js';

export interface Part {
  id: number;
  name: string;
  category: string;
  subcategory: string | null;
  brand: string | null;
  oem_part_number: string | null;
  aftermarket_numbers: string | null; // JSON array
  description: string | null;
  specifications: string | null; // JSON
  position: string | null;
  quantity_per_vehicle: number;
  unit: string;
  oem_or_aftermarket: string | null;
  compatibility_notes: string | null;
  source: string;
  verified: number;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PartInput {
  name: string;
  category: string;
  subcategory?: string | null;
  brand?: string | null;
  oem_part_number?: string | null;
  aftermarket_numbers?: string[] | null;
  description?: string | null;
  specifications?: Record<string, any> | null;
  position?: string | null;
  quantity_per_vehicle?: number;
  unit?: string;
  oem_or_aftermarket?: string | null;
  compatibility_notes?: string | null;
  source?: string;
  verified?: boolean;
}

export interface PartWithCompatibility extends Part {
  compatibility: Array<{
    variant_id: number | null;
    variant_name: string | null;
    engine_id: number | null;
    engine_code: string | null;
    generation_id: number | null;
    generation_name: string | null;
    model_id: number | null;
    model_name: string | null;
    manufacturer_id: number | null;
    manufacturer_name: string | null;
    start_year: number | null;
    end_year: number | null;
    fitment_type: string;
    confidence: number;
  }>;
}

const CATEGORIES = [
  'routine_service',
  'engine',
  'braking',
  'suspension',
  'electrical',
  'clutch_transmission',
  'cooling',
  'ac',
  'exhaust',
  'fuel',
  'body',
] as const;

const SUBCATEGORIES: Record<string, string[]> = {
  routine_service: ['oil_filter', 'air_filter', 'cabin_filter', 'fuel_filter', 'engine_oil', 'coolant', 'brake_fluid', 'transmission_oil', 'spark_plug', 'diesel_filter'],
  engine: ['timing_belt', 'timing_chain', 'auxiliary_belt', 'tensioner', 'pulley', 'water_pump', 'thermostat', 'gasket', 'seal', 'engine_mount', 'sensor', 'injector', 'ignition_coil', 'bearing', 'piston'],
  braking: ['brake_pad_front', 'brake_pad_rear', 'brake_shoe', 'brake_disc_front', 'brake_disc_rear', 'brake_drum', 'brake_cylinder', 'caliper', 'master_cylinder', 'abs_sensor'],
  suspension: ['shock_absorber_front', 'shock_absorber_rear', 'strut', 'control_arm', 'ball_joint', 'tie_rod_end', 'bush', 'wheel_bearing', 'steering_component'],
  electrical: ['battery', 'alternator', 'starter_motor', 'fuse', 'relay', 'sensor', 'lamp', 'bulb', 'wiring'],
  clutch_transmission: ['clutch_disc', 'pressure_plate', 'release_bearing', 'flywheel', 'gearbox_oil', 'cv_joint', 'drive_shaft'],
  cooling: ['radiator', 'radiator_cap', 'hose', 'fan', 'water_pump', 'thermostat', 'expansion_tank'],
  ac: ['compressor', 'condenser', 'evaporator', 'expansion_valve', 'receiver_drier', 'ac_filter', 'refrigerant'],
  exhaust: ['muffler', 'catalytic_converter', 'exhaust_pipe', 'flex_pipe', 'gasket', 'hanger'],
  fuel: ['fuel_pump', 'fuel_filter', 'fuel_injector', 'fuel_rail', 'pressure_regulator', 'fuel_tank'],
  body: ['bumper', 'fender', 'door', 'mirror', 'headlight', 'taillight', 'grille', 'bonnet', 'boot_lid'],
};

const selectAll = getStatement('SELECT * FROM parts ORDER BY category, subcategory, name');
const selectById = getStatement('SELECT * FROM parts WHERE id = ?');
const selectByCategory = getStatement('SELECT * FROM parts WHERE category = ? ORDER BY subcategory, name');
const selectBySubcategory = getStatement('SELECT * FROM parts WHERE subcategory = ? ORDER BY name');
const selectByOemNumber = getStatement('SELECT * FROM parts WHERE oem_part_number = ?');
const insertStmt = getStatement(`
  INSERT INTO parts (
    name, category, subcategory, brand, oem_part_number, aftermarket_numbers,
    description, specifications, position, quantity_per_vehicle, unit,
    oem_or_aftermarket, compatibility_notes, source, verified
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE parts SET
    name = ?, category = ?, subcategory = ?, brand = ?, oem_part_number = ?, aftermarket_numbers = ?,
    description = ?, specifications = ?, position = ?, quantity_per_vehicle = ?, unit = ?,
    oem_or_aftermarket = ?, compatibility_notes = ?, source = ?, verified = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM parts WHERE id = ?');

const compatSelect = getStatement(`
  SELECT pc.*, v.name as variant_name, e.code as engine_code, g.name as generation_name,
         m.name as model_name, man.name as manufacturer_name
  FROM part_compatibility pc
  LEFT JOIN variants v ON pc.variant_id = v.id
  LEFT JOIN engines e ON pc.engine_id = e.id
  LEFT JOIN generations g ON pc.generation_id = g.id
  LEFT JOIN models m ON pc.model_id = m.id
  LEFT JOIN manufacturers man ON pc.manufacturer_id = man.id
  WHERE pc.part_id = ?
  ORDER BY man.name, m.name, g.start_year, v.name
`);

const compatInsert = getStatement(`
  INSERT INTO part_compatibility (
    part_id, variant_id, engine_id, generation_id, model_id, manufacturer_id,
    start_year, end_year, fitment_type, confidence, notes, source, verified
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const compatDelete = getStatement('DELETE FROM part_compatibility WHERE part_id = ? AND variant_id = ? AND engine_id = ?');
const compatDeleteByPart = getStatement('DELETE FROM part_compatibility WHERE part_id = ?');

export function getAllParts(): Part[] {
  return selectAll.all() as Part[];
}

export function getPartById(id: number): Part | null {
  return selectById.get(id) as Part | null;
}

export function getPartsByCategory(category: string): Part[] {
  return selectByCategory.all(category) as Part[];
}

export function getPartsBySubcategory(subcategory: string): Part[] {
  return selectBySubcategory.all(subcategory) as Part[];
}

export function getPartByOemNumber(oemNumber: string): Part | null {
  return selectByOemNumber.get(oemNumber) as Part | null;
}

export function getPartWithCompatibility(id: number): PartWithCompatibility | null {
  const part = getPartById(id);
  if (!part) return null;
  const compat = compatSelect.all(id) as PartWithCompatibility['compatibility'];
  return { ...part, compatibility: compat };
}

export function createPart(input: PartInput): Part {
  const result = insertStmt.run(
    input.name,
    input.category,
    input.subcategory ?? null,
    input.brand ?? null,
    input.oem_part_number ?? null,
    input.aftermarket_numbers ? JSON.stringify(input.aftermarket_numbers) : null,
    input.description ?? null,
    input.specifications ? JSON.stringify(input.specifications) : null,
    input.position ?? null,
    input.quantity_per_vehicle ?? 1,
    input.unit ?? 'pcs',
    input.oem_or_aftermarket ?? null,
    input.compatibility_notes ?? null,
    input.source ?? 'sample',
    input.verified ? 1 : 0
  );
  return selectById.get(result.lastInsertRowid) as Part;
}

export function updatePart(id: number, input: Partial<PartInput>): Part | null {
  const existing = getPartById(id);
  if (!existing) return null;

  const updated: PartInput = {
    name: input.name ?? existing.name,
    category: input.category ?? existing.category,
    subcategory: input.subcategory ?? existing.subcategory,
    brand: input.brand ?? existing.brand,
    oem_part_number: input.oem_part_number ?? existing.oem_part_number,
    aftermarket_numbers: input.aftermarket_numbers ?? (existing.aftermarket_numbers ? JSON.parse(existing.aftermarket_numbers) : null),
    description: input.description ?? existing.description,
    specifications: input.specifications ?? (existing.specifications ? JSON.parse(existing.specifications) : null),
    position: input.position ?? existing.position,
    quantity_per_vehicle: input.quantity_per_vehicle ?? existing.quantity_per_vehicle,
    unit: input.unit ?? existing.unit,
    oem_or_aftermarket: input.oem_or_aftermarket ?? existing.oem_or_aftermarket,
    compatibility_notes: input.compatibility_notes ?? existing.compatibility_notes,
    source: input.source ?? existing.source,
    verified: input.verified ?? (existing.verified === 1),
  };

  updateStmt.run(
    updated.name, updated.category, updated.subcategory, updated.brand, updated.oem_part_number,
    updated.aftermarket_numbers ? JSON.stringify(updated.aftermarket_numbers) : null,
    updated.description, updated.specifications ? JSON.stringify(updated.specifications) : null,
    updated.position, updated.quantity_per_vehicle, updated.unit,
    updated.oem_or_aftermarket, updated.compatibility_notes, updated.source, updated.verified ? 1 : 0, id
  );
  return getPartById(id);
}

export function deletePart(id: number): boolean {
  compatDeleteByPart.run(id);
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function addPartCompatibility(
  partId: number,
  opts: {
    variant_id?: number | null;
    engine_id?: number | null;
    generation_id?: number | null;
    model_id?: number | null;
    manufacturer_id?: number | null;
    start_year?: number | null;
    end_year?: number | null;
    fitment_type?: string;
    confidence?: number;
    notes?: string | null;
    source?: string;
    verified?: boolean;
  }
): boolean {
  try {
    compatInsert.run(
      partId,
      opts.variant_id ?? null,
      opts.engine_id ?? null,
      opts.generation_id ?? null,
      opts.model_id ?? null,
      opts.manufacturer_id ?? null,
      opts.start_year ?? null,
      opts.end_year ?? null,
      opts.fitment_type ?? 'exact',
      opts.confidence ?? 80,
      opts.notes ?? null,
      opts.source ?? 'sample',
      opts.verified ? 1 : 0
    );
    return true;
  } catch {
    return false;
  }
}

export function removePartCompatibility(partId: number, variantId: number | null, engineId: number | null): boolean {
  const result = compatDelete.run(partId, variantId ?? null, engineId ?? null);
  return result.changes > 0;
}

export function getPartCompatibilities(partId: number) {
  return compatSelect.all(partId);
}

export function searchParts(query: string, category?: string): Part[] {
  let sql = `
    SELECT * FROM parts
    WHERE (name LIKE ? OR oem_part_number LIKE ? OR brand LIKE ? OR description LIKE ?)
  `;
  const params: any[] = [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`];

  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }

  sql += ' ORDER BY category, subcategory, name LIMIT 50';

  const stmt = getStatement(sql);
  return stmt.all(...params) as Part[];
}

export function getCategories(): string[] {
  return [...CATEGORIES];
}

export function getSubcategories(category: string): string[] {
  return SUBCATEGORIES[category] || [];
}

export function getAllSubcategories(): Record<string, string[]> {
  return { ...SUBCATEGORIES };
}