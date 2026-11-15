-- Workshop App Database Schema
-- Normalized schema for Indian-market vehicle intelligence & parts catalogue
-- All sample data is clearly marked with source='sample' and verified=false

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- ============================================================
-- CORE VEHICLE HIERARCHY
-- ============================================================

CREATE TABLE IF NOT EXISTS manufacturers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  country TEXT,
  logo_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS models (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  manufacturer_id INTEGER NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  body_type TEXT, -- hatchback, sedan, suv, mpv, pickup, van, coupe, convertible
  segment TEXT,   -- A, B, C, D, E, F, J, M, S
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(manufacturer_id, name)
);

CREATE TABLE IF NOT EXISTS generations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  model_id INTEGER NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  name TEXT NOT NULL,           -- e.g., "3rd Gen", "Facelift 2022"
  code TEXT,                    -- manufacturer internal code
  start_year INTEGER NOT NULL,
  end_year INTEGER,             -- NULL = current
  platform TEXT,                -- shared platform/chassis code
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(model_id, name)
);

CREATE TABLE IF NOT EXISTS variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  generation_id INTEGER NOT NULL REFERENCES generations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,           -- e.g., "LXI", "VXI", "ZXI", "Sport", "Limited"
  trim_level TEXT,              -- base, mid, high, premium
  series TEXT,                  -- e.g., "Swift", "Brezza", "Creta" - model series for filtering
  fuel_type TEXT NOT NULL,      -- petrol, diesel, cng, lpg, hybrid, electric
  transmission_type TEXT NOT NULL, -- manual, amt, cvt, dct, torque_converter, automatic
  drive_type TEXT DEFAULT 'fwd', -- fwd, rwd, awd, 4wd
  start_year INTEGER NOT NULL,
  end_year INTEGER,             -- NULL = current
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(generation_id, name, fuel_type, transmission_type)
);

-- ============================================================
-- ENGINE DATABASE (separate from variants - many-to-many)
-- ============================================================

CREATE TABLE IF NOT EXISTS engines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,    -- e.g., "K12M", "1.2 Kappa", "R18A", "mHawk"
  family TEXT,                  -- e.g., "K-Series", "Kappa", "Revotron", "mHawk"
  manufacturer TEXT NOT NULL,   -- engine manufacturer (may differ from vehicle)
  displacement_cc INTEGER NOT NULL,
  configuration TEXT NOT NULL,  -- inline3, inline4, v6, v8, boxer4, rotary, electric
  cylinders INTEGER NOT NULL,
  valves_per_cylinder INTEGER DEFAULT 4,
  aspiration TEXT NOT NULL,     -- naturally_aspirated, turbocharged, supercharged, twin_turbo
  fuel_system TEXT NOT NULL,    -- mpfi, direct_injection, crdi, carburetor, electric
  max_power_ps REAL,            -- metric horsepower
  max_power_rpm INTEGER,
  max_torque_nm REAL,
  max_torque_rpm INTEGER,
  compression_ratio REAL,
  bore_mm REAL,
  stroke_mm REAL,
  block_material TEXT,          -- aluminum, cast_iron
  head_material TEXT,           -- aluminum, cast_iron
  timing_drive TEXT,            -- timing_belt, timing_chain, gear_drive
  timing_interval_km INTEGER,   -- replacement interval in km
  oil_capacity_l REAL,
  oil_specification TEXT,       -- e.g., "5W-30 API SN", "0W-20 API SP"
  coolant_capacity_l REAL,
  coolant_specification TEXT,   -- e.g., "Ethylene Glycol 50/50"
  spark_plug_type TEXT,         -- e.g., "NGK ILZKR7B11"
  spark_plug_gap_mm REAL,
  glow_plug_type TEXT,          -- for diesel
  emission_standard TEXT,       -- BS4, BS6, BS6 Phase 2, Euro 6
  start_year INTEGER,
  end_year INTEGER,
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'sample', -- sample, oem, aftermarket, user, imported
  verified BOOLEAN NOT NULL DEFAULT 0,
  verified_at TEXT,
  verified_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS engine_fitments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  engine_id INTEGER NOT NULL REFERENCES engines(id) ON DELETE CASCADE,
  variant_id INTEGER NOT NULL REFERENCES variants(id) ON DELETE CASCADE,
  is_primary BOOLEAN NOT NULL DEFAULT 1, -- one primary engine per variant
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'sample',
  verified BOOLEAN NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(engine_id, variant_id)
);

-- ============================================================
-- PARTS CATALOGUE
-- ============================================================

CREATE TABLE IF NOT EXISTS parts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,       -- routine_service, engine, braking, suspension, electrical, clutch_transmission, cooling, ac, exhaust, fuel, body
  subcategory TEXT,             -- e.g., "oil_filter", "air_filter", "brake_pad_front", "shock_absorber_front"
  brand TEXT,                   -- OEM brand (e.g., "Mahle", "Bosch", "Mando", "Lucas TVS")
  oem_part_number TEXT,         -- Original Equipment Manufacturer number
  aftermarket_numbers TEXT,     -- JSON array of aftermarket part numbers
  description TEXT,
  specifications TEXT,          -- JSON: dimensions, weight, material, etc.
  position TEXT,                -- front, rear, left, right, front_left, front_right, rear_left, rear_right
  quantity_per_vehicle INTEGER DEFAULT 1,
  unit TEXT DEFAULT 'pcs',      -- pcs, liters, kg, set, kit
  unit_cost REAL,
  retail_price REAL,
  stock_quantity INTEGER default 0,
  oem_or_aftermarket TEXT,      -- oem, aftermarket, equivalent
  compatibility_notes TEXT,
  source TEXT NOT NULL DEFAULT 'sample',
  verified BOOLEAN NOT NULL DEFAULT 0,
  verified_at TEXT,
  verified_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS part_compatibility (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  part_id INTEGER NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES variants(id) ON DELETE CASCADE,
  engine_id INTEGER REFERENCES engines(id) ON DELETE CASCADE,
  generation_id INTEGER REFERENCES generations(id) ON DELETE CASCADE,
  model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
  manufacturer_id INTEGER REFERENCES manufacturers(id) ON DELETE CASCADE,
  start_year INTEGER,
  end_year INTEGER,
  fitment_type TEXT NOT NULL DEFAULT 'exact', -- exact, compatible, supersedes, probable, unknown
  fitment_notes TEXT, -- e.g., "fits only with 1.2L K12M engine", "supersedes part #12345", "may require modification"
  confidence INTEGER DEFAULT 80, -- 0-100
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'sample',
  verified BOOLEAN NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(part_id, variant_id, engine_id)
);

-- ============================================================
-- MAINTENANCE SCHEDULES & SERVICE CHECKLISTS
-- ============================================================

CREATE TABLE IF NOT EXISTS service_intervals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  variant_id INTEGER REFERENCES variants(id) ON DELETE CASCADE,
  engine_id INTEGER REFERENCES engines(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL,   -- basic, periodic, major, custom
  interval_km INTEGER NOT NULL,
  interval_months INTEGER,
  description TEXT,
  is_mandatory BOOLEAN NOT NULL DEFAULT 1,
  source TEXT NOT NULL DEFAULT 'sample',
  verified BOOLEAN NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS service_interval_parts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  interval_id INTEGER NOT NULL REFERENCES service_intervals(id) ON DELETE CASCADE,
  part_id INTEGER NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  is_mandatory BOOLEAN NOT NULL DEFAULT 1,
  condition TEXT,               -- e.g., "if due per schedule", "if contaminated", "inspect and replace if worn"
  notes TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- PERSONAL GARAGE & SERVICE HISTORY
-- ============================================================

CREATE TABLE IF NOT EXISTS saved_vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_number TEXT,     -- Indian format: MH02AB1234
  vin TEXT,
  variant_id INTEGER NOT NULL REFERENCES variants(id) ON DELETE RESTRICT,
  engine_id INTEGER REFERENCES engines(id) ON DELETE SET NULL,
  nickname TEXT,                -- user-friendly name: "Mom's Swift", "Work Van"
  current_odometer_km INTEGER DEFAULT 0,
  purchase_date TEXT,
  purchase_odometer_km INTEGER,
  color TEXT,
  insurance_expiry TEXT,
  pollution_expiry TEXT,        -- PUC certificate
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(registration_number)
);

CREATE TABLE IF NOT EXISTS service_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  saved_vehicle_id INTEGER NOT NULL REFERENCES saved_vehicles(id) ON DELETE CASCADE,
  service_date TEXT NOT NULL,
  odometer_km INTEGER NOT NULL,
  service_type TEXT NOT NULL,   -- basic, periodic, major, repair, inspection
  workshop_name TEXT,
  workshop_contact TEXT,
  total_cost REAL,
  description TEXT,
  next_service_due_km INTEGER,
  next_service_due_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS service_record_parts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_record_id INTEGER NOT NULL REFERENCES service_records(id) ON DELETE CASCADE,
  part_id INTEGER NOT NULL REFERENCES parts(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_cost REAL,
  total_cost REAL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- DATA SOURCES & VERIFICATION TRACKING
-- ============================================================

CREATE TABLE IF NOT EXISTS data_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,    -- e.g., "Maruti Suzuki Parts Catalogue 2024", "User entry", "Team-BHP thread #12345"
  type TEXT NOT NULL,           -- oem_catalogue, service_manual, parts_catalogue, forum, website, user_entry, imported_file
  url TEXT,
  document_reference TEXT,      -- page number, section, part number reference
  access_date TEXT,
  reliability INTEGER DEFAULT 70, -- 0-100
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS verification_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,     -- engines, parts, variants, etc.
  record_id INTEGER NOT NULL,
  field_name TEXT,              -- NULL = whole record
  old_value TEXT,
  new_value TEXT,
  verified_by TEXT NOT NULL,
  verification_status TEXT NOT NULL, -- verified, disputed, corrected
  source_id INTEGER REFERENCES data_sources(id),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_variants_generation ON variants(generation_id);
CREATE INDEX IF NOT EXISTS idx_variants_fuel_transmission ON variants(fuel_type, transmission_type);
CREATE INDEX IF NOT EXISTS idx_engines_code ON engines(code);
CREATE INDEX IF NOT EXISTS idx_engines_family ON engines(family);
CREATE INDEX IF NOT EXISTS idx_engine_fitments_variant ON engine_fitments(variant_id);
CREATE INDEX IF NOT EXISTS idx_engine_fitments_engine ON engine_fitments(engine_id);
CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category);
CREATE INDEX IF NOT EXISTS idx_parts_subcategory ON parts(subcategory);
CREATE INDEX IF NOT EXISTS idx_parts_oem_number ON parts(oem_part_number);
CREATE INDEX IF NOT EXISTS idx_part_compatibility_variant ON part_compatibility(variant_id);
CREATE INDEX IF NOT EXISTS idx_part_compatibility_engine ON part_compatibility(engine_id);
CREATE INDEX IF NOT EXISTS idx_part_compatibility_generation ON part_compatibility(generation_id);
CREATE INDEX IF NOT EXISTS idx_part_compatibility_model ON part_compatibility(model_id);
CREATE INDEX IF NOT EXISTS idx_part_compatibility_manufacturer ON part_compatibility(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_saved_vehicles_registration ON saved_vehicles(registration_number);
CREATE INDEX IF NOT EXISTS idx_saved_vehicles_variant ON saved_vehicles(variant_id);
CREATE INDEX IF NOT EXISTS idx_service_records_vehicle ON service_records(saved_vehicle_id);
CREATE INDEX IF NOT EXISTS idx_service_records_date ON service_records(service_date);
CREATE INDEX IF NOT EXISTS idx_verifiion_log_record ON verification_log(table_name, record_id);