import { Brand, VehicleData } from '../types/parts';

export const partsDatabase: Record<Brand, VehicleData> = {
  maruti_suzuki: {
    brand: 'Maruti Suzuki',
    models: [
      {
        name: 'Swift',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: Array.from({ length: 2026 - 2010 + 1 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: 'K12N', code: 'K12N 1.2', displacement: 1197, fuel: 'Petrol', power: 90, torque: 113 },
          { family: 'D12A', code: 'D12A 1.2 Diesel', displacement: 1248, fuel: 'Diesel', power: 90, torque: 200 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '16510-78K00', price: 399, category: 'Engine', fits: ['Swift 2010-2026'] },
          { name: 'Air Filter', oem: '13780-78K00', price: 699, category: 'Engine', fits: ['Swift 2010-2026'] }
        ]
      },
      {
        name: 'Baleno',
        series: ['Sigma', 'Delta', 'Zeta', 'Alpha'],
        years: Array.from({ length: 2026 - 2015 + 1 }, (_, i) => 2015 + i),
        engineFamilies: [
          { family: 'K12N', code: 'K12N 1.2', displacement: 1197, fuel: 'Petrol', power: 90, torque: 113 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '16510-78K00', price: 399, category: 'Engine', fits: ['Baleno 2015-2026'] }
        ]
      }
    ]
  },
  hyundai: {
    brand: 'Hyundai',
    models: [
      {
        name: 'Creta',
        series: ['E', 'EX', 'S', 'SX', 'SX(O)'],
        years: Array.from({ length: 2026 - 2015 + 1 }, (_, i) => 2015 + i),
        engineFamilies: [
          { family: 'Kappa', code: 'Kappa 1.5', displacement: 1497, fuel: 'Petrol', power: 115, torque: 144 },
          { family: 'U', code: 'U 1.5 CRDi', displacement: 1493, fuel: 'Diesel', power: 115, torque: 250 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '26350-2B100', price: 549, category: 'Engine', fits: ['Creta 2015-2026'] }
        ]
      }
    ]
  },
  tata: {
    brand: 'Tata Motors',
    models: [
      {
        name: 'Nexon',
        series: ['XE', 'XM', 'XZ', 'XZ+', 'Creative', 'Fearless'],
        years: Array.from({ length: 2026 - 2017 + 1 }, (_, i) => 2017 + i),
        engineFamilies: [
          { family: 'Revotron', code: 'Revotron 1.2 Turbo', displacement: 1199, fuel: 'Petrol', power: 120, torque: 170 },
          { family: 'Revotorq', code: 'Revotorq 1.5 Diesel', displacement: 1497, fuel: 'Diesel', power: 115, torque: 260 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '279608100102', price: 599, category: 'Engine', fits: ['Nexon 2017-2026'] }
        ]
      }
    ]
  },
  mahindra: {
    brand: 'Mahindra',
    models: [
      {
        name: 'XUV700',
        series: ['MX', 'AX3', 'AX5', 'AX7', 'AX7L'],
        years: Array.from({ length: 2026 - 2021 + 1 }, (_, i) => 2021 + i),
        engineFamilies: [
          { family: 'mStallion', code: 'mStallion 2.0 Turbo', displacement: 1997, fuel: 'Petrol', power: 200, torque: 380 },
          { family: 'mHawk', code: 'mHawk 2.2 CRDi', displacement: 2184, fuel: 'Diesel', power: 185, torque: 420 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '0307AA01590N', price: 799, category: 'Engine', fits: ['XUV700 2021-2026'] }
        ]
      }
    ]
  },
  toyota: {
    brand: 'Toyota',
    models: [
      {
        name: 'Innova Hycross',
        series: ['GX', 'VX', 'ZX', 'ZX(O)'],
        years: Array.from({ length: 2026 - 2022 + 1 }, (_, i) => 2022 + i),
        engineFamilies: [
          { family: 'TNGA', code: '2.0 TNGA Hybrid', displacement: 1987, fuel: 'Hybrid', power: 186, torque: 206 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '90915-YZZN2', price: 899, category: 'Engine', fits: ['Innova Hycross 2022-2026'] }
        ]
      }
    ]
  },
  kia: {
    brand: 'Kia',
    models: [
      {
        name: 'Seltos',
        series: ['HTE', 'HTK', 'HTX', 'GTX', 'X-Line'],
        years: Array.from({ length: 2026 - 2019 + 1 }, (_, i) => 2019 + i),
        engineFamilies: [
          { family: 'Smartstream', code: 'Smartstream 1.5 Turbo', displacement: 1482, fuel: 'Petrol', power: 160, torque: 253 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '26350-2B000', price: 549, category: 'Engine', fits: ['Seltos 2019-2026'] }
        ]
      }
    ]
  },
  honda: {
    brand: 'Honda',
    models: [
      {
        name: 'City',
        series: ['SV', 'V', 'VX', 'ZX'],
        years: Array.from({ length: 2026 - 2010 + 1 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: 'L15B', code: 'L15B 1.5 i-VTEC', displacement: 1498, fuel: 'Petrol', power: 121, torque: 145 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '15400-RTA-003', price: 599, category: 'Engine', fits: ['City 2010-2026'] }
        ]
      }
    ]
  },
  volkswagen: {
    brand: 'Volkswagen',
    models: [
      {
        name: 'Virtus',
        series: ['Comfortline', 'Highline', 'GT'],
        years: Array.from({ length: 2026 - 2022 + 1 }, (_, i) => 2022 + i),
        engineFamilies: [
          { family: 'EA211', code: 'EA211 1.0 TSI', displacement: 999, fuel: 'Petrol', power: 115, torque: 178 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '06L 115 562', price: 699, category: 'Engine', fits: ['Virtus 2022-2026'] }
        ]
      }
    ]
  },
  skoda: {
    brand: 'Skoda',
    models: [
      {
        name: 'Kushaq',
        series: ['Active', 'Ambition', 'Style', 'Monte Carlo'],
        years: Array.from({ length: 2026 - 2021 + 1 }, (_, i) => 2021 + i),
        engineFamilies: [
          { family: 'EA211', code: 'EA211 1.0 TSI', displacement: 999, fuel: 'Petrol', power: 115, torque: 178 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '06L 115 562', price: 699, category: 'Engine', fits: ['Kushaq 2021-2026'] }
        ]
      }
    ]
  }
};

export const getAllBrands = (): Brand[] => Object.keys(partsDatabase) as Brand[];
export const getBrandModels = (brand: Brand): any[] => partsDatabase[brand]?.models || [];
