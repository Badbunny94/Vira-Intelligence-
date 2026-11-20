export type PartCategory =
  | 'Engine'
  | 'Braking'
  | 'Suspension'
  | 'Body & Lighting'
  | 'Electrical'
  | 'Cooling & HVAC'
  | 'General';

export type PositionTag =
  | 'Front'
  | 'Rear'
  | 'LH'
  | 'RH'
  | 'Front LH'
  | 'Front RH'
  | 'Rear LH'
  | 'Rear RH'
  | 'Universal';

export interface VehiclePart {
  part_name: string;
  oem_part_number: string;
  price_inr: number;
  category?: PartCategory;
  subCategory?: string;
  position?: PositionTag;
  engineCode?: string;
  transmission?: 'MT' | 'AT' | 'All';
  aftermarketEquivalents?: string[];
  compatibleModels?: string[];
  fitmentWarning?: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  series: string;
  engine_family: string;
  engine_cc: string;
  model_years: string;
  fuel_type: 'Petrol' | 'Diesel' | 'CNG' | 'Hybrid' | 'Electric';
  transmission_type: 'MT' | 'AT' | 'AMT' | 'DCT' | 'CVT';
  power: string;
  torque: string;
  parts: VehiclePart[];
}

export type Part = Vehicle;
