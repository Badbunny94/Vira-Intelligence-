import { Brand, VehicleData } from '../types/parts';

export const partsDatabase: Record<string, VehicleData> = {
  maruti_suzuki: {
    brand: 'Maruti Suzuki',
    models: [
      {
        name: 'Swift',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: 'K12N Dualjet', code: 'K12N', displacement: 1197, fuel: 'Petrol', power: 90, torque: 113 },
          { family: 'DDiS 190', code: 'D13A', displacement: 1248, fuel: 'Diesel', power: 75, torque: 190 },
          { family: 'Z-Series 1.2', code: 'Z12E', displacement: 1197, fuel: 'Petrol', power: 82, torque: 112 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '16510M68K00', price: 399, category: 'Engine', fits: ['Swift 2010-2026'] },
          { name: 'Front Brake Pads', oem: '55810M78L00', price: 1890, category: 'Brakes', fits: ['Swift 2010-2026'] }
        ]
      },
      {
        name: 'Baleno',
        series: ['Sigma', 'Delta', 'Zeta', 'Alpha'],
        years: Array.from({ length: 12 }, (_, i) => 2015 + i),
        engineFamilies: [
          { family: 'K12N Dualjet', code: 'K12N', displacement: 1197, fuel: 'Petrol', power: 90, torque: 113 },
          { family: '1.0 Boosterjet', code: 'K10C-T', displacement: 998, fuel: 'Petrol', power: 102, torque: 150 }
        ],
        parts: [
          { name: 'Air Filter Element', oem: '13780M74P00', price: 450, category: 'Engine', fits: ['Baleno 2015-2026'] }
        ]
      },
      {
        name: 'Brezza / Vitara Brezza',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: Array.from({ length: 11 }, (_, i) => 2016 + i),
        engineFamilies: [
          { family: 'K15C Smart Hybrid', code: 'K15C', displacement: 1462, fuel: 'Petrol', power: 103, torque: 137 },
          { family: 'DDiS 200', code: 'D20A', displacement: 1248, fuel: 'Diesel', power: 90, torque: 200 }
        ],
        parts: [
          { name: 'Front Shock Absorber', oem: '41601M79M00', price: 2850, category: 'Suspension', fits: ['Brezza 2016-2026'] }
        ]
      },
      {
        name: 'Grand Vitara',
        series: ['Sigma', 'Delta', 'Zeta', 'Alpha', 'Intelligent Electric Hybrid'],
        years: Array.from({ length: 5 }, (_, i) => 2022 + i),
        engineFamilies: [
          { family: '1.5 Hybrid (TNGA)', code: 'M15A-FXE', displacement: 1490, fuel: 'Hybrid', power: 116, torque: 141 },
          { family: 'K15C Smart Hybrid', code: 'K15C', displacement: 1462, fuel: 'Petrol', power: 103, torque: 137 }
        ],
        parts: [
          { name: 'Hybrid Battery Filter', oem: '99000M24120', price: 1200, category: 'Electrical', fits: ['Grand Vitara 2022-2026'] }
        ]
      },
      {
        name: 'Fronx',
        series: ['Sigma', 'Delta', 'Delta+', 'Zeta', 'Alpha'],
        years: Array.from({ length: 4 }, (_, i) => 2023 + i),
        engineFamilies: [
          { family: '1.0 Turbo Boosterjet', code: 'K10C-T', displacement: 998, fuel: 'Petrol', power: 100, torque: 147 },
          { family: '1.2 K-Series Dualjet', code: 'K12N', displacement: 1197, fuel: 'Petrol', power: 90, torque: 113 }
        ],
        parts: [
          { name: 'Turbocharger Gasket Kit', oem: '13910M68P00', price: 2100, category: 'Engine', fits: ['Fronx 2023-2026'] }
        ]
      }
    ]
  },
  hyundai: {
    brand: 'Hyundai',
    models: [
      {
        name: 'Creta',
        series: ['E', 'EX', 'S', 'SX', 'SX(O)', 'N Line'],
        years: Array.from({ length: 12 }, (_, i) => 2015 + i),
        engineFamilies: [
          { family: '1.5 Kappa Turbo GDi', code: 'G4FS', displacement: 1482, fuel: 'Petrol', power: 160, torque: 253 },
          { family: '1.5 U2 CRDi Diesel', code: 'D4FA', displacement: 1493, fuel: 'Diesel', power: 116, torque: 250 },
          { family: '1.5 MPi Petrol', code: 'G4FL', displacement: 1497, fuel: 'Petrol', power: 115, torque: 144 }
        ],
        parts: [
          { name: 'Engine Oil Filter (CRDi)', oem: '26320-2A500', price: 580, category: 'Engine', fits: ['Creta 2015-2026'] },
          { name: 'Front Brake Disc Set', oem: '51712-A3000', price: 4200, category: 'Brakes', fits: ['Creta 2015-2026'] }
        ]
      },
      {
        name: 'Venue',
        series: ['E', 'S', 'S+', 'SX', 'SX(O)', 'N Line'],
        years: Array.from({ length: 8 }, (_, i) => 2019 + i),
        engineFamilies: [
          { family: '1.0 Kappa Turbo GDi', code: 'G3LE', displacement: 998, fuel: 'Petrol', power: 120, torque: 172 },
          { family: '1.2 Kappa MPi', code: 'G4LA', displacement: 1197, fuel: 'Petrol', power: 83, torque: 114 }
        ],
        parts: [
          { name: 'AC Cabin Filter', oem: '97133-N9000', price: 650, category: 'HVAC', fits: ['Venue 2019-2026'] }
        ]
      },
      {
        name: 'i20',
        series: ['Magna', 'Sportz', 'Asta', 'Asta (O)', 'N Line'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: '1.2 Kappa Dual VVT', code: 'G4LA', displacement: 1197, fuel: 'Petrol', power: 83, torque: 114 },
          { family: '1.4 U2 CRDi', code: 'D4FC', displacement: 1396, fuel: 'Diesel', power: 90, torque: 220 }
        ],
        parts: [
          { name: 'Clutch Assembly Kit', oem: '41100-2B000', price: 5400, category: 'Transmission', fits: ['i20 2010-2026'] }
        ]
      }
    ]
  },
  tata: {
    brand: 'Tata Motors',
    models: [
      {
        name: 'Nexon',
        series: ['Smart', 'Pure', 'Creative', 'Fearless', 'Nexon EV'],
        years: Array.from({ length: 10 }, (_, i) => 2017 + i),
        engineFamilies: [
          { family: '1.2 Revotron Turbo', code: 'Revotron 1.2T', displacement: 1199, fuel: 'Petrol', power: 120, torque: 170 },
          { family: '1.5 Revotorq Diesel', code: 'Revotorq 1.5D', displacement: 1497, fuel: 'Diesel', power: 115, torque: 260 },
          { family: 'Ziptron Gen2 EV Motor', code: 'Ziptron 40.5kWh', displacement: 0, fuel: 'Electric', power: 143, torque: 215 }
        ],
        parts: [
          { name: 'Diesel Fuel Filter Element', oem: '287109120104', price: 1450, category: 'Engine', fits: ['Nexon 2017-2026'] },
          { name: 'Front Suspension Strut', oem: '287132100112', price: 3200, category: 'Suspension', fits: ['Nexon 2017-2026'] }
        ]
      },
      {
        name: 'Harrier',
        series: ['Smart', 'Pure', 'Adventure', 'Fearless', 'Dark Edition'],
        years: Array.from({ length: 8 }, (_, i) => 2019 + i),
        engineFamilies: [
          { family: '2.0 Kryotec Turbo Diesel', code: 'Kryotec 170', displacement: 1956, fuel: 'Diesel', power: 170, torque: 350 }
        ],
        parts: [
          { name: 'EGR Valve Module', oem: '542109120199', price: 8900, category: 'Engine', fits: ['Harrier 2019-2026'] }
        ]
      },
      {
        name: 'Safari',
        series: ['Smart', 'Pure', 'Adventure', 'Accomplished'],
        years: Array.from({ length: 6 }, (_, i) => 2021 + i),
        engineFamilies: [
          { family: '2.0 Kryotec Turbo Diesel', code: 'Kryotec 170', displacement: 1956, fuel: 'Diesel', power: 170, torque: 350 }
        ],
        parts: [
          { name: 'Rear Brake Pad Set', oem: '542135200108', price: 2900, category: 'Brakes', fits: ['Safari 2021-2026'] }
        ]
      }
    ]
  },
  mahindra: {
    brand: 'Mahindra',
    models: [
      {
        name: 'Scorpio-N / Scorpio Classic',
        series: ['Z2', 'Z4', 'Z6', 'Z8', 'Z8L', 'S11'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: '2.2 mHawk CRDe', code: 'mHawk 2.2', displacement: 2184, fuel: 'Diesel', power: 175, torque: 400 },
          { family: '2.0 mStallion TGDi', code: 'mStallion 2.0', displacement: 1997, fuel: 'Petrol', power: 203, torque: 380 }
        ],
        parts: [
          { name: 'mHawk Oil Filter Cartridge', oem: '0307AA0160N', price: 420, category: 'Engine', fits: ['Scorpio 2010-2026'] },
          { name: 'Front Brake Rotor', oem: '0301BA0040N', price: 3450, category: 'Brakes', fits: ['Scorpio 2010-2026'] }
        ]
      },
      {
        name: 'XUV700',
        series: ['MX', 'AX3', 'AX5', 'AX7', 'AX7L'],
        years: Array.from({ length: 6 }, (_, i) => 2021 + i),
        engineFamilies: [
          { family: '2.2 mHawk Gen2', code: 'mHawk 2.2V', displacement: 2184, fuel: 'Diesel', power: 185, torque: 450 },
          { family: '2.0 mStallion TGDi', code: 'mStallion 2.0', displacement: 1997, fuel: 'Petrol', power: 200, torque: 380 }
        ],
        parts: [
          { name: 'AdBlue Pump Injector', oem: '0308FA0012N', price: 6200, category: 'Exhaust', fits: ['XUV700 2021-2026'] }
        ]
      },
      {
        name: 'Thar / Thar Roxx',
        series: ['AX(O)', 'LX', 'Roxx MX', 'Roxx AX7L'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: '2.2 mHawk Gen2', code: 'mHawk 2.2', displacement: 2184, fuel: 'Diesel', power: 175, torque: 370 },
          { family: '1.5 D117 mHawk', code: 'D117 1.5', displacement: 1497, fuel: 'Diesel', power: 118, torque: 300 }
        ],
        parts: [
          { name: '4WD Transfer Case Oil Seal', oem: '0302CA0011N', price: 850, category: 'Drivetrain', fits: ['Thar 2010-2026'] }
        ]
      }
    ]
  },
  toyota: {
    brand: 'Toyota',
    models: [
      {
        name: 'Innova Crysta / Hycross',
        series: ['GX', 'VX', 'ZX', 'ZX(O)', 'G-SLF'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: '2.4 2GD-FTV Diesel', code: '2GD-FTV', displacement: 2393, fuel: 'Diesel', power: 150, torque: 360 },
          { family: '2.0 M20A-FXE Hybrid', code: 'M20A-FXE', displacement: 1987, fuel: 'Hybrid', power: 186, torque: 206 },
          { family: '2.8 1GD-FTV Diesel', code: '1GD-FTV', displacement: 2755, fuel: 'Diesel', power: 174, torque: 360 }
        ],
        parts: [
          { name: '2GD Oil Filter Element', oem: '90915-YZZD2', price: 650, category: 'Engine', fits: ['Innova 2010-2026'] },
          { name: 'Automatic Transmission Fluid (WS)', oem: '08886-02305', price: 3800, category: 'Transmission', fits: ['Innova 2010-2026'] }
        ]
      },
      {
        name: 'Fortuner',
        series: ['2WD', '4WD', 'Legender', 'GR-Sport'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: '2.8 1GD-FTV Turbo Diesel', code: '1GD-FTV', displacement: 2755, fuel: 'Diesel', power: 204, torque: 500 },
          { family: '2.7 2TR-FE Dual VVT-i', code: '2TR-FE', displacement: 2694, fuel: 'Petrol', power: 166, torque: 245 }
        ],
        parts: [
          { name: 'Heavy Duty Front Brake Pad Set', oem: '04465-0K340', price: 6800, category: 'Brakes', fits: ['Fortuner 2010-2026'] }
        ]
      }
    ]
  },
  kia: {
    brand: 'Kia',
    models: [
      {
        name: 'Seltos',
        series: ['HTE', 'HTK', 'HTX', 'GTX+', 'X-Line'],
        years: Array.from({ length: 8 }, (_, i) => 2019 + i),
        engineFamilies: [
          { family: '1.5 Smartstream T-GDi', code: 'G4FS', displacement: 1482, fuel: 'Petrol', power: 160, torque: 253 },
          { family: '1.5 U2 CRDi Diesel', code: 'D4FA', displacement: 1493, fuel: 'Diesel', power: 116, torque: 250 }
        ],
        parts: [
          { name: 'Air Filter Element', oem: '28113-Q5000', price: 720, category: 'Engine', fits: ['Seltos 2019-2026'] }
        ]
      }
    ]
  },
  honda: {
    brand: 'Honda',
    models: [
      {
        name: 'City',
        series: ['V', 'VX', 'ZX', 'e:HEV Hybrid'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: '1.5 i-VTEC DOHC', code: 'L15ZB', displacement: 1498, fuel: 'Petrol', power: 121, torque: 145 },
          { family: '1.5 i-DTEC DOHC Diesel', code: 'N15A1', displacement: 1498, fuel: 'Diesel', power: 100, torque: 200 },
          { family: '1.5 e:HEV Dual Motor Hybrid', code: 'LEB-MMD', displacement: 1498, fuel: 'Hybrid', power: 126, torque: 253 }
        ],
        parts: [
          { name: 'Engine Oil Filter Cartridge', oem: '15400-RTA-003', price: 480, category: 'Engine', fits: ['City 2010-2026'] }
        ]
      }
    ]
  },
  volkswagen: {
    brand: 'Volkswagen',
    models: [
      {
        name: 'Virtus / Taigun',
        series: ['Dynamic Line', 'Performance Line (GT)', 'GT Edge'],
        years: Array.from({ length: 6 }, (_, i) => 2021 + i),
        engineFamilies: [
          { family: '1.5 TSI EVO with ACT', code: 'EA211-EVO', displacement: 1498, fuel: 'Petrol', power: 150, torque: 250 },
          { family: '1.0 TSI Three-Cylinder', code: 'EA211', displacement: 999, fuel: 'Petrol', power: 115, torque: 178 }
        ],
        parts: [
          { name: 'Synthetic Oil Filter', oem: '04E-115-561-AC', price: 780, category: 'Engine', fits: ['Virtus/Taigun 2021-2026'] },
          { name: 'DSG DQ200 Fluid (1L)', oem: 'G-052-512-A2', price: 2950, category: 'Transmission', fits: ['Virtus/Taigun 2021-2026'] }
        ]
      }
    ]
  },
  skoda: {
    brand: 'Skoda',
    models: [
      {
        name: 'Slavia / Kushaq',
        series: ['Active', 'Ambition', 'Style', 'Monte Carlo', 'Elegance'],
        years: Array.from({ length: 6 }, (_, i) => 2021 + i),
        engineFamilies: [
          { family: '1.5 TSI EVO with ACT', code: 'EA211-EVO', displacement: 1498, fuel: 'Petrol', power: 150, torque: 250 },
          { family: '1.0 TSI Three-Cylinder', code: 'EA211', displacement: 999, fuel: 'Petrol', power: 115, torque: 178 }
        ],
        parts: [
          { name: 'Spark Plug Set (1.5 TSI)', oem: '04E-905-602', price: 3200, category: 'Ignition', fits: ['Slavia/Kushaq 2021-2026'] }
        ]
      }
    ]
  },
  mg: {
    brand: 'MG Motor',
    models: [
      {
        name: 'Hector / Astor',
        series: ['Style', 'Super', 'Smart', 'Sharp', 'Savvy Pro'],
        years: Array.from({ length: 8 }, (_, i) => 2019 + i),
        engineFamilies: [
          { family: '1.5 Turbo Petrol', code: '230T', displacement: 1490, fuel: 'Petrol', power: 143, torque: 250 },
          { family: '2.0 Kryotec Diesel', code: 'Multijet-II', displacement: 1956, fuel: 'Diesel', power: 170, torque: 350 }
        ],
        parts: [
          { name: 'Engine Oil Filter Element', oem: '10234190', price: 620, category: 'Engine', fits: ['Hector 2019-2026'] }
        ]
      }
    ]
  }
};

export const getAllBrands = (): Brand[] => Object.keys(partsDatabase) as Brand[];
export const getBrandModels = (brand: string): any[] => partsDatabase[brand]?.models || [];
