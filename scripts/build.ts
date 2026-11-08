import * as esbuild from 'esbuild';
import * as fs from 'fs';
import * as path from 'path';

async function runBuild() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const apiDir = path.resolve(distDir, 'api');

  // Ensure a clean dist/ output. The Vite build empties dist/ via emptyOutDir,
  // but the esbuild server bundle is written afterwards — a stale src/dist/
  // (tsc emit) must not be mistaken for the production server entry point.
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
  }
  fs.mkdirSync(apiDir, { recursive: true });

  // Compile backend server directly into dist/api/server.js
  console.log('Compiling backend server...');
  await esbuild.build({
    entryPoints: [path.resolve(process.cwd(), 'src/api/server.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'esm',
    packages: 'external',
    outfile: path.resolve(apiDir, 'server.js'),
  });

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
}

runBuild().catch((err) => {
  console.error(err);
  process.exit(1);
});



