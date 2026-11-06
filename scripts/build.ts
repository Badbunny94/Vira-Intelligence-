import * as esbuild from 'esbuild';
import * as fs from 'fs';
import * as path from 'path';

async function runBuild() {
  const distDir = path.resolve(process.cwd(), 'dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  // Compile backend server directly into dist/server.js
  console.log('Compiling backend server...');
  await esbuild.build({
    entryPoints: [path.resolve(process.cwd(), 'src/api/server.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'esm',
    packages: 'external',
    outfile: path.resolve(distDir, 'server.js'),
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

  console.log('Build script completed successfully. dist/server.js is ready.');
}

runBuild().catch((err) => {
  console.error(err);
  process.exit(1);
});


