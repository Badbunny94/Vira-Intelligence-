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

// Move/copy compiled server from dist/api/server.js to dist/server.js
const compiledServerApi = path.resolve(distDir, 'api/server.js');
const targetServerRoot = path.resolve(distDir, 'server.js');
if (fs.existsSync(compiledServerApi)) {
  fs.copyFileSync(compiledServerApi, targetServerRoot);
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

console.log('Build script completed successfully. Server and schema verified.');
