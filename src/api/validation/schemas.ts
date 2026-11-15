import { z } from 'zod';

// Indian registration number: e.g. MH02AB1234, DL1CA1234, KA51AB1234
export const regNumberSchema = z.string()
  .regex(/^[A-Z]{2}\d{1,2}[A-Z]{1,2}\d{1,4}$/, 'Invalid Indian registration format. Expected: MH02AB1234')
  .transform(s => s.toUpperCase().trim());

export const searchQuerySchema = z.object({
  query: z.string().min(1, 'Search query required').optional(),
  manufacturer: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  year_min: z.coerce.number().int().min(1900).max(2100).optional(),
  year_max: z.coerce.number().int().min(1900).max(2100).optional(),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
  engineCode: z.string().optional(),
  engine_family: z.string().optional(),
  engine_capacity_min: z.coerce.number().int().min(0).max(10000).optional(),
  engine_capacity_max: z.coerce.number().int().min(0).max(10000).optional(),
  series: z.string().optional(),
  price_min: z.coerce.number().min(0).optional(),
  price_max: z.coerce.number().min(0).optional(),
  compatibility: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const manufacturerSchema = z.object({
  name: z.string().min(1, 'Name required').max(100),
  country: z.string().max(100).optional(),
  logo_url: z.string().url().optional(),
});

export const modelSchema = z.object({
  manufacturer_id: z.number().int().positive(),
  name: z.string().min(1, 'Name required').max(100),
  body_type: z.string().max(50).optional(),
  segment: z.string().max(10).optional(),
});

export const generationSchema = z.object({
  model_id: z.number().int().positive(),
  name: z.string().min(1, 'Name required').max(100),
  code: z.string().max(50).optional(),
  start_year: z.number().int().min(1900).max(2100),
  end_year: z.number().int().min(1900).max(2100).optional(),
  platform: z.string().max(50).optional(),
});

export const variantSchema = z.object({
  generation_id: z.number().int().positive(),
  name: z.string().min(1, 'Name required').max(50),
  trim_level: z.string().max(50).optional(),
  fuel_type: z.enum(['petrol', 'diesel', 'cng', 'lpg', 'hybrid', 'electric']),
  transmission_type: z.enum(['manual', 'amt', 'cvt', 'dct', 'torque_converter', 'automatic']),
  drive_type: z.enum(['fwd', 'rwd', 'awd', '4wd']).default('fwd'),
  start_year: z.number().int().min(1900).max(2100),
  end_year: z.number().int().min(1900).max(2100).optional(),
});

export const engineSchema = z.object({
  code: z.string().min(1, 'Engine code required').max(50),
  family: z.string().max(100).optional(),
  manufacturer: z.string().min(1, 'Manufacturer required').max(100),
  displacement_cc: z.number().int().positive().max(10000),
  configuration: z.string().min(1).max(50),
  cylinders: z.number().int().min(1).max(16),
  valves_per_cylinder: z.number().int().min(2).max(5).default(4),
  aspiration: z.enum(['naturally_aspirated', 'turbocharged', 'supercharged', 'twin_turbo']),
  fuel_system: z.enum(['mpfi', 'direct_injection', 'crdi', 'carburetor', 'electric']),
  max_power_ps: z.number().positive().optional(),
  max_power_rpm: z.number().int().positive().optional(),
  max_torque_nm: z.number().positive().optional(),
  max_torque_rpm: z.number().int().positive().optional(),
  compression_ratio: z.number().positive().optional(),
  bore_mm: z.number().positive().optional(),
  stroke_mm: z.number().positive().optional(),
  block_material: z.string().max(50).optional(),
  head_material: z.string().max(50).optional(),
  timing_drive: z.enum(['timing_belt', 'timing_chain', 'gear_drive']).optional(),
  timing_interval_km: z.number().int().positive().optional(),
  oil_capacity_l: z.number().positive().optional(),
  oil_specification: z.string().max(100).optional(),
  coolant_capacity_l: z.number().positive().optional(),
  coolant_specification: z.string().max(100).optional(),
  spark_plug_type: z.string().max(100).optional(),
  spark_plug_gap_mm: z.number().positive().optional(),
  glow_plug_type: z.string().max(100).optional(),
  emission_standard: z.string().max(50).optional(),
  start_year: z.number().int().optional(),
  end_year: z.number().int().optional(),
  notes: z.string().max(2000).optional(),
  source: z.string().default('sample'),
  verified: z.boolean().default(false),
});

export const partSchema = z.object({
  name: z.string().min(1, 'Part name required').max(200),
  category: z.string().min(1).max(50),
  subcategory: z.string().max(100).optional(),
  brand: z.string().max(100).optional(),
  oem_part_number: z.string().max(100).optional(),
  aftermarket_numbers: z.array(z.string()).optional(),
  description: z.string().max(2000).optional(),
  position: z.string().max(50).optional(),
  quantity_per_vehicle: z.number().int().min(1).default(1),
  unit: z.string().max(20).default('pcs'),
  oem_or_aftermarket: z.string().max(20).optional(),
  compatibility_notes: z.string().max(2000).optional(),
  source: z.string().default('sample'),
  verified: z.boolean().default(false),
});

export const savedVehicleSchema = z.object({
  registration_number: regNumberSchema.optional(),
  vin: z.string().max(50).optional(),
  variant_id: z.number().int().positive(),
  engine_id: z.number().int().positive().optional(),
  nickname: z.string().max(100).optional(),
  current_odometer_km: z.number().int().min(0).default(0),
  purchase_date: z.string().optional(),
  purchase_odometer_km: z.number().int().min(0).optional(),
  color: z.string().max(50).optional(),
  insurance_expiry: z.string().optional(),
  pollution_expiry: z.string().optional(),
  notes: z.string().max(2000).optional(),
});

export const serviceRecordSchema = z.object({
  saved_vehicle_id: z.number().int().positive(),
  service_date: z.string().min(1, 'Service date required'),
  odometer_km: z.number().int().min(0),
  service_type: z.string().min(1).max(50),
  workshop_name: z.string().max(200).optional(),
  workshop_contact: z.string().max(100).optional(),
  total_cost: z.number().positive().optional(),
  description: z.string().max(2000).optional(),
  next_service_due_km: z.number().int().positive().optional(),
  next_service_due_date: z.string().optional(),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const errorSchema = z.object({
  error: z.string(),
  details: z.string().optional(),
});

export const successSchema = z.object({
  success: z.boolean().default(true),
  message: z.string().optional(),
});