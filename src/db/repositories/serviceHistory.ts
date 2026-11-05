import { getDatabase, getStatement } from '../client.js';

export interface ServiceRecord {
  id: number;
  saved_vehicle_id: number;
  service_date: string;
  odometer_km: number;
  service_type: string;
  workshop_name: string | null;
  workshop_contact: string | null;
  total_cost: number | null;
  description: string | null;
  next_service_due_km: number | null;
  next_service_due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceRecordInput {
  saved_vehicle_id: number;
  service_date: string;
  odometer_km: number;
  service_type: string;
  workshop_name?: string | null;
  workshop_contact?: string | null;
  total_cost?: number | null;
  description?: string | null;
  next_service_due_km?: number | null;
  next_service_due_date?: string | null;
}

export interface ServiceRecordWithParts extends ServiceRecord {
  parts: Array<{
    id: number;
    part_id: number;
    part_name: string;
    quantity: number;
    unit_cost: number | null;
    total_cost: number | null;
    notes: string | null;
  }>;
}

const SERVICE_TYPES = ['basic', 'periodic', 'major', 'repair', 'inspection'] as const;

const selectAll = getStatement(`
  SELECT sr.*, sv.nickname as vehicle_nickname, sv.registration_number
  FROM service_records sr
  JOIN saved_vehicles sv ON sr.saved_vehicle_id = sv.id
  ORDER BY sr.service_date DESC
`);
const selectById = getStatement(`
  SELECT sr.*, sv.nickname as vehicle_nickname, sv.registration_number
  FROM service_records sr
  JOIN saved_vehicles sv ON sr.saved_vehicle_id = sv.id
  WHERE sr.id = ?
`);
const selectByVehicle = getStatement(`
  SELECT sr.*, sv.nickname as vehicle_nickname, sv.registration_number
  FROM service_records sr
  JOIN saved_vehicles sv ON sr.saved_vehicle_id = sv.id
  WHERE sr.saved_vehicle_id = ?
  ORDER BY sr.service_date DESC
`);
const insertStmt = getStatement(`
  INSERT INTO service_records (
    saved_vehicle_id, service_date, odometer_km, service_type, workshop_name,
    workshop_contact, total_cost, description, next_service_due_km, next_service_due_date
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE service_records SET
    service_date = ?, odometer_km = ?, service_type = ?, workshop_name = ?,
    workshop_contact = ?, total_cost = ?, description = ?,
    next_service_due_km = ?, next_service_due_date = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM service_records WHERE id = ?');

const partsSelect = getStatement(`
  SELECT srp.*, p.name as part_name
  FROM service_record_parts srp
  JOIN parts p ON srp.part_id = p.id
  WHERE srp.service_record_id = ?
  ORDER BY p.name
`);

const partsInsert = getStatement(`
  INSERT INTO service_record_parts (service_record_id, part_id, quantity, unit_cost, total_cost, notes)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const partsDelete = getStatement('DELETE FROM service_record_parts WHERE service_record_id = ? AND part_id = ?');
const partsDeleteByRecord = getStatement('DELETE FROM service_record_parts WHERE service_record_id = ?');

export function getAllServiceRecords(): ServiceRecordWithParts[] {
  return selectAll.all().map((row: any) => ({
    ...row,
    parts: partsSelect.all(row.id),
  })) as ServiceRecordWithParts[];
}

export function getServiceRecordById(id: number): ServiceRecordWithParts | null {
  const row = selectById.get(id);
  if (!row) return null;
  return { ...row, parts: partsSelect.all(id) } as ServiceRecordWithParts;
}

export function getServiceRecordsByVehicle(savedVehicleId: number): ServiceRecordWithParts[] {
  return selectByVehicle.all(savedVehicleId).map((row: any) => ({
    ...row,
    parts: partsSelect.all(row.id),
  })) as ServiceRecordWithParts[];
}

export function createServiceRecord(input: ServiceRecordInput): ServiceRecordWithParts {
  const result = insertStmt.run(
    input.saved_vehicle_id,
    input.service_date,
    input.odometer_km,
    input.service_type,
    input.workshop_name ?? null,
    input.workshop_contact ?? null,
    input.total_cost ?? null,
    input.description ?? null,
    input.next_service_due_km ?? null,
    input.next_service_due_date ?? null
  );
  return getServiceRecordById(result.lastInsertRowid)!;
}

export function updateServiceRecord(id: number, input: Partial<ServiceRecordInput>): ServiceRecordWithParts | null {
  const existing = getServiceRecordById(id);
  if (!existing) return null;

  const updated = {
    service_date: input.service_date ?? existing.service_date,
    odometer_km: input.odometer_km ?? existing.odometer_km,
    service_type: input.service_type ?? existing.service_type,
    workshop_name: input.workshop_name ?? existing.workshop_name,
    workshop_contact: input.workshop_contact ?? existing.workshop_contact,
    total_cost: input.total_cost ?? existing.total_cost,
    description: input.description ?? existing.description,
    next_service_due_km: input.next_service_due_km ?? existing.next_service_due_km,
    next_service_due_date: input.next_service_due_date ?? existing.next_service_due_date,
  };

  updateStmt.run(
    updated.service_date, updated.odometer_km, updated.service_type, updated.workshop_name,
    updated.workshop_contact, updated.total_cost, updated.description,
    updated.next_service_due_km, updated.next_service_due_date, id
  );
  return getServiceRecordById(id);
}

export function deleteServiceRecord(id: number): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function addServiceRecordPart(
  serviceRecordId: number,
  partId: number,
  quantity = 1,
  unitCost: number | null = null,
  totalCost: number | null = null,
  notes: string | null = null
): boolean {
  try {
    partsInsert.run(serviceRecordId, partId, quantity, unitCost, totalCost, notes);
    return true;
  } catch {
    return false;
  }
}

export function removeServiceRecordPart(serviceRecordId: number, partId: number): boolean {
  const result = partsDelete.run(serviceRecordId, partId);
  return result.changes > 0;
}

export function getServiceTypes(): string[] {
  return [...SERVICE_TYPES];
}