import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { initializeDatabase, closeDatabase, getDatabase } from '../db/client.js';
import { readFileSync } from 'node:fs';
import agentRouter from './routes/agent';


const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = process.cwd();

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 8080;
const NODE_ENV = process.env.NODE_ENV ?? 'development';

const app = express();

// Middleware
app.use(cors({
  origin: NODE_ENV === 'production'
    ? true
    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (NODE_ENV === 'development') {
      console.log(`${req.method} ${req.path} ${res.statusCode} ${Date.now() - start}ms`);
    }
  });
  next();
});

// Initialize database
// Resolve schema relative to the bundled server location so it works
// regardless of process.cwd() (e.g. when run from Docker as dist/api/server.js)
const schemaSql = readFileSync(resolve(__dirname, '../db/schema.sql'), 'utf-8');
initializeDatabase(schemaSql);

// Add car chassis and engine wireframe overlays for background visualization
// These are sample data to populate the new visualization features
try {
  const db = getDatabase();

  // Add SVG wireframe overlays for the fixed background visualization
  // Store as car chassis and engine visualization data
  const wireframes = [
    {
      type: 'car-chassis',
      svg: '<svg viewBox="0 0 100 50"><path d="M10,25 L20,15 L30,25 L40,15 L50,25 L60,15 L70,25 L80,15 L90,25" stroke="#fb923c" stroke-width="1" fill="none" stroke-opacity="0.15"/></svg>',
      position: 'center',
      size: 'large',
      animation: 'float'
    },
    {
      type: 'engine-block',
      svg: '<svg viewBox="0 0 50 40"><circle cx="25" cy="20" r="15" stroke="#fb923c" stroke-width="1" fill="none" stroke-opacity="0.15"/><path d="M25,5 L25,35" stroke="#fb923c" stroke-width="0.5" stroke-opacity="0.1"/><path d="M5,20 L45,20" stroke="#fb923c" stroke-width="0.5" stroke-opacity="0.1"/></svg>',
      position: 'top-right',
      size: 'medium',
      animation: 'rotate-slow'
    },
    {
      type: 'gear-telemetry',
      svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" stroke="#fb923c" stroke-width="1" fill="none" stroke-opacity="0.15"/><path d="M20,8 L20,32 M8,20 L32,20" stroke="#f43f5e" stroke-width="0.8" stroke-opacity="0.12"/></svg>',
      position: 'bottom-left',
      size: 'small',
      animation: 'rotate-fast'
    },
    {
      type: 'piston-telemetry',
      svg: '<svg viewBox="0 0 80 30"><rect x="10" y="10" width="60" height="20" stroke="#fb923c" stroke-width="1" fill="none" stroke-opacity="0.15" rx="2"/><circle cx="20" cy="20" r="4" fill="#fb923c" fill-opacity="0.1"/><circle cx="40" cy="20" r="4" fill="#fb923c" fill-opacity="0.1"/><circle cx="60" cy="20" r="4" fill="#fb923c" fill-opacity="0.1"/></svg>',
      position: 'bottom-center',
      size: 'large',
      animation: 'piston-move'
    }
  ];

  // Insert wireframe overlays into the database for visualization
  for (const wireframe of wireframes) {
    try {
      db.prepare('INSERT INTO data_sources (name, type, notes) VALUES (?, ?, ?)').run(
        `${wireframe.type}-${wireframe.position}`, 'background_visualization', `
          SVG wireframe overlay for workshop background visualization
          Type: ${wireframe.type}
          Position: ${wireframe.position}
          Size: ${wireframe.size}
          Animation: ${wireframe.animation}
          Opacity: 0.15
        `
      );
    } catch (err) {
      // Ignore if already exists
    }
  }
} catch (err) {
  console.log('Could not initialize wireframe overlays:', err);
}
// Seed Sample Data for Local Workshop Testing
try {
  const db = getDatabase();

  // Run all migrations first so columns exist before seeding/deleting
  try { db.exec(`ALTER TABLE part_compatibility ADD COLUMN fitment_note TEXT;`); } catch (e) {}
  try { db.exec(`ALTER TABLE part_compatibility ADD COLUMN confidence_level INTEGER;`); } catch (e) {}
  try { db.exec(`ALTER TABLE parts ADD COLUMN unit_cost REAL;`); } catch (e) {}
  try { db.exec(`ALTER TABLE parts ADD COLUMN retail_price REAL;`); } catch (e) {}
  try { db.exec(`ALTER TABLE parts ADD COLUMN stock_quantity INTEGER DEFAULT 0;`); } catch (e) {}
  try { db.exec(`ALTER TABLE variants ADD COLUMN series TEXT;`); } catch (e) {}
  try { db.exec(`CREATE INDEX IF NOT EXISTS idx_variants_series ON variants(series);`); } catch (e) {}

  // Disable constraint checks for local/Railway mockup data testing
  db.exec(`PRAGMA foreign_keys = OFF;`);



  // Disable constraint checks for local mockup data testing
db.exec(`PRAGMA foreign_keys = OFF;`);

db.exec(`
  DELETE FROM part_compatibility;
  DELETE FROM parts;
  DELETE FROM engine_fitments;
  DELETE FROM engines;
  DELETE FROM variants;
  DELETE FROM generations;
  DELETE FROM models;
  DELETE FROM manufacturers;

  -- 1. MANUFACTURERS
  INSERT INTO manufacturers (id, name, country) VALUES
  (1, 'Maruti Suzuki', 'India'),
  (2, 'Hyundai', 'South Korea'),
  (3, 'Tata Motors', 'India'),
  (4, 'Mahindra', 'India'),
  (5, 'Toyota', 'Japan');

  -- 2. MODELS
  INSERT INTO models (id, manufacturer_id, name, body_type, segment) VALUES
  (1, 1, 'Swift', 'hatchback', 'B'),
  (2, 1, 'Brezza', 'suv', 'B'),
  (3, 2, 'Creta', 'suv', 'C'),
  (4, 3, 'Nexon', 'suv', 'B'),
  (5, 4, 'Thar', 'suv', 'C'),
  (6, 5, 'Innova Crysta', 'mpv', 'D');

  -- 3. GENERATIONS
  INSERT INTO generations (id, model_id, name, code, start_year, end_year, platform) VALUES
  (100, 1, '3rd Gen', 'ZC33S', 2018, 2026, 'HEARTECT'),
  (200, 2, '2nd Gen', 'YB', 2022, 2026, 'Global C'),
  (300, 3, '2nd Gen Facelift', 'SU2i', 2020, 2026, 'K2'),
  (400, 4, '1st Gen Facelift', 'X1', 2020, 2026, 'X1'),
  (500, 5, '2nd Gen', 'CK', 2020, 2026, 'H2'),
  (600, 6, 'Facelift', 'AN140', 2020, 2026, 'IMV');

  -- 4. VARIANTS
  INSERT INTO variants (
    id, generation_id, name, trim_level, series, fuel_type, transmission_type, start_year, end_year
  ) VALUES
  (1, 100, 'Maruti Swift LXi', 'Base', 'Swift', 'Petrol', 'Manual', 2020, 2026),
  (2, 200, 'Maruti Brezza VXi', 'Mid', 'Brezza', 'Petrol', 'Automatic', 2021, 2026),
  (3, 300, 'Hyundai Creta SX Diesel', 'Top', 'Creta', 'Diesel', 'Manual', 2020, 2026),
  (4, 400, 'Tata Nexon XZ+ Petrol', 'Top', 'Nexon', 'Petrol', 'Manual', 2020, 2026),
  (5, 500, 'Mahindra Thar 4x4 Diesel', 'Hard Top', 'Thar', 'Diesel', 'Manual', 2020, 2026),
  (6, 600, 'Toyota Innova Crysta 2.4 ZX', 'Luxury', 'Innova Crysta', 'Diesel', 'Manual', 2020, 2026);

  -- 5. ENGINES
  INSERT INTO engines (
    id, code, family, manufacturer, displacement_cc, configuration, cylinders,
    valves_per_cylinder, aspiration, fuel_system, max_power_ps, max_power_rpm,
    max_torque_nm, max_torque_rpm, compression_ratio, emission_standard, source
  ) VALUES
  (1, 'K12N', 'K-Series', 'Maruti Suzuki', 1197, 'I4', 4, 4, 'Naturally Aspirated', 'EFI DualJet', 90, 6000, 113, 4400, 11.5, 'BS6', 'sample'),
  (2, 'K15C', 'K-Series', 'Maruti Suzuki', 1462, 'I4', 4, 4, 'Naturally Aspirated', 'EFI Smart Hybrid', 103, 6000, 137, 4400, 12.0, 'BS6', 'sample'),
  (3, '1.5 U2 CRDi', 'U-Series', 'Hyundai', 1493, 'I4', 4, 4, 'Turbocharged', 'CRDi Diesel', 115, 4000, 250, 1500, 15.8, 'BS6', 'sample'),
  (4, '1.2L Revotron', 'Revotron', 'Tata Motors', 1199, 'I3', 3, 4, 'Turbocharged', 'Multi-Point Fuel Injection', 120, 5500, 170, 1750, 10.5, 'BS6', 'sample'),
  (5, 'mHawk 2.2', 'mHawk', 'Mahindra', 2184, 'I4', 4, 4, 'Variable Geometry Turbo', 'Common Rail', 130, 3750, 300, 1600, 16.5, 'BS6', 'sample'),
  (6, '2GD-FTV', 'GD', 'Toyota', 2393, 'I4', 4, 4, 'Variable Nozzle Turbo', 'Common Rail', 150, 3400, 343, 1400, 15.6, 'BS6', 'sample');

  -- 6. ENGINE FITMENTS
  INSERT INTO engine_fitments (variant_id, engine_id, is_primary) VALUES
  (1, 1, 1),
  (2, 2, 1),
  (3, 3, 1),
  (4, 4, 1),
  (5, 5, 1),
  (6, 6, 1);

  -- 7. PARTS
  INSERT INTO parts (
   id, oem_part_number, name, category, brand, description, unit_cost, retail_price, stock_quantity, source

  ) VALUES
  (1, '16510M68K00', 'OEM Oil Filter - K-Series', 'filters', 'Maruti Genuine Parts', 'Standard oil filter for K12N/K15C', 120.00, 250.00, 50, 'sample'),
  (2, '263202F010', 'Hyundai U2 CRDi Oil Filter', 'filters', 'Hyundai Mobis', 'Cartridge type oil filter for 1.5L diesel', 310.00, 550.00, 40, 'sample'),
  (3, '28113H8100', 'Creta Diesel Air Filter', 'filters', 'Hyundai Mobis', 'Engine air intake filtration element', 450.00, 850.00, 25, 'sample'),
  (4, '2790099901', 'Mahindra Thar mHawk Oil Filter', 'filters', 'Mahindra Genuine', 'Heavy duty oil filter for 2.2L diesel', 380.00, 700.00, 30, 'sample'),
  (5, '041520W040', 'Toyota Innova Crysta Oil Filter', 'filters', 'Toyota Genuine Parts', 'Element filter for 2GD-FTV engine', 520.00, 990.00, 35, 'sample'),
  (6, '55810M68P00', 'Front Brake Pad Set - Swift/Brezza', 'brakes', 'Brembo', 'Low-dust semi-metallic brake pads', 1200.00, 2400.00, 20, 'sample');

  -- 8. PART COMPATIBILITY MAPPING
  INSERT INTO part_compatibility (
    part_id, variant_id, engine_id, fitment_note, confidence_level
  ) VALUES
  (1, 1, 1, 'Fits Swift LXi K12N', 'verified'),
  (1, 2, 2, 'Fits Brezza VXi K15C', 'verified'),
  (2, 3, 3, 'Fits Creta 1.5L Diesel', 'verified'),
  (3, 3, 3, 'Fits Creta air box layout', 'verified'),
  (4, 5, 5, 'Fits Thar 2.2 mHawk', 'verified'),
  (5, 6, 6, 'Fits Innova Crysta 2.4L', 'verified'),
  (6, 1, 1, 'Standard front disc brake fitment', 'verified');
`);

// Re-enable constraint checks for standard operation safety
db.exec(`PRAGMA foreign_keys = ON;`);

  
  console.log("🟢 Test workshop variants successfully injected into local database!");
} catch (seedError) {
  console.log("ℹ Easton Seeding status:", (seedError as Error).message);
}




// API routes
app.use('/api/vehicles', (await import('./routes/vehicles.js')).default);
app.use('/api/engines', (await import('./routes/engines.js')).default);
app.use('/api/parts', (await import('./routes/parts.js')).default);
app.use('/api/garage', (await import('./routes/garage.js')).default);
app.use('/api/service-intervals', (await import('./routes/serviceIntervals.js')).default);
app.use('/api/agent', (await import('./routes/agent.js')).default);
app.use('/api/search', (await import('./routes/search.js')).default);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API info
app.get('/api', (req, res) => {
  res.json({
    name: 'Workshop App API',
    version: '1.0.0',
    endpoints: {
      vehicles: '/api/vehicles',
      engines: '/api/engines',
      parts: '/api/parts',
      garage: '/api/garage',
      serviceIntervals: '/api/service-intervals',
    },
  });
});

// Serve static frontend in production
if (NODE_ENV === 'production') {
  const distPath = resolve(projectRoot, 'dist');
  app.use(express.static(distPath, { maxAge: '1y', etag: true }));
  // Catch-all route: serve the SPA index.html for any non-API web routes
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(resolve(distPath, 'index.html'));
  });
}

// 404 handler for unmatched API routes (must come AFTER SPA catch-all)
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// Start the server last
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n Workshop App API running on port ${PORT}`);
  console.log(` API docs: http://0.0.0.0:${PORT}/api`);
  console.log(` Health: http://0.0.0.0:${PORT}/health\n`);
});

// Graceful shutdown handlers
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
});

export default app;
