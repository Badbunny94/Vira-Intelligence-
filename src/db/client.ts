import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbDir = join(process.cwd(), 'data');
const dbPath = join(dbDir, 'workshop.db');

// Ensure database directory exists
if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
}

// Singleton database instance
let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(dbPath);
    
    // Execute configuration pragmas
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    dbInstance.exec('PRAGMA synchronous = NORMAL;');
    dbInstance.exec('PRAGMA cache_size = -32768;'); // 32MB cache
  }
  return dbInstance;
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

// Helper to run schema initialization
export function initializeDatabase(schemaSql: string): void {
  const db = getDatabase();
  db.exec(schemaSql);
}

// Transaction helper
export function transaction<T>(fn: () => T): T {
  const db = getDatabase();
  db.exec('BEGIN TRANSACTION;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (error) {
    db.exec('ROLLBACK;');
    throw error;
  }
}

// Prepared statement cache
const stmtCache = new Map<string, any>();

export function getStatement(sql: string): any {
  if (!stmtCache.has(sql)) {
    stmtCache.set(sql, getDatabase().prepare(sql));
  }
  return stmtCache.get(sql)!;
}

export function clearStatementCache(): void {
  stmtCache.clear();
}
