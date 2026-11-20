export type Brand = 'hyundai' | 'mahindra' | 'maruti_suzuki' | 'tata' | 'toyota' | 'kia' | 'volkswagen' | 'skoda' | 'honda';

export type PartCategory = 'Engine' | 'Brakes' | 'Suspension' | 'Body & Lighting' | 'Electrical & Sensors' | 'Cooling & HVAC' | 'General';

export type PositionTag = 'Front' | 'Rear' | 'LH' | 'RH' | 'Front LH' | 'Front RH' | 'Rear LH' | 'Rear RH' | 'Universal';

export interface AftermarketBrand {
  brandName: string; // e.g. "Bosch", "TWR", "Mando", "Valeo", "Brembo", "Monroe"
  partNumber: string;
  priceInr?: number;
}

export interface DetailedVehiclePart {
  part_name: string;
  oem_part_number: string;
  price_inr: number;
  category?: PartCategory;
  position?: PositionTag;
  aftermarketBrands?: AftermarketBrand[];
  engineCode?: string;
  transmission?: 'MT' | 'AT' | 'AMT' | 'DCT' | 'CVT' | 'All';
  compatibleModels?: string[];
  fitmentNote?: string;
}

export interface EngineFamily {
  family: string;
  code: string;
  displacement: number;
  fuel: string;
  power: number;
  torque: number;
}

export interface Part {
  name: string;
  oem: string;
  price: number;
  category: string;
  fits: string[];
}

export interface Model {
  name: string;
  series: string[];
  years: number[];
  engineFamilies: EngineFamily[];
  parts: Part[];
}

export interface VehicleData {
  brand: string;
  models: Model[];
}
