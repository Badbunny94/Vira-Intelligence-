import { getStatement } from '../client';

export interface SavedVehicle {
  id: number;
  registration_number: string | null;
  vin: string | null;
  variant_id: number;
  engine_id: number | null;
  nickname: string | null;
  current_odometer_km: number;
  purchase_date: string | null;
  purchase_odometer_km: number | null;
  color: string | null;
  insurance_expiry: string | null;
  pollution_expiry: string | null;
  notes: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface SavedVehicleInput {
  registration_number?: string | null;
  vin?: string | null;
  variant_id: number;
  engine_id?: number | null;
  nickname?: string | null;
  current_odometer_km?: number;
  purchase_date?: string | null;
  purchase_odometer_km?: number | null;
  color?: string | null;
  insurance_expiry?: string | null;
  pollution_expiry?: string | null;
  notes?: string | null;
}

export interface SavedVehicleWithDetails extends SavedVehicle {
  variant_name: string;
  model_name: string;
  manufacturer_name: string;
  fuel_type: string;
  transmission_type: string;
  engine_code: string | null;
  generation_name: string;
}

const selectAll = getStatement(`
  SELECT sv.*, v.name as variant_name, m.name as model_name, man.name as manufacturer_name,
         v.fuel_type, v.transmission_type, e.code as engine_code, g.name as generation_name
  FROM saved_vehicles sv
  JOIN variants v ON sv.variant_id = v.id
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  LEFT JOIN engines e ON sv.engine_id = e.id
  WHERE sv.is_active = 1
  ORDER BY sv.nickname, man.name, m.name, v.name
`);
const selectById = getStatement(`
  SELECT sv.*, v.name as variant_name, m.name as model_name, man.name as manufacturer_name,
         v.fuel_type, v.transmission_type, e.code as engine_code, g.name as generation_name
  FROM saved_vehicles sv
  JOIN variants v ON sv.variant_id = v.id
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  LEFT JOIN engines e ON sv.engine_id = e.id
  WHERE sv.id = ?
`);
const selectByRegistration = getStatement(`
  SELECT sv.*, v.name as variant_name, m.name as model_name, man.name as manufacturer_name,
         v.fuel_type, v.transmission_type, e.code as engine_code, g.name as generation_name
  FROM saved_vehicles sv
  JOIN variants v ON sv.variant_id = v.id
  JOIN generations g ON v.generation_id = g.id
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  LEFT JOIN engines e ON sv.engine_id = e.id
  WHERE sv.registration_number = ?
`);
const insertStmt = getStatement(`
  INSERT INTO saved_vehicles (
    registration_number, vin, variant_id, engine_id, nickname, current_odometer_km,
    purchase_date, purchase_odometer_km, color, insurance_expiry, pollution_expiry, notes
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE saved_vehicles SET
    registration_number = ?, vin = ?, variant_id = ?, engine_id = ?, nickname = ?,
    current_odometer_km = ?, purchase_date = ?, purchase_odometer_km = ?, color = ?,
    insurance_expiry = ?, pollution_expiry = ?, notes = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('UPDATE saved_vehicles SET is_active = 0, updated_at = datetime(\'now\') WHERE id = ?');
const hardDeleteStmt = getStatement('DELETE FROM saved_vehicles WHERE id = ?');

export function getAllSavedVehicles(): SavedVehicleWithDetails[] {
  return selectAll.all() as SavedVehicleWithDetails[];
}

export function getSavedVehicleById(id: number): SavedVehicleWithDetails | null {
  return selectById.get(id) as SavedVehicleWithDetails | null;
}

export function getSavedVehicleByRegistration(regNumber: string): SavedVehicleWithDetails | null {
  return selectByRegistration.get(regNumber) as SavedVehicleWithDetails | null;
}

export function createSavedVehicle(input: SavedVehicleInput): SavedVehicleWithDetails {
  const result = insertStmt.run(
    input.registration_number ?? null,
    input.vin ?? null,
    input.variant_id,
    input.engine_id ?? null,
    input.nickname ?? null,
    input.current_odometer_km ?? 0,
    input.purchase_date ?? null,
    input.purchase_odometer_km ?? null,
    input.color ?? null,
    input.insurance_expiry ?? null,
    input.pollution_expiry ?? null,
    input.notes ?? null
  );
  return selectById.get(result.lastInsertRowid) as SavedVehicleWithDetails;
}

export function updateSavedVehicle(id: number, input: Partial<SavedVehicleInput>): SavedVehicleWithDetails | null {
  const existing = getSavedVehicleById(id);
  if (!existing) return null;

  const updated = {
    registration_number: input.registration_number ?? existing.registration_number,
    vin: input.vin ?? existing.vin,
    variant_id: input.variant_id ?? existing.variant_id,
    engine_id: input.engine_id ?? existing.engine_id,
    nickname: input.nickname ?? existing.nickname,
    current_odometer_km: input.current_odometer_km ?? existing.current_odometer_km,
    purchase_date: input.purchase_date ?? existing.purchase_date,
    purchase_odometer_km: input.purchase_odometer_km ?? existing.purchase_odometer_km,
    color: input.color ?? existing.color,
    insurance_expiry: input.insurance_expiry ?? existing.insurance_expiry,
    pollution_expiry: input.pollution_expiry ?? existing.pollution_expiry,
    notes: input.notes ?? existing.notes,
  };

  updateStmt.run(
    updated.registration_number, updated.vin, updated.variant_id, updated.engine_id, updated.nickname,
    updated.current_odometer_km, updated.purchase_date, updated.purchase_odometer_km, updated.color,
    updated.insurance_expiry, updated.pollution_expiry, updated.notes, id
  );
  return getSavedVehicleById(id);
}

export function softDeleteSavedVehicle(id: number): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function hardDeleteSavedVehicle(id: number): boolean {
  const result = hardDeleteStmt.run(id);
  return result.changes > 0;
}

export function searchSavedVehicles(query: string): SavedVehicleWithDetails[] {
  const stmt = getStatement(`
    SELECT sv.*, v.name as variant_name, m.name as model_name, man.name as manufacturer_name,
           v.fuel_type, v.transmission_type, e.code as engine_code, g.name as generation_name
    FROM saved_vehicles sv
    JOIN variants v ON sv.variant_id = v.id
    JOIN generations g ON v.generation_id = g.id
    JOIN models m ON g.model_id = m.id
    JOIN manufacturers man ON m.manufacturer_id = man.id
    LEFT JOIN engines e ON sv.engine_id = e.id
    WHERE sv.is_active = 1 AND (
      sv.nickname LIKE ? OR sv.registration_number LIKE ? OR man.name LIKE ? OR m.name LIKE ?
    )
    ORDER BY sv.nickname, man.name, m.name, v.name
    LIMIT 20
  `);
  return stmt.all(`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`) as SavedVehicleWithDetails[];
}