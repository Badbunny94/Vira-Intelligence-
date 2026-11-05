import { getDatabase, getStatement } from '../client.js';

export interface ServiceInterval {
  id: number;
  variant_id: number | null;
  engine_id: number | null;
  service_type: string;
  interval_km: number;
  interval_months: number | null;
  description: string | null;
  is_mandatory: number;
  source: string;
  verified: number;
  created_at: string;
}

export interface ServiceIntervalInput {
  variant_id?: number | null;
  engine_id?: number | null;
  service_type: string;
  interval_km: number;
  interval_months?: number | null;
  description?: string | null;
  is_mandatory?: boolean;
  source?: string;
  verified?: boolean;
}

export interface ServiceIntervalWithParts extends ServiceInterval {
  parts: Array<{
    part_id: number;
    part_name: string;
    part_category: string;
    quantity: number;
    is_mandatory: number;
    condition: string | null;
    notes: string | null;
    sort_order: number;
  }>;
}

const SERVICE_TYPES = ['basic', 'periodic', 'major', 'custom'] as const;

const selectAll = getStatement(`
  SELECT si.*, v.name as variant_name, e.code as engine_code
  FROM service_intervals si
  LEFT JOIN variants v ON si.variant_id = v.id
  LEFT JOIN engines e ON si.engine_id = e.id
  ORDER BY si.service_type, si.interval_km
`);
const selectById = getStatement(`
  SELECT si.*, v.name as variant_name, e.code as engine_code
  FROM service_intervals si
  LEFT JOIN variants v ON si.variant_id = v.id
  LEFT JOIN engines e ON si.engine_id = e.id
  WHERE si.id = ?
`);
const selectByVariant = getStatement(`
  SELECT si.*, v.name as variant_name, e.code as engine_code
  FROM service_intervals si
  LEFT JOIN variants v ON si.variant_id = v.id
  LEFT JOIN engines e ON si.engine_id = e.id
  WHERE si.variant_id = ?
  ORDER BY si.interval_km
`);
const selectByEngine = getStatement(`
  SELECT si.*, v.name as variant_name, e.code as engine_code
  FROM service_intervals si
  LEFT JOIN variants v ON si.variant_id = v.id
  LEFT JOIN engines e ON si.engine_id = e.id
  WHERE si.engine_id = ?
  ORDER BY si.interval_km
`);
const insertStmt = getStatement(`
  INSERT INTO service_intervals (variant_id, engine_id, service_type, interval_km, interval_months, description, is_mandatory, source, verified)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE service_intervals SET
    variant_id = ?, engine_id = ?, service_type = ?, interval_km = ?, interval_months = ?,
    description = ?, is_mandatory = ?, source = ?, verified = ?
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM service_intervals WHERE id = ?');

const partsSelect = getStatement(`
  SELECT sip.part_id, sip.quantity, sip.is_mandatory, sip.condition, sip.notes, sip.sort_order,
         p.name as part_name, p.category as part_category, p.oem_part_number
  FROM service_interval_parts sip
  JOIN parts p ON sip.part_id = p.id
  WHERE sip.interval_id = ?
  ORDER BY sip.sort_order, p.category, p.name
`);

const partsInsert = getStatement(`
  INSERT INTO service_interval_parts (interval_id, part_id, quantity, is_mandatory, condition, notes, sort_order)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const partsDelete = getStatement('DELETE FROM service_interval_parts WHERE interval_id = ? AND part_id = ?');
const partsDeleteByInterval = getStatement('DELETE FROM service_interval_parts WHERE interval_id = ?');

export function getAllServiceIntervals(): ServiceIntervalWithParts[] {
  return selectAll.all().map((row: any) => ({
    ...row,
    parts: partsSelect.all(row.id),
  })) as ServiceIntervalWithParts[];
}

export function getServiceIntervalById(id: number): ServiceIntervalWithParts | null {
  const row = selectById.get(id);
  if (!row) return null;
  return { ...row, parts: partsSelect.all(id) } as ServiceIntervalWithParts;
}

export function getServiceIntervalsByVariant(variantId: number): ServiceIntervalWithParts[] {
  return selectByVariant.all(variantId).map((row: any) => ({
    ...row,
    parts: partsSelect.all(row.id),
  })) as ServiceIntervalWithParts[];
}

export function getServiceIntervalsByEngine(engineId: number): ServiceIntervalWithParts[] {
  return selectByEngine.all(engineId).map((row: any) => ({
    ...row,
    parts: partsSelect.all(row.id),
  })) as ServiceIntervalWithParts[];
}

export function createServiceInterval(input: ServiceIntervalInput): ServiceInterval {
  const result = insertStmt.run(
    input.variant_id ?? null,
    input.engine_id ?? null,
    input.service_type,
    input.interval_km,
    input.interval_months ?? null,
    input.description ?? null,
    input.is_mandatory ? 1 : 0,
    input.source ?? 'sample',
    input.verified ? 1 : 0
  );
  return selectById.get(result.lastInsertRowid) as ServiceInterval;
}

export function updateServiceInterval(id: number, input: Partial<ServiceIntervalInput>): ServiceInterval | null {
  const existing = getServiceIntervalById(id);
  if (!existing) return null;

  const updated = {
    variant_id: input.variant_id ?? existing.variant_id,
    engine_id: input.engine_id ?? existing.engine_id,
    service_type: input.service_type ?? existing.service_type,
    interval_km: input.interval_km ?? existing.interval_km,
    interval_months: input.interval_months ?? existing.interval_months,
    description: input.description ?? existing.description,
    is_mandatory: input.is_mandatory ?? (existing.is_mandatory === 1),
    source: input.source ?? existing.source,
    verified: input.verified ?? (existing.verified === 1),
  };

  updateStmt.run(
    updated.variant_id, updated.engine_id, updated.service_type, updated.interval_km,
    updated.interval_months, updated.description, updated.is_mandatory ? 1 : 0,
    updated.source, updated.verified ? 1 : 0, id
  );
  return getServiceIntervalById(id);
}

export function deleteServiceInterval(id: number): boolean {
  partsDeleteByInterval.run(id);
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function addServiceIntervalPart(
  intervalId: number,
  partId: number,
  quantity = 1,
  isMandatory = true,
  condition: string | null = null,
  notes: string | null = null,
  sortOrder = 0
): boolean {
  try {
    partsInsert.run(intervalId, partId, quantity, isMandatory ? 1 : 0, condition, notes, sortOrder);
    return true;
  } catch {
    return false;
  }
}

export function removeServiceIntervalPart(intervalId: number, partId: number): boolean {
  const result = partsDelete.run(intervalId, partId);
  return result.changes > 0;
}

export function getServiceTypes(): string[] {
  return [...SERVICE_TYPES];
}