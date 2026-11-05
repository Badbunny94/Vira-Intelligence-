import { getDatabase, getStatement } from '../client.js';

export interface Manufacturer {
  id: number;
  name: string;
  country: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ManufacturerInput {
  name: string;
  country?: string | null;
  logo_url?: string | null;
}

const db = getDatabase();

const selectAll = getStatement('SELECT * FROM manufacturers ORDER BY name');
const selectById = getStatement('SELECT * FROM manufacturers WHERE id = ?');
const selectByName = getStatement('SELECT * FROM manufacturers WHERE name = ?');
const insertStmt = getStatement(`
  INSERT INTO manufacturers (name, country, logo_url)
  VALUES (?, ?, ?)
`);
const updateStmt = getStatement(`
  UPDATE manufacturers SET name = ?, country = ?, logo_url = ?, updated_at = datetime('now')
  WHERE id = ?
`);
const deleteStmt = getStatement('DELETE FROM manufacturers WHERE id = ?');

export function getAllManufacturers(): Manufacturer[] {
  return selectAll.all() as Manufacturer[];
}

export function getManufacturerById(id: number): Manufacturer | null {
  return selectById.get(id) as Manufacturer | null;
}

export function getManufacturerByName(name: string): Manufacturer | null {
  return selectByName.get(name) as Manufacturer | null;
}

export function createManufacturer(input: ManufacturerInput): Manufacturer {
  const result = insertStmt.run(input.name, input.country ?? null, input.logo_url ?? null);
  const created = selectById.get(result.lastInsertRowid);
  return created as Manufacturer;
}

export function updateManufacturer(id: number, input: Partial<ManufacturerInput>): Manufacturer | null {
  const existing = getManufacturerById(id);
  if (!existing) return null;

  const updated = {
    name: input.name ?? existing.name,
    country: input.country ?? existing.country,
    logo_url: input.logo_url ?? existing.logo_url,
  };

  updateStmt.run(updated.name, updated.country, updated.logo_url, id);
  return getManufacturerById(id);
}

export function deleteManufacturer(id: number): boolean {
  const result = deleteStmt.run(id);
  return result.changes > 0;
}

export function searchManufacturers(query: string): Manufacturer[] {
  const stmt = getStatement(`
    SELECT * FROM manufacturers
    WHERE name LIKE ?
    ORDER BY name
    LIMIT 20
  `);
  return stmt.all(`%${query}%`) as Manufacturer[];
}