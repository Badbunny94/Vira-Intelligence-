import { getDatabase, getStatement } from '../client.js';

export interface Variant {
  id: number;
  generation_id: number;
  name: string;
  trim_level: string | null;
  fuel_type: string;
  transmission_type: string;
  drive_type: string;
  start_year: number;
  end_year: number | null;
  created_at: string;
  updated_at: string;
}

export interface VariantInput {
  generation_id: number;
  name: string;
  trim_level?: string | null;
  fuel_type: string;
  transmission_type: string;
  drive_type?: string;
  start_year: number;
  end_year?: number | null;
}

export interface VariantWithDetails extends Variant {
  generation_name: string;
  model_name: string;
  manufacturer_name: string;
  model_id: number;
  manufacturer_id: number;
}

const selectAll = getStatement(`
  SELECT v.*, g.name as generation_name, m.name as model_name, man.name as manufacturer_name,
         m.id as model_id, man.id as manufacturer_id
  FROM variants v
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  ORDER BY man.name, m.name, g.start_year, v.name
`);
const selectById = getStatement(`
  SELECT v.*, g.name as generation_name, m.name as model_name, man.name as manufacturer_name,
         m.id as model_id, man.id as manufacturer_id
  FROM variants v
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE v.id = ?
`);
const selectByGeneration = getStatement(`
  SELECT v.*, g.name as generation_name, m.name as model_name, man.name as manufacturer_name,
         m.id as model_id, man.id as manufacturer_id
  FROM variants v
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE v.generation_id = ?
  ORDER BY v.name
`);
const selectByModel = getStatement(`
  SELECT v.*, g.name as generation_name, m.name as model_name, man.name as manufacturer_name,
         m.id as model_id, man.id as manufacturer_id
  FROM variants v
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE m.id = ?
  ORDER BY g.start_year, v.name
`);
const selectByFuelAndTransmission = getStatement(`
  SELECT v.*, g.name as generation_name, m.name as model_name, man.name as manufacturer_name,
         m.id as model_id, man.id as manufacturer_id
  FROM variants v
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE v.fuel_type = ? AND v.transmission_type = ?
  ORDER BY man.name, m.name, g.start_year, v.name
`);
const insertStmt = getStatement(`
  INSERT INTO variants (generation_id, name, trim_level, fuel_type, transmission_type, drive_type, start_year, end_year)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE variants SET name = ?, trim_level = ?, fuel_type = ?, transmission_type = ?, drive_type = ?, start_year = ?, end_year = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM variants WHERE id = ?');

export function getAllVariants(): VariantWithDetails[] {
  return selectAll.all() as VariantWithDetails[];
}

export function getVariantById(id: number): VariantWithDetails | null {
  return selectById.get(id) as VariantWithDetails | null;
}

export function getVariantsByGeneration(generationId: number): VariantWithDetails[] {
  return selectByGeneration.all(generationId) as VariantWithDetails[];
}

export function getVariantsByModel(modelId: number): VariantWithDetails[] {
  return selectByModel.all(modelId) as VariantWithDetails[];
}

export function getVariantsByFuelAndTransmission(fuelType: string, transmissionType: string): VariantWithDetails[] {
  return selectByFuelAndTransmission.all(fuelType, transmissionType) as VariantWithDetails[];
}

export function createVariant(input: VariantInput): Variant {
  const result = insertStmt.run(
    input.generation_id,
    input.name,
    input.trim_level ?? null,
    input.fuel_type,
    input.transmission_type,
    input.drive_type ?? 'fwd',
    input.start_year,
    input.end_year ?? null
  );
  return selectById.get(result.lastInsertRowid) as Variant;
}

export function updateVariant(id: number, input: Partial<VariantInput>): Variant | null {
  const existing = getVariantById(id);
  if (!existing) return null;

  const updated = {
    name: input.name ?? existing.name,
    trim_level: input.trim_level ?? existing.trim_level,
    fuel_type: input.fuel_type ?? existing.fuel_type,
    transmission_type: input.transmission_type ?? existing.transmission_type,
    drive_type: input.drive_type ?? existing.drive_type,
    start_year: input.start_year ?? existing.start_year,
    end_year: input.end_year ?? existing.end_year,
  };

  updateStmt.run(
    updated.name,
    updated.trim_level,
    updated.fuel_type,
    updated.transmission_type,
    updated.drive_type,
    updated.start_year,
    updated.end_year,
    id
  );
  return getVariantById(id);
}

export function deleteVariant(id: number): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function searchVariants(query: string): VariantWithDetails[] {
  const stmt = getStatement(`
    SELECT v.*, g.name as generation_name, m.name as model_name, man.name as manufacturer_name,
           m.id as model_id, man.id as manufacturer_id
    FROM variants v
    JOIN generations g ON v.generation_id = g.id
    JOIN models m ON g.model_id = m.id
    JOIN manufacturers man ON m.manufacturer_id = man.id
    WHERE v.name LIKE ? OR m.name LIKE ? OR man.name LIKE ?
    ORDER BY man.name, m.name, g.start_year, v.name
    LIMIT 30
  `);
  return stmt.all(`%${query}%`, `%${query}%`, `%${query}%`) as VariantWithDetails[];
}