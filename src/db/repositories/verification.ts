import { getDatabase, getStatement } from '../client.js';

export interface DataSources {
  id: number;
  name: string;
  type: string;
  url: string | null;
  document_reference: string | null;
  access_date: string | null;
  reliability: number;
  notes: string | null;
  created_at: string;
}

export interface DataSourcesInput {
  name: string;
  type: string;
  url?: string | null;
  document_reference?: string | null;
  access_date?: string | null;
  reliability?: number;
  notes?: string | null;
}

export interface VerificationLog {
  id: number;
  table_name: string;
  record_id: number;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  verified_by: string;
  verification_status: string;
  source_id: number | null;
  notes: string | null;
  created_at: string;
}

export interface VerificationLogInput {
  table_name: string;
  record_id: number;
  field_name?: string | null;
  old_value?: string | null;
  new_value?: string | null;
  verified_by: string;
  verification_status: string;
  source_id?: number | null;
  notes?: string | null;
}

const SOURCES_TYPES = ['oem_catalogue', 'service_manual', 'parts_catalogue', 'forum', 'website', 'user_entry', 'imported_file'] as const;

const selectAllSources = getStatement('SELECT * FROM data_sources ORDER BY name');
const selectSourceById = getStatement('SELECT * FROM data_sources WHERE id = ?');
const selectSourceByName = getStatement('SELECT * FROM data_sources WHERE name = ?');
const insertSource = getStatement(`
  INSERT INTO data_sources (name, type, url, document_reference, access_date, reliability, notes)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
const updateSource = getStatement(`
  UPDATE data_sources SET name = ?, type = ?, url = ?, document_reference = ?, access_date = ?, reliability = ?, notes = ?, updated_at = datetime('now')
  WHERE id = ?
`);

const selectAllLogs = getStatement(`
  SELECT vl.*, ds.name as source_name
  FROM verification_log vl
  LEFT JOIN data_sources ds ON vl.source_id = ds.id
  ORDER BY vl.created_at DESC
`);
const selectLogsByRecord = getStatement(`
  SELECT vl.*, ds.name as source_name
  FROM verification_log vl
  LEFT JOIN data_sources ds ON vl.source_id = ds.id
  WHERE vl.table_name = ? AND vl.record_id = ?
  ORDER BY vl.created_at DESC
`);
const insertLog = getStatement(`
  INSERT INTO verification_log (table_name, record_id, field_name, old_value, new_value, verified_by, verification_status, source_id, notes)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

export function getAllDataSources(): DataSources[] {
  return selectAllSources.all() as DataSources[];
}

export function getDataSourcesById(id: number): DataSources | null {
  return selectSourceById.get(id) as DataSources | null;
}

export function getDataSourcesByName(name: string): DataSources | null {
  return selectSourceByName.get(name) as DataSources | null;
}

export function createDataSources(input: DataSourcesInput): DataSources {
  const result = insertSource.run(
    input.name,
    input.type,
    input.url ?? null,
    input.document_reference ?? null,
    input.access_date ?? null,
    input.reliability ?? 70,
    input.notes ?? null
  );
  return selectSourceById.get(result.lastInsertRowid) as DataSources;
}

export function updateDataSources(id: number, input: Partial<DataSourcesInput>): DataSources | null {
  const existing = getDataSourcesById(id);
  if (!existing) return null;

  const updated = {
    name: input.name ?? existing.name,
    type: input.type ?? existing.type,
    url: input.url ?? existing.url,
    document_reference: input.document_reference ?? existing.document_reference,
    access_date: input.access_date ?? existing.access_date,
    reliability: input.reliability ?? existing.reliability,
    notes: input.notes ?? existing.notes,
  };

  updateSource.run(
    updated.name, updated.type, updated.url, updated.document_reference,
    updated.access_date, updated.reliability, updated.notes, id
  );
  return getDataSourcesById(id);
}

export function getAllVerificationLogs(): VerificationLog[] {
  return selectAllLogs.all() as VerificationLog[];
}

export function getVerificationLogsByRecord(tableName: string, recordId: number): VerificationLog[] {
  return selectLogsByRecord.all(tableName, recordId) as VerificationLog[];
}

export function createVerificationLog(input: VerificationLogInput): VerificationLog {
  const result = insertLog.run(
    input.table_name,
    input.record_id,
    input.field_name ?? null,
    input.old_value ?? null,
    input.new_value ?? null,
    input.verified_by,
    input.verification_status,
    input.source_id ?? null,
    input.notes ?? null
  );
  return selectAllLogs.get(result.lastInsertRowid) as VerificationLog;
}

export function getSourceTypes(): string[] {
  return [...SOURCES_TYPES];
}