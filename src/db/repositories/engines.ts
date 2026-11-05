import {  getStatement } from '../client';

export interface Engine {
  id: number;
  code: string;
  family: string | null;
  manufacturer: string;
  displacement_cc: number;
  configuration: string;
  cylinders: number;
  valves_per_cylinder: number;
  aspiration: string;
  fuel_system: string;
  max_power_ps: number | null;
  max_power_rpm: number | null;
  max_torque_nm: number | null;
  max_torque_rpm: number | null;
  compression_ratio: number | null;
  bore_mm: number | null;
  stroke_mm: number | null;
  block_material: string | null;
  head_material: string | null;
  timing_drive: string | null;
  timing_interval_km: number | null;
  oil_capacity_l: number | null;
  oil_specification: string | null;
  coolant_capacity_l: number | null;
  coolant_specification: string | null;
  spark_plug_type: string | null;
  spark_plug_gap_mm: number | null;
  glow_plug_type: string | null;
  emission_standard: string | null;
  start_year: number | null;
  end_year: number | null;
  notes: string | null;
  source: string;
  verified: number;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EngineInput {
  code: string;
  family?: string | null;
  manufacturer: string;
  displacement_cc: number;
  configuration: string;
  cylinders: number;
  valves_per_cylinder?: number;
  aspiration: string;
  fuel_system: string;
  max_power_ps?: number | null;
  max_power_rpm?: number | null;
  max_torque_nm?: number | null;
  max_torque_rpm?: number | null;
  compression_ratio?: number | null;
  bore_mm?: number | null;
  stroke_mm?: number | null;
  block_material?: string | null;
  head_material?: string | null;
  timing_drive?: string | null;
  timing_interval_km?: number | null;
  oil_capacity_l?: number | null;
  oil_specification?: string | null;
  coolant_capacity_l?: number | null;
  coolant_specification?: string | null;
  spark_plug_type?: string | null;
  spark_plug_gap_mm?: number | null;
  glow_plug_type?: string | null;
  emission_standard?: string | null;
  start_year?: number | null;
  end_year?: number | null;
  notes?: string | null;
  source?: string;
  verified?: boolean;
}

export interface EngineWithFitments extends Engine {
  fitments: Array<{
    variant_id: number;
    variant_name: string;
    model_name: string;
    manufacturer_name: string;
    fuel_type: string;
    transmission_type: string;
    is_primary: number;
  }>;
}

const selectAll = getStatement('SELECT * FROM engines ORDER BY manufacturer, code');
const selectById = getStatement('SELECT * FROM engines WHERE id = ?');
const selectByCode = getStatement('SELECT * FROM engines WHERE code = ?');
const selectByFamily = getStatement('SELECT * FROM engines WHERE family = ? ORDER BY code');
const selectByManufacturer = getStatement('SELECT * FROM engines WHERE manufacturer = ? ORDER BY code');
const selectWithFitments = getStatement(`
  SELECT e.*,
         json_group_array(
           json_object(
             'variant_id', v.id,
             'variant_name', v.name,
             'model_name', m.name,
             'manufacturer_name', man.name,
             'fuel_type', v.fuel_type,
             'transmission_type', v.transmission_type,
             'is_primary', ef.is_primary
           )
         ) as fitments_json
  FROM engines e
  LEFT JOIN engine_fitments ef ON e.id = ef.engine_id
  LEFT JOIN variants v ON ef.variant_id = v.id
  LEFT JOIN generations g ON v.generation_id = g.id
  LEFT JOIN models m ON g.model_id = m.id
  LEFT JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE e.id = ?
  GROUP BY e.id
`);
const insertStmt = getStatement(`
  INSERT INTO engines (
    code, family, manufacturer, displacement_cc, configuration, cylinders, valves_per_cylinder,
    aspiration, fuel_system, max_power_ps, max_power_rpm, max_torque_nm, max_torque_rpm,
    compression_ratio, bore_mm, stroke_mm, block_material, head_material, timing_drive,
    timing_interval_km, oil_capacity_l, oil_specification, coolant_capacity_l, coolant_specification,
    spark_plug_type, spark_plug_gap_mm, glow_plug_type, emission_standard, start_year, end_year,
    notes, source, verified
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE engines SET
    code = ?, family = ?, manufacturer = ?, displacement_cc = ?, configuration = ?, cylinders = ?,
    valves_per_cylinder = ?, aspiration = ?, fuel_system = ?, max_power_ps = ?, max_power_rpm = ?,
    max_torque_nm = ?, max_torque_rpm = ?, compression_ratio = ?, bore_mm = ?, stroke_mm = ?,
    block_material = ?, head_material = ?, timing_drive = ?, timing_interval_km = ?,
    oil_capacity_l = ?, oil_specification = ?, coolant_capacity_l = ?, coolant_specification = ?,
    spark_plug_type = ?, spark_plug_gap_mm = ?, glow_plug_type = ?, emission_standard = ?,
    start_year = ?, end_year = ?, notes = ?, source = ?, verified = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM engines WHERE id = ?');

const fitmentSelect = getStatement(`
  SELECT ef.*, v.name as variant_name, m.name as model_name, man.name as manufacturer_name,
         v.fuel_type, v.transmission_type
  FROM engine_fitments ef
  JOIN variants v ON ef.variant_id = v.id
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE ef.engine_id = ?
  ORDER BY man.name, m.name, v.name
`);

const fitmentInsert = getStatement(`
  INSERT INTO engine_fitments (engine_id, variant_id, is_primary, notes, source, verified)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const fitmentDelete = getStatement('DELETE FROM engine_fitments WHERE engine_id = ? AND variant_id = ?');

export function getAllEngines(): Engine[] {
  return selectAll.all() as Engine[];
}

export function getEngineById(id: number): Engine | null {
  return selectById.get(id) as Engine | null;
}

export function getEngineByCode(code: string): Engine | null {
  return selectByCode.get(code) as Engine | null;
}

export function getEnginesByFamily(family: string): Engine[] {
  return selectByFamily.all(family) as Engine[];
}

export function getEnginesByManufacturer(manufacturer: string): Engine[] {
  return selectByManufacturer.all(manufacturer) as Engine[];
}

export function getEngineWithFitments(id: number): EngineWithFitments | null {
  const row = selectWithFitments.get(id) as any;
  if (!row) return null;
  const fitments = row.fitments_json ? JSON.parse(row.fitments_json).filter((f: any) => f.variant_id) : [];
  return { ...row, fitments };
}

export function createEngine(input: EngineInput): Engine {
  const result = insertStmt.run(
    input.code,
    input.family ?? null,
    input.manufacturer,
    input.displacement_cc,
    input.configuration,
    input.cylinders,
    input.valves_per_cylinder ?? 4,
    input.aspiration,
    input.fuel_system,
    input.max_power_ps ?? null,
    input.max_power_rpm ?? null,
    input.max_torque_nm ?? null,
    input.max_torque_rpm ?? null,
    input.compression_ratio ?? null,
    input.bore_mm ?? null,
    input.stroke_mm ?? null,
    input.block_material ?? null,
    input.head_material ?? null,
    input.timing_drive ?? null,
    input.timing_interval_km ?? null,
    input.oil_capacity_l ?? null,
    input.oil_specification ?? null,
    input.coolant_capacity_l ?? null,
    input.coolant_specification ?? null,
    input.spark_plug_type ?? null,
    input.spark_plug_gap_mm ?? null,
    input.glow_plug_type ?? null,
    input.emission_standard ?? null,
    input.start_year ?? null,
    input.end_year ?? null,
    input.notes ?? null,
    input.source ?? 'sample',
    input.verified ? 1 : 0
  );
  return selectById.get(result.lastInsertRowid) as Engine;
}

export function updateEngine(id: number, input: Partial<EngineInput>): Engine | null {
  const existing = getEngineById(id);
  if (!existing) return null;

  const updated: EngineInput = {
    code: input.code ?? existing.code,
    family: input.family ?? existing.family,
    manufacturer: input.manufacturer ?? existing.manufacturer,
    displacement_cc: input.displacement_cc ?? existing.displacement_cc,
    configuration: input.configuration ?? existing.configuration,
    cylinders: input.cylinders ?? existing.cylinders,
    valves_per_cylinder: input.valves_per_cylinder ?? existing.valves_per_cylinder,
    aspiration: input.aspiration ?? existing.aspiration,
    fuel_system: input.fuel_system ?? existing.fuel_system,
    max_power_ps: input.max_power_ps ?? existing.max_power_ps,
    max_power_rpm: input.max_power_rpm ?? existing.max_power_rpm,
    max_torque_nm: input.max_torque_nm ?? existing.max_torque_nm,
    max_torque_rpm: input.max_torque_rpm ?? existing.max_torque_rpm,
    compression_ratio: input.compression_ratio ?? existing.compression_ratio,
    bore_mm: input.bore_mm ?? existing.bore_mm,
    stroke_mm: input.stroke_mm ?? existing.stroke_mm,
    block_material: input.block_material ?? existing.block_material,
    head_material: input.head_material ?? existing.head_material,
    timing_drive: input.timing_drive ?? existing.timing_drive,
    timing_interval_km: input.timing_interval_km ?? existing.timing_interval_km,
    oil_capacity_l: input.oil_capacity_l ?? existing.oil_capacity_l,
    oil_specification: input.oil_specification ?? existing.oil_specification,
    coolant_capacity_l: input.coolant_capacity_l ?? existing.coolant_capacity_l,
    coolant_specification: input.coolant_specification ?? existing.coolant_specification,
    spark_plug_type: input.spark_plug_type ?? existing.spark_plug_type,
    spark_plug_gap_mm: input.spark_plug_gap_mm ?? existing.spark_plug_gap_mm,
    glow_plug_type: input.glow_plug_type ?? existing.glow_plug_type,
    emission_standard: input.emission_standard ?? existing.emission_standard,
    start_year: input.start_year ?? existing.start_year,
    end_year: input.end_year ?? existing.end_year,
    notes: input.notes ?? existing.notes,
    source: input.source ?? existing.source,
    verified: input.verified ?? (existing.verified === 1),
  };

  updateStmt.run(
    updated.code, updated.family, updated.manufacturer, updated.displacement_cc, updated.configuration,
    updated.cylinders, updated.valves_per_cylinder, updated.aspiration, updated.fuel_system,
    updated.max_power_ps, updated.max_power_rpm, updated.max_torque_nm, updated.max_torque_rpm,
    updated.compression_ratio, updated.bore_mm, updated.stroke_mm, updated.block_material,
    updated.head_material, updated.timing_drive, updated.timing_interval_km, updated.oil_capacity_l,
    updated.oil_specification, updated.coolant_capacity_l, updated.coolant_specification,
    updated.spark_plug_type, updated.spark_plug_gap_mm, updated.glow_plug_type,
    updated.emission_standard, updated.start_year, updated.end_year, updated.notes,
    updated.source, updated.verified ? 1 : 0, id
  );
  return getEngineById(id);
}

export function deleteEngine(id: number): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function addEngineFitment(engineId: number, variantId: number, isPrimary = true, notes = '', source = 'sample', verified = false): boolean {
  try {
    fitmentInsert.run(engineId, variantId, isPrimary ? 1 : 0, notes, source, verified ? 1 : 0);
    return true;
  } catch {
    return false;
  }
}

export function removeEngineFitment(engineId: number, variantId: number): boolean {
  const result = fitmentDelete.run(engineId, variantId);
  return result.changes > 0;
}

export function getEngineFitments(engineId: number) {
  return fitmentSelect.all(engineId);
}

export function searchEngines(query: string): Engine[] {
  const stmt = getStatement(`
    SELECT * FROM engines
    WHERE code LIKE ? OR family LIKE ? OR manufacturer LIKE ?
    ORDER BY manufacturer, code
    LIMIT 30
  `);
  return stmt.all(`%${query}%`, `%${query}%`, `%${query}%`) as Engine[];
}