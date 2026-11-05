import * as fs from 'fs';
import * as path from 'path';

// Ensure dist folder exists
const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy compiled server or files if they are in src/dist or need relocation
const srcDist = path.resolve(process.cwd(), 'src/dist');
if (fs.existsSync(srcDist)) {
  fs.cpSync(srcDist, distDir, { recursive: true });
}

// Copy database schema to dist/db/schema.sql
const srcSchema = path.resolve(process.cwd(), 'src/db/schema.sql');
const targetDbDir = path.resolve(distDir, 'db');
if (fs.existsSync(srcSchema)) {
  if (!fs.existsSync(targetDbDir)) {
    fs.mkdirSync(targetDbDir, { recursive: true });
  }
  fs.copyFileSync(srcSchema, path.resolve(targetDbDir, 'schema.sql'));
}

console.log('Build script completed successfully.');
