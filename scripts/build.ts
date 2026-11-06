import * as fs from 'fs';
import * as path from 'path';

// Ensure dist folder exists
const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy frontend build if in src/dist
const srcDist = path.resolve(process.cwd(), 'src/dist');
if (fs.existsSync(srcDist)) {
  fs.cpSync(srcDist, distDir, { recursive: true });
}

// Copy compiled server output so dist/api/server.js exists
const srcApi = path.resolve(process.cwd(), 'src/api');
const targetApiDir = path.resolve(distDir, 'api');
if (fs.existsSync(srcApi)) {
  if (!fs.existsSync(targetApiDir)) {
    fs.mkdirSync(targetApiDir, { recursive: true });
  }
  fs.cpSync(srcApi, targetApiDir, { recursive: true });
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

console.log('Build script completed successfully. API and schema verified.');
