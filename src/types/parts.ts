export type Brand = 'hyundai' | 'mahindra' | 'maruti_suzuki' | 'tata' | 'toyota' | 'kia' | 'volkswagen' | 'skoda' | 'honda';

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
