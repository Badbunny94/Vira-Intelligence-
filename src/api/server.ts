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

// Create telemetry_background_overlays table for persistent SVG storage
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS telemetry_background_overlays (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL, -- car-chassis, engine-block, gear-telemetry, piston-telemetry
      svg_content TEXT NOT NULL,
      position TEXT NOT NULL, -- center, top-right, bottom-left, bottom-center, top-left, etc.
      size TEXT NOT NULL, -- small, medium, large, xlarge
      animation TEXT NOT NULL, -- float, rotate-slow, rotate-fast, piston-move, pulse
      opacity REAL DEFAULT 0.15,
      color_theme TEXT DEFAULT 'sunset', -- sunset, crimson, mixed
      is_active INTEGER DEFAULT 1,
      z_index INTEGER DEFAULT -10,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Insert default telemetry background overlays
  const overlays = [
    { type: 'car-chassis', position: 'center', size: 'xlarge', animation: 'float', opacity: 0.15, color_theme: 'sunset' },
    { type: 'car-chassis', position: 'top-left', size: 'large', animation: 'float', opacity: 0.12, color_theme: 'crimson' },
    { type: 'car-chassis', position: 'bottom-right', size: 'large', animation: 'float', opacity: 0.12, color_theme: 'sunset' },
    { type: 'engine-block', position: 'top-right', size: 'medium', animation: 'rotate-slow', opacity: 0.15, color_theme: 'sunset' },
    { type: 'engine-block', position: 'bottom-left', size: 'medium', animation: 'rotate-slow', opacity: 0.12, color_theme: 'crimson' },
    { type: 'gear-telemetry', position: 'top-left', size: 'small', animation: 'rotate-fast', opacity: 0.15, color_theme: 'crimson' },
    { type: 'gear-telemetry', position: 'top-right', size: 'small', animation: 'rotate-fast', opacity: 0.12, color_theme: 'sunset' },
    { type: 'gear-telemetry', position: 'bottom-left', size: 'small', animation: 'rotate-fast', opacity: 0.12, color_theme: 'crimson' },
    { type: 'gear-telemetry', position: 'bottom-right', size: 'small', animation: 'rotate-fast', opacity: 0.15, color_theme: 'sunset' },
    { type: 'piston-telemetry', position: 'bottom-center', size: 'large', animation: 'piston-move', opacity: 0.15, color_theme: 'sunset' },
    { type: 'piston-telemetry', position: 'center-left', size: 'medium', animation: 'piston-move', opacity: 0.12, color_theme: 'crimson' },
    { type: 'piston-telemetry', position: 'center-right', size: 'medium', animation: 'piston-move', opacity: 0.12, color_theme: 'sunset' },
  ];

  for (const overlay of overlays) {
    try {
      const svgContent = generateOverlaySVG(overlay.type, overlay.color_theme);
      db.prepare('INSERT OR IGNORE INTO telemetry_background_overlays (type, svg_content, position, size, animation, opacity, color_theme) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(overlay.type, svgContent, overlay.position, overlay.size, overlay.animation, overlay.opacity, overlay.color_theme);
    } catch (e) {
      // Ignore duplicates
    }
  }

  console.log('🎨 Telemetry background overlays initialized');
} catch (err) {
  console.log('Could not initialize telemetry background overlays:', err);
}

// Helper function to generate SVG content for overlays
function generateOverlaySVG(type: string, colorTheme: string): string {
  const sunsetColor = '#fb923c';
  const crimsonColor = '#f43f5e';
  const strokeColor = colorTheme === 'crimson' ? crimsonColor : sunsetColor;
  const accentColor = colorTheme === 'crimson' ? sunsetColor : crimsonColor;

  switch (type) {
    case 'car-chassis':
      return `<svg viewBox="0 0 200 80" preserveAspectRatio="none">
        <path d="M20,50 Q25,30 35,30 Q40,25 45,35 L50,35 Q55,25 65,25 Q75,28 85,35 Q95,30 110,35 L120,35 Q125,28 130,32 Q140,25 150,25 Q160,28 170,35 Q180,35 180,50"
              stroke="${strokeColor}" stroke-width="1.2" fill="none" opacity="0.18"
              stroke-dasharray="8,4" stroke-linecap="round"/>
        <path d="M30,35 L30,45 M50,35 L50,45 M70,35 L70,45 M110,35 L110,45 M130,35 L130,45 M150,35 L150,45 M170,35 L170,45"
              stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.12" stroke-dasharray="4,4"/>
        <ellipse cx="40" cy="52" rx="12" ry="6" stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.1"/>
        <ellipse cx="140" cy="52" rx="12" ry="6" stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.1"/>
        <ellipse cx="40" cy="52" rx="6" ry="3" fill="${strokeColor}" opacity="0.08"/>
        <ellipse cx="140" cy="52" rx="6" ry="3" fill="${strokeColor}" opacity="0.08"/>
      </svg>`;

    case 'engine-block':
      return `<svg viewBox="0 0 100 80" preserveAspectRatio="none">
        <rect x="15" y="10" width="70" height="60" rx="4" stroke="${strokeColor}" stroke-width="1.5" fill="none" opacity="0.18"/>
        <rect x="25" y="20" width="50" height="40" rx="2" stroke="${accentColor}" stroke-width="0.8" fill="none" opacity="0.1" stroke-dasharray="6,3"/>
        <line x1="50" y1="20" x2="50" y2="60" stroke="${accentColor}" stroke-width="0.6" opacity="0.1" stroke-dasharray="4,4"/>
        <line x1="15" y1="40" x2="85" y2="40" stroke="${accentColor}" stroke-width="0.6" opacity="0.1" stroke-dasharray="4,4"/>
        <circle cx="35" cy="40" r="8" stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.12"/>
        <circle cx="65" cy="40" r="8" stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.12"/>
        <circle cx="35" cy="40" r="4" fill="${accentColor}" opacity="0.08"/>
        <circle cx="65" cy="40" r="4" fill="${accentColor}" opacity="0.08"/>
        <line x1="25" y1="10" x2="25" y2="0" stroke="${strokeColor}" stroke-width="0.8" opacity="0.1" stroke-dasharray="4,4"/>
        <line x1="75" y1="10" x2="75" y2="0" stroke="${strokeColor}" stroke-width="0.8" opacity="0.1" stroke-dasharray="4,4"/>
        <line x1="15" y1="30" x2="5" y2="30" stroke="${accentColor}" stroke-width="0.6" opacity="0.1" stroke-dasharray="4,4"/>
        <line x1="85" y1="30" x2="95" y2="30" stroke="${accentColor}" stroke-width="0.6" opacity="0.1" stroke-dasharray="4,4"/>
      </svg>`;

    case 'gear-telemetry':
      return `<svg viewBox="0 0 60 60" preserveAspectRatio="none">
        <circle cx="30" cy="30" r="22" stroke="${strokeColor}" stroke-width="1.2" fill="none" opacity="0.18"/>
        <circle cx="30" cy="30" r="14" stroke="${accentColor}" stroke-width="0.8" fill="none" opacity="0.12" stroke-dasharray="8,4"/>
        <circle cx="30" cy="30" r="6" fill="${strokeColor}" opacity="0.1"/>
        <g stroke="${strokeColor}" stroke-width="1" opacity="0.15">
          <line x1="30" y1="8" x2="30" y2="14"/>
          <line x1="30" y1="46" x2="30" y2="52"/>
          <line x1="8" y1="30" x2="14" y2="30"/>
          <line x1="46" y1="30" x2="52" y2="30"/>
          <line x1="15.5" y1="15.5" x2="19.5" y2="19.5"/>
          <line x1="40.5" y1="15.5" x2="44.5" y2="19.5"/>
          <line x1="15.5" y1="44.5" x2="19.5" y2="40.5"/>
          <line x1="40.5" y1="44.5" x2="44.5" y2="40.5"/>
        </g>
        <g stroke="${accentColor}" stroke-width="0.8" opacity="0.1">
          <line x1="30" y1="10" x2="30" y2="16"/>
          <line x1="30" y1="44" x2="30" y2="50"/>
          <line x1="10" y1="30" x2="16" y2="30"/>
          <line x1="44" y1="30" x2="50" y2="30"/>
        </g>
      </svg>`;

    case 'piston-telemetry':
      return `<svg viewBox="0 0 140 40" preserveAspectRatio="none">
        <rect x="10" y="5" width="120" height="30" rx="3" stroke="${strokeColor}" stroke-width="1.2" fill="none" opacity="0.18"/>
        <rect x="18" y="13" width="24" height="14" rx="2" fill="${accentColor}" opacity="0.08"/>
        <rect x="58" y="13" width="24" height="14" rx="2" fill="${accentColor}" opacity="0.08"/>
        <rect x="98" y="13" width="24" height="14" rx="2" fill="${accentColor}" opacity="0.08"/>
        <circle cx="30" cy="20" r="8" stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.12"/>
        <circle cx="70" cy="20" r="8" stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.12"/>
        <circle cx="110" cy="20" r="8" stroke="${strokeColor}" stroke-width="1" fill="none" opacity="0.12"/>
        <circle cx="30" cy="20" r="4" fill="${accentColor}" opacity="0.08"/>
        <circle cx="70" cy="20" r="4" fill="${accentColor}" opacity="0.08"/>
        <circle cx="110" cy="20" r="4" fill="${accentColor}" opacity="0.08"/>
        <line x1="10" y1="20" x2="0" y2="20" stroke="${accentColor}" stroke-width="0.6" opacity="0.1" stroke-dasharray="4,4"/>
        <line x1="130" y1="20" x2="140" y2="20" stroke="${accentColor}" stroke-width="0.6" opacity="0.1" stroke-dasharray="4,4"/>
      </svg>`;

    default:
      return '';
  }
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

  // 1. MANUFACTURERS
  INSERT INTO manufacturers (id, name, country) VALUES
  (1, 'Maruti Suzuki', 'India'),
  (2, 'Hyundai', 'South Korea'),
  (3, 'Tata Motors', 'India'),
  (4, 'Mahindra', 'India'),
  (5, 'Toyota', 'Japan'),
  (6, 'Kia', 'South Korea'),
  (7, 'Volkswagen', 'Germany'),
  (8, 'Skoda', 'Czech Republic'),
  (9, 'Honda', 'Japan'),
  (10, 'MG', 'China');

  // 2. MODELS
  INSERT INTO models (id, manufacturer_id, name, body_type, segment) VALUES
  (1, 1, 'Swift', 'hatchback', 'B'),
  (2, 1, 'Brezza', 'suv', 'B'),
  (3, 2, 'Creta', 'suv', 'C'),
  (4, 3, 'Nexon', 'suv', 'B'),
  (5, 4, 'Thar', 'suv', 'C'),
  (6, 5, 'Innova Crysta', 'mpv', 'D'),
  (7, 6, 'Seltos', 'suv', 'C'),
  (8, 7, 'Golf', 'hatchback', 'C'),
  (9, 8, 'Octavia', 'sedan', 'D'),
  (10, 9, 'City', 'sedan', 'B'),
  (11, 10, 'Zs', 'suv', 'C');

  // 3. GENERATIONS
  INSERT INTO generations (id, model_id, name, code, start_year, end_year, platform) VALUES
  (100, 1, '3rd Gen', 'ZC33S', 2018, 2026, 'HEARTECT'),
  (200, 2, '2nd Gen', 'YB', 2022, 2026, 'Global C'),
  (300, 3, '2nd Gen Facelift', 'SU2i', 2020, 2026, 'K2'),
  (400, 4, '1st Gen Facelift', 'X1', 2020, 2026, 'X1'),
  (500, 5, '2nd Gen', 'CK', 2020, 2026, 'H2'),
  (600, 6, 'Facelift', 'AN140', 2020, 2026, 'IMV'),
  (700, 7, '2nd Gen', 'K2', 2021, 2026, 'K2'),
  (800, 8, '8th Gen', 'MK8', 2020, 2026, 'MQB'),
  (900, 9, '4th Gen', 'B8', 2022, 2026, 'MQB'),
  (1000, 10, '5th Gen', 'B16', 2019, 2026, 'H2'),
  (1100, 11, '1st Gen', 'ZS', 2020, 2026, 'SGS');

  // 4. VARIANTS
  INSERT INTO variants (
    id, generation_id, name, trim_level, series, fuel_type, transmission_type, start_year, end_year
  ) VALUES
  (1, 100, 'Maruti Swift LXi', 'Base', 'Swift', 'Petrol', 'Manual', 2020, 2026),
  (2, 200, 'Maruti Brezza VXi', 'Mid', 'Brezza', 'Petrol', 'Automatic', 2021, 2026),
  (3, 300, 'Hyundai Creta SX Diesel', 'Top', 'Creta', 'Diesel', 'Manual', 2020, 2026),
  (4, 400, 'Tata Nexon XZ+ Petrol', 'Top', 'Nexon', 'Petrol', 'Manual', 2020, 2026),
  (5, 500, 'Mahindra Thar 4x4 Diesel', 'Hard Top', 'Thar', 'Diesel', 'Manual', 2020, 2026),
  (6, 600, 'Toyota Innova Crysta 2.4 ZX', 'Luxury', 'Innova Crysta', 'Diesel', 'Manual', 2020, 2026),
  (7, 700, 'Kia Seltos 1.5 Petrol', 'Base', 'Seltos', 'Petrol', 'Manual', 2021, 2026),
  (8, 800, 'Volkswagen Golf 1.4 TSI', 'Base', 'Golf', 'Petrol', 'Automatic', 2020, 2026),
  (9, 900, 'Skoda Octavia 2.0 TDI', 'Base', 'Octavia', 'Diesel', 'Manual', 2020, 2026),
  (10, 1000, 'Honda City 1.5', 'Base', 'City', 'Petrol', 'CVT', 2019, 2026),
  (11, 1100, 'MG Zs 1.5', 'Base', 'Zs', 'Petrol', 'Automatic', 2020, 2026);

  // 5. ENGINES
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
  (6, '2GD-FTV', 'GD', 'Toyota', 2393, 'I4', 4, 4, 'Variable Nozzle Turbo', 'Common Rail', 150, 3400, 343, 1400, 15.6, 'BS6', 'sample'),
  (7, 'G4FG', 'Gamma', 'Hyundai', 1497, 'I4', 4, 4, 'Turbocharged', 'GDI', 160, 6500, 265, 1500, 12.5, 'BS6', 'sample'),
  (8, 'T-Cross', 'EA', 'Volkswagen', 1498, 'I4', 4, 4, 'Turbocharged', 'TSI', 150, 5000, 250, 1500, 13.2, 'BS6', 'sample'),
  (9, 'EA211', 'EA', 'Skoda', 1395, 'I4', 4, 4, 'Turbocharged', 'TSI', 150, 5000, 250, 1500, 13.5, 'BS6', 'sample'),
  (10, 'L12', 'L12', 'Honda', 1199, 'I4', 4, 4, 'Naturally Aspirated', 'PGM-FI', 90, 6000, 145, 4800, 10.3, 'BS6', 'sample'),
  (11, 'MG2', 'MG', 'MG', 1499, 'I4', 4, 4, 'Turbocharged', 'GDI', 170, 6000, 280, 1500, 12.0, 'BS6', 'sample');

  // 6. ENGINE FITMENTS
  INSERT INTO engine_fitments (variant_id, engine_id, is_primary) VALUES
  (1, 1, 1),
  (2, 2, 1),
  (3, 3, 1),
  (4, 4, 1),
  (5, 5, 1),
  (6, 6, 1),
  (7, 7, 1),
  (8, 8, 1),
  (9, 9, 1),
  (10, 10, 1),
  (11, 11, 1);

  // 7. PARTS
  INSERT INTO parts (
    id, oem_part_number, name, category, brand, description, unit_cost, retail_price, stock_quantity, source
  ) VALUES
  (1, '16510M68K00', 'OEM Oil Filter - K-Series', 'filters', 'Maruti Genuine Parts', 'Standard oil filter for K12N/K15C', 120.00, 250.00, 50, 'sample'),
  (2, '263202F010', 'Hyundai U2 CRDi Oil Filter', 'filters', 'Hyundai Mobis', 'Cartridge type oil filter for 1.5L diesel', 310.00, 550.00, 40, 'sample'),
  (3, '28113H8100', 'Creta Diesel Air Filter', 'filters', 'Hyundai Mobis', 'Engine air intake filtration element', 450.00, 850.00, 25, 'sample'),
  (4, '2790099901', 'Mahindra Thar mHawk Oil Filter', 'filters', 'Mahindra Genuine', 'Heavy duty oil filter for 2.2L diesel', 380.00, 700.00, 30, 'sample'),
  (5, '041520W040', 'Toyota Innova Crysta Oil Filter', 'filters', 'Toyota Genuine Parts', 'Element filter for 2GD-FTV engine', 520.00, 990.00, 35, 'sample'),
  (6, '55810M68P00', 'Front Brake Pad Set - Swift/Brezza', 'brakes', 'Brembo', 'Low-dust semi-metallic brake pads', 1200.00, 2400.00, 20, 'sample'),
  (7, 'S51-1111', 'Kia Seltos Oil Filter', 'filters', 'Kia Genuine', 'Standard oil filter for 1.5L petrol', 180.00, 350.00, 30, 'sample'),
  (8, 'VAG-06D', 'Volkswagen Golf Air Filter', 'filters', 'VW Genuine', 'Engine air filter for TSI engine', 250.00, 450.00, 25, 'sample'),
  (9, 'SKD-001', 'Skoda Octavia Oil Filter', 'filters', 'Skoda Genuine', 'Oil filter for EA211 engine', 220.00, 380.00, 20, 'sample'),
  (10, 'HON-08H', 'Honda City Air Filter', 'filters', 'Honda Genuine', 'Air filter for L12 engine', 180.00, 320.00, 25, 'sample'),
  (11, 'MG-101', 'MG Zs Oil Filter', 'filters', 'MG Genuine', 'Oil filter for MG2 engine', 190.00, 340.00, 20, 'sample');

    id, oem_part_number, name, category, brand, description, unit_cost, retail_price, stock_quantity, source
  ) VALUES
  (1, '16510M68K00', 'OEM Oil Filter - K-Series', 'filters', 'Maruti Genuine Parts', 'Standard oil filter for K12N/K15C', 120.00, 250.00, 50, 'sample'),
  (2, '263202F010', 'Hyundai U2 CRDi Oil Filter', 'filters', 'Hyundai Mobis', 'Cartridge type oil filter for 1.5L diesel', 310.00, 550.00, 40, 'sample'),
  (3, '28113H8100', 'Creta Diesel Air Filter', 'filters', 'Hyundai Mobis', 'Engine air intake filtration element', 450.00, 850.00, 25, 'sample'),
  (4, '2790099901', 'Mahindra Thar mHawk Oil Filter', 'filters', 'Mahindra Genuine', 'Heavy duty oil filter for 2.2L diesel', 380.00, 700.00, 30, 'sample'),
  (5, '041520W040', 'Toyota Innova Crysta Oil Filter', 'filters', 'Toyota Genuine Parts', 'Element filter for 2GD-FTV engine', 520.00, 990.00, 35, 'sample'),
  (6, '55810M68P00', 'Front Brake Pad Set - Swift/Brezza', 'brakes', 'Brembo', 'Low-dust semi-metallic brake pads', 1200.00, 2400.00, 20, 'sample');

  // 8. PART COMPATIBILITY MAPPING
  INSERT INTO part_compatibility (
    part_id, variant_id, engine_id, fitment_note, confidence_level
  ) VALUES
  (1, 1, 1, 'Fits Swift LXi K12N', 'verified'),
  (1, 2, 2, 'Fits Brezza VXi K15C', 'verified'),
  (2, 3, 3, 'Fits Creta 1.5L Diesel', 'verified'),
  (3, 3, 3, 'Fits Creta air box layout', 'verified'),
  (4, 5, 5, 'Fits Thar 2.2 mHawk', 'verified'),
  (5, 6, 6, 'Fits Innova Crysta 2.4L', 'verified'),
  (6, 1, 1, 'Standard front disc brake fitment', 'verified'),
  (7, 7, 7, 'Fits Seltos 1.5 petrol', 'verified'),
  (8, 8, 8, 'Fits Golf 1.4 TSI', 'verified'),
  (9, 9, 9, 'Fits Octavia 2.0 TDI', 'verified'),
  (10, 10, 10, 'Fits City 1.5 petrol', 'verified'),
  (11, 11, 11, 'Fits Zs 1.5 petrol', 'verified');

  // Re-enable constraint checks for standard operation safety
  db.exec(`PRAGMA foreign_keys = ON;`);

  console.log("🟢 Test workshop variants successfully injected into local database!");
} catch (seedError) {
  console.log("ℹ Easton Seeding status:", (seedError as Error).message);
}
  DELETE FROM generations;
  DELETE FROM models;
  DELETE FROM manufacturers;

  -- 1. MANUFACTURERS
      INSERT INTO manufacturers (id, name, country) VALUES
      (1, 'Maruti Suzuki', 'India'),
      (2, 'Hyundai', 'South Korea'),
      (3, 'Tata Motors', 'India'),
      (4, 'Mahindra', 'India'),
      (5, 'Toyota', 'Japan'),
      (6, 'Kia', 'South Korea'),
      (7, 'Volkswagen', 'Germany'),
      (8, 'Skoda', 'Czech Republic'),
      (9, 'Honda', 'Japan'),
      (10, 'MG', 'China');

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
      (6, 5, 'Innova Crysta', 'mpv', 'D'),
      (7, 6, 'Seltos', 'suv', 'C'),
      (8, 7, 'Golf', 'hatchback', 'C'),
      (9, 8, 'Octavia', 'sedan', 'D'),
      (10, 9, 'City', 'sedan', 'B'),
      (11, 10, 'Zs', 'suv', 'C');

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
app.use('/api/overlays', (await import('./routes/overlays.js')).default);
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
