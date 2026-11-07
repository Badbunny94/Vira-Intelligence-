import Database from 'better-sqlite3';
import * as XLSX from 'xlsx';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Create parts table
db.exec(`
  CREATE TABLE IF NOT EXISTS parts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    part_name TEXT,
    part_no TEXT,
    vehicle TEXT,
    rate REAL
  );
`);

db.exec(`DELETE FROM parts;`);

// Read Excel file
const workbook = XLSX.readFile('servicepartslist.xlsx');
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const data: any[] = XLSX.utils.sheet_to_json(sheet);

let currentPartName = '';
let currentPartNo = '';
let currentRate = 0;

const insertStmt = db.prepare(`
  INSERT INTO parts (part_name, part_no, vehicle, rate) 
  VALUES (?, ?, ?, ?)
`);

db.transaction(() => {
  for (const row of data) {
    const rawName = row['Part Name'] || row['__EMPTY'];
    const rawNo = row['Part No'] || row['__EMPTY_1'];
    const rawVeh = row['Vehicle'] || row['__EMPTY_2'];
    const rawRate = row['Rate'] || row['__EMPTY_3'];

    if (rawName) currentPartName = String(rawName).trim();
    if (rawNo) currentPartNo = String(rawNo).trim();
    if (rawRate && !isNaN(Number(rawRate))) currentRate = Number(rawRate);

    if (rawVeh) {
      const vehicleName = String(rawVeh).trim();
      insertStmt.run(currentPartName, currentPartNo, vehicleName, currentRate);
    }
  }
})();

console.log('Successfully imported all Maruti parts into database.sqlite!');
