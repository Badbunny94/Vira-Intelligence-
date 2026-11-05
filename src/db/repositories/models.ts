import { getDatabase, getStatement } from '../client.js';

export interface Model {
  id: number;
  manufacturer_id: number;
  name: string;
  body_type: string | null;
  segment: string | null;
  created_at: string;
  updated_at: string;
}

export interface ModelInput {
  manufacturer_id: number;
  name: string;
  body_type?: string | null;
  segment?: string | null;
}

export interface ModelWithManufacturer extends Model {
  manufacturer_name: string;
}

const selectAll = getStatement(`
  SELECT m.*, man.name as manufacturer_name
  FROM models m
  JOIN manufacturers man ON m.manufacturer_id = man.id
  ORDER BY man.name, m.name
`);
const selectById = getStatement(`
  SELECT m.*, man.name as manufacturer_name
  FROM models m
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE m.id = ?
`);
const selectByManufacturer = getStatement(`
  SELECT m.*, man.name as manufacturer_name
  FROM models m
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE m.manufacturer_id = ?
  ORDER BY m.name
`);
const insertStmt = getStatement(`
  INSERT INTO models (manufacturer_id, name, body_type, segment)
  VALUES (?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE models SET name = ?, body_type = ?, segment = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM models WHERE id = ?');

export function getAllModels(): ModelWithManufacturer[] {
  return selectAll.all() as ModelWithManufacturer[];
}

export function getModelById(id: number): ModelWithManufacturer | null {
  return selectById.get(id) as ModelWithManufacturer | null;
}

export function getModelsByManufacturer(manufacturerId: number): ModelWithManufacturer[] {
  return selectByManufacturer.all(manufacturerId) as ModelWithManufacturer[];
}

export function createModel(input: ModelInput): Model {
  const result = insertStmt.run(input.manufacturer_id, input.name, input.body_type ?? null, input.segment ?? null);
  return selectById.get(result.lastInsertRowid) as Model;
}

export function updateModel(id: number, input: Partial<ModelInput>): Model | null {
  const existing = getModelById(id);
  if (!existing) return null;

  const updated = {
    name: input.name ?? existing.name,
    body_type: input.body_type ?? existing.body_type,
    segment: input.segment ?? existing.segment,
  };

  updateStmt.run(updated.name, updated.body_type, updated.segment, id);
  return getModelById(id);
}

export function deleteModel(id: number): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function searchModels(query: string): ModelWithManufacturer[] {
  const stmt = getStatement(`
    SELECT m.*, man.name as manufacturer_name
    FROM models m
    JOIN manufacturers man ON m.manufacturer_id = man.id
    WHERE m.name LIKE ? OR man.name LIKE ?
    ORDER BY man.name, m.name
    LIMIT 30
  `);
  return stmt.all(`%${query}%`, `%${query}%`) as ModelWithManufacturer[];
}