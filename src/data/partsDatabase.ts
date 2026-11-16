import { VehicleData } from '../types/parts';

export const partsDatabase: Record<string, VehicleData> = {
  maruti_suzuki: {
    brand: 'Maruti Suzuki',
    models: [
      {
        name: 'Swift',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: Array.from({ length: 17 }, (_, i) => 2010 + i),
        engineFamilies: [
          { family: '1.2L K-Series Dualjet', code: 'K12N', displacement: 1197, fuel: 'Petrol', power: 90, torque: 113 },
          { family: '1.3L DDiS Diesel', code: 'D13A', displacement: 1248, fuel: 'Diesel', power: 75, torque: 190 }
        ],
        parts: [
          { name: 'Cylinder Head Assembly', oem: '11100M81PC1', price: 13293, category: 'Engine', fits: ['Swift 2010-2026'] },
          { name: 'Clutch Set (Plate & Cover)', oem: '22400M83K02', price: 2569, category: 'Transmission', fits: ['Swift 2010-2026'] },
          { name: 'Front Bumper Panel', oem: '71711M75J10', price: 2420, category: 'Body', fits: ['Swift 2010-2026'] },
          { name: 'Engine Oil Filter', oem: '16510M68K00', price: 399, category: 'Engine', fits: ['Swift 2010-2026'] }
        ]
      },
      {
        name: 'Baleno',
        series: ['Sigma', 'Delta', 'Zeta', 'Alpha'],
        years: Array.from({ length: 12 }, (_, i) => 2015 + i),
        engineFamilies: [
          { family: '1.2L K-Series Dualjet', code: 'K12N', displacement: 1197, fuel: 'Petrol', power: 90, torque: 113 }
        ],
        parts: [
          { name: 'Air Filter Element', oem: '13780M74P00', price: 450, category: 'Engine', fits: ['Baleno 2015-2026'] },
          { name: 'Front Brake Pad Set', oem: '55810M68P00', price: 1950, category: 'Brakes', fits: ['Baleno 2015-2026'] }
        ]
      },
      {
        name: 'Brezza',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: Array.from({ length: 11 }, (_, i) => 2016 + i),
        engineFamilies: [
          { family: '1.5L K15C Smart Hybrid', code: 'K15C', displacement: 1462, fuel: 'Petrol', power: 103, torque: 137 }
        ],
        parts: [
          { name: 'Front Shock Absorber', oem: '41601M79M00', price: 2850, category: 'Suspension', fits: ['Brezza 2016-2026'] }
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
        years: Array.from({ length: 12 }, (_, i) => 2015 + i),
        engineFamilies: [
          { family: '1.5L MPi Petrol', code: 'G4FL', displacement: 1497, fuel: 'Petrol', power: 115, torque: 144 },
          { family: '1.5L CRDi Diesel', code: 'D4FA', displacement: 1493, fuel: 'Diesel', power: 116, torque: 250 },
          { family: '1.4L Turbo GDi', code: 'G4LD', displacement: 1353, fuel: 'Petrol', power: 140, torque: 242 }
        ],
        parts: [
          { name: 'Front Bumper Cover', oem: '86511A0000', price: 2083, category: 'Body', fits: ['Creta 2015-2026'] },
          { name: 'Clutch Master Cylinder', oem: '41600A0900', price: 5377, category: 'Transmission', fits: ['Creta 2015-2026'] },
          { name: 'Air Filter Element', oem: '28113A0100', price: 320, category: 'Engine', fits: ['Creta 2015-2026'] }
        ]
      },
      {
        name: 'Venue',
        series: ['E', 'S', 'SX', 'SX(O)'],
        years: Array.from({ length: 8 }, (_, i) => 2019 + i),
        engineFamilies: [
          { family: '1.0L Kappa Turbo GDi', code: 'G3LE', displacement: 998, fuel: 'Petrol', power: 120, torque: 172 }
        ],
        parts: [
          { name: 'Cabin Air Filter', oem: '97133N9000', price: 650, category: 'HVAC', fits: ['Venue 2019-2026'] }
        ]
      }
    ]
  },
  tata: {
    brand: 'Tata Motors',
    models: [
      {
        name: 'Nexon',
        series: ['Smart', 'Pure', 'Creative', 'Fearless'],
        years: Array.from({ length: 10 }, (_, i) => 2017 + i),
        engineFamilies: [
          { family: '1.2L Revotron Turbo', code: 'Revotron 1.2T', displacement: 1199, fuel: 'Petrol', power: 120, torque: 170 },
          { family: '1.5L Revotorq Diesel', code: 'Revotorq 1.5D', displacement: 1497, fuel: 'Diesel', power: 115, torque: 260 }
        ],
        parts: [
          { name: 'Front Brake Disc Set', oem: '287132100112', price: 3200, category: 'Brakes', fits: ['Nexon 2017-2026'] }
        ]
      },
      {
        name: 'Harrier',
        series: ['Smart', 'Pure', 'Adventure', 'Fearless'],
        years: Array.from({ length: 8 }, (_, i) => 2019 + i),
        engineFamilies: [
          { family: '2.0L Kryotec Turbo Diesel', code: 'Kryotec 170', displacement: 1956, fuel: 'Diesel', power: 170, torque: 350 }
        ],
        parts: [
          { name: 'Fuel Filter Cartridge', oem: '542109120199', price: 1850, category: 'Engine', fits: ['Harrier 2019-2026'] }
        ]
      }
    ]
  },
  mahindra: {
    brand: 'Mahindra',
    models: [
      {
        name: 'Scorpio-N',
        series: ['Z2', 'Z4', 'Z6', 'Z8', 'Z8L'],
        years: Array.from({ length: 5 }, (_, i) => 2022 + i),
        engineFamilies: [
          { family: '2.2L mHawk CRDe', code: 'mHawk 2.2', displacement: 2184, fuel: 'Diesel', power: 175, torque: 400 },
          { family: '2.0L mStallion TGDi', code: 'mStallion 2.0', displacement: 1997, fuel: 'Petrol', power: 203, torque: 380 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '0307AA0160N', price: 420, category: 'Engine', fits: ['Scorpio-N 2022-2026'] }
        ]
      },
      {
        name: 'XUV700',
        series: ['MX', 'AX3', 'AX5', 'AX7', 'AX7L'],
        years: Array.from({ length: 6 }, (_, i) => 2021 + i),
        engineFamilies: [
          { family: '2.2L mHawk Turbo', code: 'mHawk 2.2V', displacement: 2184, fuel: 'Diesel', power: 185, torque: 450 }
        ],
        parts: [
          { name: 'Front Brake Rotor', oem: '0308FA0012N', price: 4800, category: 'Brakes', fits: ['XUV700 2021-2026'] }
        ]
      }
    ]
  },
  toyota: {
    brand: 'Toyota',
    models: [
      {
        name: 'Innova Crysta',
        series: ['GX', 'VX', 'ZX'],
        years: Array.from({ length: 11 }, (_, i) => 2016 + i),
        engineFamilies: [
          { family: '2.4L 2GD-FTV Diesel', code: '2GD-FTV', displacement: 2393, fuel: 'Diesel', power: 150, torque: 360 }
        ],
        parts: [
          { name: 'Engine Oil Filter', oem: '90915YZZD2', price: 650, category: 'Engine', fits: ['Innova Crysta 2016-2026'] }
        ]
      }
    ]
  }
};
