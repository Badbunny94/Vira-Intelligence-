import { getDatabase, getStatement } from '../client.js';

export interface Generation {
  id: number;
  model_id: number;
  name: string;
  code: string | null;
  start_year: number;
  end_year: number | null;
  platform: string | null;
  created_at: string;
  updated_at: string;
}

export interface GenerationInput {
  model_id: number;
  name: string;
  code?: string | null;
  start_year: number;
  end_year?: number | null;
  platform?: string | null;
}

export interface GenerationWithModel extends Generation {
  model_name: string;
  manufacturer_name: string;
}

const selectAll = getStatement(`
  SELECT g.*, m.name as model_name, man.name as manufacturer_name
  FROM generations g
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  ORDER BY man.name, m.name, g.start_year
`);
const selectById = getStatement(`
  SELECT g.*, m.name as model_name, man.name as manufacturer_name
  FROM generations g
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE g.id = ?
`);
const selectByModel = getStatement(`
  SELECT g.*, m.name as model_name, man.name as manufacturer_name
  FROM generations g
  JOIN models m ON g.model_id = m.id
  JOIN manufacturers man ON m.manufacturer_id = man.id
  WHERE g.model_id = ?
  ORDER BY g.start_year
`);
const insertStmt = getStatement(`
  INSERT INTO generations (model_id, name, code, start_year, end_year, platform)
  VALUES (?, ?, ?, ?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE generations SET name = ?, code = ?, start_year = ?, end_year = ?, platform = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM generations WHERE id = ?');

export function getAllGenerations(): GenerationWithModel[] {
  return selectAll.all() as GenerationWithModel[];
}

export function getGenerationById(id: number): GenerationWithModel | null {
  return selectById.get(id) as GenerationWithModel | null;
}

export function getGenerationsByModel(modelId: number): GenerationWithModel[] {
  return selectByModel.all(modelId) as GenerationWithModel[];
}

export function createGeneration(input: GenerationInput): Generation {
  const result = insertStmt.run(
    input.model_id,
    input.name,
    input.code ?? null,
    input.start_year,
    input.end_year ?? null,
    input.platform ?? null
  );
  return selectById.get(result.lastInsertRowid) as Generation;
}

export function updateGeneration(id: number, input: Partial<GenerationInput>): Generation | null {
  const existing = getGenerationById(id);
  if (!existing) return null;

  const updated = {
    name: input.name ?? existing.name,
    code: input.code ?? existing.code,
    start_year: input.start_year ?? existing.start_year,
    end_year: input.end_year ?? existing.end_year,
    platform: input.platform ?? existing.platform,
  };

  updateStmt.run(updated.name, updated.code, updated.start_year, updated.end_year, updated.platform, id);
  return getGenerationById(id);
}

export function deleteGeneration(id: number): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}