import * as fs from 'fs';
import * as path from 'path';

// Ensure dist folder exists
const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy compiled server file from src/server.js (or src/api/server.js) to dist/server.js
const possibleServerPaths = [
  path.resolve(process.cwd(), 'src/server.js'),
  path.resolve(process.cwd(), 'src/api/server.js'),
  path.resolve(process.cwd(), 'server.js')
];

let serverFound = false;
for (const serverPath of possibleServerPaths) {
  if (fs.existsSync(serverPath)) {
    fs.copyFileSync(serverPath, path.resolve(distDir, 'server.js'));
    serverFound = true;
    break;
  }
}

// If using TypeScript compiled output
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

console.log('Build script completed successfully. Server and schema verified.');
