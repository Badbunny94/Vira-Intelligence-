export interface VehiclePart {
  part_name: string;
  oem_part_number: string;
  price_inr: number;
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

// Keeping 'Part' as an alias for 'Vehicle' to avoid breaking App.tsx imports for now,
// though we should probably rename it in App.tsx too.
export type Part = Vehicle;

export const partsDatabase: Vehicle[] = [
  // --- MARUTI SUZUKI ---
  {
    id: 'ms-swift-kseries',
    brand: 'Maruti Suzuki',
    model: 'Swift',
    series: 'Type 2 / K-Series',
    engine_family: 'K12M Petrol',
    engine_cc: '1197 cc',
    model_years: '2011–2018',
    fuel_type: 'Petrol',
    transmission_type: 'MT',
    power: '83 PS',
    torque: '115 Nm',
    parts: [
      { part_name: 'Clutch Set with Bearing', oem_part_number: '22400M83K02', price_inr: 2569 },
      { part_name: 'Brake Pad Set (Front)', oem_part_number: '55810M75J00', price_inr: 1450 },
      { part_name: 'Oil Filter', oem_part_number: '16510M65L10', price_inr: 120 }
    ]
  },
  {
    id: 'ms-swift-ddis',
    brand: 'Maruti Suzuki',
    model: 'Swift',
    series: 'Gen 2 / DDiS',
    engine_family: '1.3L DDiS Diesel',
    engine_cc: '1248 cc',
    model_years: '2010–2017',
    fuel_type: 'Diesel',
    transmission_type: 'MT',
    power: '75 PS',
    torque: '190 Nm',
    parts: [
      { part_name: 'Tail Light Assembly (LH)', oem_part_number: '35670M74L00', price_inr: 1250 },
      { part_name: 'Fuel Filter', oem_part_number: '15410M86J00', price_inr: 1850 },
      { part_name: 'Timing Chain Kit', oem_part_number: '12140M86J00', price_inr: 4500 }
    ]
  },
  {
    id: 'ms-baleno-2019',
    brand: 'Maruti Suzuki',
    model: 'Baleno',
    series: 'Facelift',
    engine_family: 'K12N DualJet',
    engine_cc: '1197 cc',
    model_years: '2019–2026',
    fuel_type: 'Petrol',
    transmission_type: 'AMT',
    power: '90 PS',
    torque: '113 Nm',
    parts: [
      { part_name: 'Engine Air Filter', oem_part_number: '13780M68P00', price_inr: 340 },
      { part_name: 'Spark Plug (Iridium)', oem_part_number: '09482M00651', price_inr: 850 },
      { part_name: 'Front Bumper', oem_part_number: '71711M68P00', price_inr: 2450 }
    ]
  },
  {
    id: 'ms-brezza-2022',
    brand: 'Maruti Suzuki',
    model: 'Brezza',
    series: 'Next-Gen',
    engine_family: 'K15C Smart Hybrid',
    engine_cc: '1462 cc',
    model_years: '2022–2026',
    fuel_type: 'Petrol',
    transmission_type: 'AT',
    power: '103 PS',
    torque: '136 Nm',
    parts: [
      { part_name: 'Oil Filter Assembly', oem_part_number: '16510M68K00', price_inr: 390 },
      { part_name: 'Fan Belt', oem_part_number: '17521M68K00', price_inr: 650 },
      { part_name: 'Brake Disc (Front)', oem_part_number: '55311M68P00', price_inr: 2100 }
    ]
  },

  // --- HYUNDAI ---
  {
    id: 'hy-creta-2016',
    brand: 'Hyundai',
    model: 'Creta',
    series: '1st Gen Facelift',
    engine_family: '1.5L CRDi Diesel',
    engine_cc: '1493 cc',
    model_years: '2016–2020',
    fuel_type: 'Diesel',
    transmission_type: 'MT',
    power: '128 PS',
    torque: '260 Nm',
    parts: [
      { part_name: 'Front Upper Bumper', oem_part_number: '86511A0000', price_inr: 2083 },
      { part_name: 'ABS Sensor (Front)', oem_part_number: '59810A0000', price_inr: 1850 },
      { part_name: 'Intercooler', oem_part_number: '282712A650', price_inr: 8450 }
    ]
  },
  {
    id: 'hy-creta-2024',
    brand: 'Hyundai',
    model: 'Creta',
    series: '2nd Gen Facelift',
    engine_family: '1.5L T-GDi Turbo',
    engine_cc: '1482 cc',
    model_years: '2024–2026',
    fuel_type: 'Petrol',
    transmission_type: 'DCT',
    power: '160 PS',
    torque: '253 Nm',
    parts: [
      { part_name: 'Clutch Master Cylinder', oem_part_number: '41600A0900', price_inr: 5377 },
      { part_name: 'LED Headlight Unit (RH)', oem_part_number: '92102P2000', price_inr: 18500 },
      { part_name: 'Turbocharger Assembly', oem_part_number: '282312B710', price_inr: 45000 }
    ]
  },
  {
    id: 'hy-venue-2019',
    brand: 'Hyundai',
    model: 'Venue',
    series: 'Compact SUV',
    engine_family: '1.2L Kappa MPi',
    engine_cc: '1197 cc',
    model_years: '2019–2026',
    fuel_type: 'Petrol',
    transmission_type: 'MT',
    power: '83 PS',
    torque: '114 Nm',
    parts: [
      { part_name: 'Air Intake Filter Element', oem_part_number: '28113A0100', price_inr: 320 },
      { part_name: 'Ignition Coil', oem_part_number: '2730103200', price_inr: 2450 },
      { part_name: 'Wiper Blade Set', oem_part_number: '98350A0000', price_inr: 850 }
    ]
  },

  // --- TATA MOTORS ---
  {
    id: 'ta-nexon-2017',
    brand: 'Tata Motors',
    model: 'Nexon',
    series: 'BS6 Facelift',
    engine_family: '1.2L Revotron Turbo',
    engine_cc: '1199 cc',
    model_years: '2017–2026',
    fuel_type: 'Petrol',
    transmission_type: 'MT',
    power: '120 PS',
    torque: '170 Nm',
    parts: [
      { part_name: 'Side Mirror Assembly with Indicator (LH)', oem_part_number: '543881100131', price_inr: 3344 },
      { part_name: 'Front Brake Disc', oem_part_number: '287142100115', price_inr: 2850 },
      { part_name: 'Coolant Expansion Tank', oem_part_number: '542450100118', price_inr: 850 }
    ]
  },
  {
    id: 'ta-nexon-2020',
    brand: 'Tata Motors',
    model: 'Nexon',
    series: 'Fearless / Creative',
    engine_family: '1.5L Kryotec Diesel',
    engine_cc: '1497 cc',
    model_years: '2020–2026',
    fuel_type: 'Diesel',
    transmission_type: 'AMT',
    power: '115 PS',
    torque: '260 Nm',
    parts: [
      { part_name: 'Water Pump Assembly', oem_part_number: '571520100106', price_inr: 5156 },
      { part_name: 'Timing Belt Kit', oem_part_number: '570110100122', price_inr: 6800 },
      { part_name: 'Radiator Fan Motor', oem_part_number: '543950100103', price_inr: 4250 }
    ]
  },
  {
    id: 'ta-punch-2021',
    brand: 'Tata Motors',
    model: 'Punch',
    series: 'Micro SUV',
    engine_family: '1.2L Revotron',
    engine_cc: '1199 cc',
    model_years: '2021–2026',
    fuel_type: 'Petrol',
    transmission_type: 'AMT',
    power: '86 PS',
    torque: '113 Nm',
    parts: [
      { part_name: 'Oil Filter Assembly Unit', oem_part_number: '571518130101', price_inr: 450 },
      { part_name: 'Front Strut Mount', oem_part_number: '544232100105', price_inr: 1150 },
      { part_name: 'Cabin Air Filter', oem_part_number: '544283100102', price_inr: 380 }
    ]
  },

  // --- MAHINDRA ---
  {
    id: 'mh-scorpio-n-2022',
    brand: 'Mahindra',
    model: 'Scorpio-N',
    series: 'Z4 / Z8',
    engine_family: '2.2L mHawk Diesel',
    engine_cc: '2184 cc',
    model_years: '2022–2026',
    fuel_type: 'Diesel',
    transmission_type: 'AT',
    power: '175 PS',
    torque: '400 Nm',
    parts: [
      { part_name: 'Engine Hood Assembly Panel', oem_part_number: '0102EZ101350NA', price_inr: 10952 },
      { part_name: 'Front Grill', oem_part_number: '0102EZ101360NA', price_inr: 4500 },
      { part_name: 'Air Filter', oem_part_number: '0313AC0011N', price_inr: 850 }
    ]
  },
  {
    id: 'mh-xuv700-2021',
    brand: 'Mahindra',
    model: 'XUV700',
    series: 'AX Series',
    engine_family: '2.0L mStallion Turbo',
    engine_cc: '1997 cc',
    model_years: '2021–2026',
    fuel_type: 'Petrol',
    transmission_type: 'AT',
    power: '200 PS',
    torque: '380 Nm',
    parts: [
      { part_name: 'Front Upper Grille Bezel', oem_part_number: 'AZ00080', price_inr: 1511 },
      { part_name: 'Tailgate Strut', oem_part_number: 'AZ00095', price_inr: 2100 },
      { part_name: 'Brake Pad Set (Rear)', oem_part_number: 'AZ00110', price_inr: 3450 }
    ]
  },

  // --- TOYOTA ---
  {
    id: 'ty-innova-2016',
    brand: 'Toyota',
    model: 'Innova Crysta',
    series: '2.4 GX / VX',
    engine_family: '2.4L 2GD-FTV Diesel',
    engine_cc: '2393 cc',
    model_years: '2016–2026',
    fuel_type: 'Diesel',
    transmission_type: 'MT',
    power: '150 PS',
    torque: '343 Nm',
    parts: [
      { part_name: 'Genuine Engine Air Filter Element', oem_part_number: '17801-0L040', price_inr: 1450 },
      { part_name: 'Diesel Fuel Filter', oem_part_number: '23390-0L070', price_inr: 2150 },
      { part_name: 'Clutch Disc', oem_part_number: '31250-0K280', price_inr: 12500 }
    ]
  },
  {
    id: 'ty-fortuner-2016',
    brand: 'Toyota',
    model: 'Fortuner',
    series: 'Sigma 4',
    engine_family: '2.8L 1GD-FTV',
    engine_cc: '2755 cc',
    model_years: '2016–2026',
    fuel_type: 'Diesel',
    transmission_type: 'AT',
    power: '204 PS',
    torque: '500 Nm',
    parts: [
      { part_name: 'Front Brake Pad Set', oem_part_number: '04465-0K340', price_inr: 6850 },
      { part_name: 'Turbo Intercooler Hose', oem_part_number: '17342-0L050', price_inr: 3200 },
      { part_name: 'Serpentine Belt', oem_part_number: '90916-T2033', price_inr: 2450 }
    ]
  },

  // --- VOLKSWAGEN & SKODA ---
  {
    id: 'vw-virtus-2022',
    brand: 'Volkswagen',
    model: 'Virtus',
    series: 'Topline / GT',
    engine_family: '1.5L TSI EVO',
    engine_cc: '1498 cc',
    model_years: '2022–2026',
    fuel_type: 'Petrol',
    transmission_type: 'DCT',
    power: '150 PS',
    torque: '250 Nm',
    parts: [
      { part_name: 'Oil Filter Cartridge', oem_part_number: '04E115561H', price_inr: 680 },
      { part_name: 'Front Brake Rotors (Pair)', oem_part_number: '2Q0615301G', price_inr: 8450 },
      { part_name: 'DSG Gearbox Oil (1L)', oem_part_number: 'G052182A2', price_inr: 2850 }
    ]
  },
  {
    id: 'sk-slavia-2022',
    brand: 'Skoda',
    model: 'Slavia',
    series: 'Style / Monte Carlo',
    engine_family: '1.0L TSI Turbo',
    engine_cc: '999 cc',
    model_years: '2022–2026',
    fuel_type: 'Petrol',
    transmission_type: 'AT',
    power: '115 PS',
    torque: '178 Nm',
    parts: [
      { part_name: 'Air Filter Element', oem_part_number: '04C129620C', price_inr: 750 },
      { part_name: 'Spark Plug Set (3)', oem_part_number: '04C905606A', price_inr: 2250 },
      { part_name: 'Wiper Motor (Front)', oem_part_number: '567955113', price_inr: 6450 }
    ]
  },

  // --- HONDA ---
  {
    id: 'ho-city-2014',
    brand: 'Honda',
    model: 'City',
    series: '4th Gen / i-VTEC',
    engine_family: '1.5L i-VTEC',
    engine_cc: '1497 cc',
    model_years: '2014–2020',
    fuel_type: 'Petrol',
    transmission_type: 'MT',
    power: '119 PS',
    torque: '145 Nm',
    parts: [
      { part_name: 'Engine Mount (Front)', oem_part_number: '50820-T9A-013', price_inr: 4850 },
      { part_name: 'Brake Master Cylinder', oem_part_number: '46100-T9A-A01', price_inr: 7250 },
      { part_name: 'Ignition Coil Pack', oem_part_number: '30520-55A-005', price_inr: 3150 }
    ]
  },
  {
    id: 'ho-city-2020',
    brand: 'Honda',
    model: 'City',
    series: '5th Gen / i-DTEC',
    engine_family: '1.5L i-DTEC Diesel',
    engine_cc: '1498 cc',
    model_years: '2020–2024',
    fuel_type: 'Diesel',
    transmission_type: 'MT',
    power: '100 PS',
    torque: '200 Nm',
    parts: [
      { part_name: 'Diesel Particulate Filter', oem_part_number: '18160-59C-000', price_inr: 32500 },
      { part_name: 'EGR Valve Assembly', oem_part_number: '18710-59C-003', price_inr: 9450 },
      { part_name: 'Fuel Injector', oem_part_number: '16450-59C-003', price_inr: 12800 }
    ]
  },

  // ==================== TOYOTA ====================
  {
    id: 'ty-innova-crysta-01',
    brand: 'Toyota',
    model: 'Innova Crysta',
    series: '2.4L Diesel GX/ZX',
    engine_family: '2.4L 2GD-FTV Diesel',
    engine_cc: '2393 cc',
    model_years: '2016–2026',
    fuel_type: 'Diesel',
    transmission_type: 'MT',
    power: '150 PS',
    torque: '343 Nm',
    parts: [
      { part_name: 'Genuine Engine Air Filter Element', oem_part_number: '17801-0L040', price_inr: 1450 }
    ]
  },
  {
    id: 'ty-innova-hycross-01',
    brand: 'Toyota',
    model: 'Innova Hycross',
    series: 'TNGA Strong Hybrid',
    engine_family: '2.0L M20A-FXS Hybrid',
    engine_cc: '1987 cc',
    model_years: '2023–2026',
    fuel_type: 'Hybrid',
    transmission_type: 'CVT',
    power: '186 PS',
    torque: '206 Nm',
    parts: [
      { part_name: 'Hybrid Air Intake Filter', oem_part_number: '17801-24030', price_inr: 1620 }
    ]
  },
  {
    id: 'ty-fortuner-01',
    brand: 'Toyota',
    model: 'Fortuner',
    series: 'Legender / 4x4',
    engine_family: '2.8L 1GD-FTV Diesel',
    engine_cc: '2755 cc',
    model_years: '2010–2026',
    fuel_type: 'Diesel',
    transmission_type: 'AT',
    power: '204 PS',
    torque: '500 Nm',
    parts: [
      { part_name: 'Front Brake Pad Set (Ceramic)', oem_part_number: '04465-0K390', price_inr: 6450 }
    ]
  },

  // ==================== KIA ====================
  {
    id: 'ki-seltos-01',
    brand: 'Kia',
    model: 'Seltos',
    series: 'HTK / GTX+ Facelift',
    engine_family: '1.5L CRDi VGT Diesel',
    engine_cc: '1493 cc',
    model_years: '2019–2026',
    fuel_type: 'Diesel',
    transmission_type: 'AT',
    power: '115 PS',
    torque: '250 Nm',
    parts: [
      { part_name: 'Front Shock Absorber (RH)', oem_part_number: 'MSS013704', price_inr: 2982 }
    ]
  },
  {
    id: 'ki-sonet-01',
    brand: 'Kia',
    model: 'Sonet',
    series: 'Compact SUV',
    engine_family: '1.0L T-GDi Turbo Petrol',
    engine_cc: '998 cc',
    model_years: '2020–2026',
    fuel_type: 'Petrol',
    transmission_type: 'DCT',
    power: '120 PS',
    torque: '172 Nm',
    parts: [
      { part_name: 'Oil Filter Element', oem_part_number: 'EK-4459', price_inr: 238 }
    ]
  },

  // ==================== HONDA ====================
  {
    id: 'ho-city-01',
    brand: 'Honda',
    model: 'City',
    series: 'Gen 4 & Gen 5 (i-VTEC)',
    engine_family: '1.5L i-VTEC Petrol',
    engine_cc: '1498 cc',
    model_years: '2010–2026',
    fuel_type: 'Petrol',
    transmission_type: 'CVT',
    power: '121 PS',
    torque: '145 Nm',
    parts: [
      { part_name: 'Genuine Oil Filter', oem_part_number: '15400-RAF-T01', price_inr: 350 }
    ]
  },
  {
    id: 'ho-elevate-01',
    brand: 'Honda',
    model: 'Elevate',
    series: 'Mid-Size SUV',
    engine_family: '1.5L i-VTEC Petrol',
    engine_cc: '1498 cc',
    model_years: '2023–2026',
    fuel_type: 'Petrol',
    transmission_type: 'MT',
    power: '121 PS',
    torque: '145 Nm',
    parts: [
      { part_name: 'Front Bumper Reinforcement', oem_part_number: '71101-TW9-000', price_inr: 3450 }
    ]
  },

  // ==================== VOLKSWAGEN & SKODA ====================
  {
    id: 'vw-virtus-01',
    brand: 'Volkswagen',
    model: 'Virtus',
    series: 'Topline / GT Plus',
    engine_family: '1.5L TSI EVO with ACT',
    engine_cc: '1498 cc',
    model_years: '2022–2026',
    fuel_type: 'Petrol',
    transmission_type: 'DCT',
    power: '150 PS',
    torque: '250 Nm',
    parts: [
      { part_name: 'Oil Filter Cartridge', oem_part_number: '04E115561H', price_inr: 680 }
    ]
  },
  {
    id: 'sk-slavia-01',
    brand: 'Skoda',
    model: 'Slavia',
    series: 'Style / Monte Carlo',
    engine_family: '1.0L TSI Turbo',
    engine_cc: '999 cc',
    model_years: '2022–2026',
    fuel_type: 'Petrol',
    transmission_type: 'AT',
    power: '115 PS',
    torque: '178 Nm',
    parts: [
      { part_name: 'Oil Filter Element', oem_part_number: '04C115561K', price_inr: 620 }
    ]
  },

  // ==================== MG, RENAULT & JEEP ====================
  {
    id: 'mg-hector-01',
    brand: 'MG',
    model: 'Hector',
    series: 'Sharp Pro / Savvy',
    engine_family: '2.0L Turbo Diesel',
    engine_cc: '1956 cc',
    model_years: '2019–2026',
    fuel_type: 'Diesel',
    transmission_type: 'MT',
    power: '170 PS',
    torque: '350 Nm',
    parts: [
      { part_name: 'Clutch Set & Pressure Plate', oem_part_number: '843690', price_inr: 16515 }
    ]
  },
  {
    id: 'rn-kiger-01',
    brand: 'Renault',
    model: 'Kiger',
    series: 'RXZ Turbo',
    engine_family: '1.0L Turbo Petrol',
    engine_cc: '999 cc',
    model_years: '2021–2026',
    fuel_type: 'Petrol',
    transmission_type: 'AMT',
    power: '100 PS',
    torque: '160 Nm',
    parts: [
      { part_name: 'Engine Air Intake Filter', oem_part_number: 'RN-AIR-999K', price_inr: 420 }
    ]
  },
  {
    id: 'jp-compass-01',
    brand: 'Jeep',
    model: 'Compass',
    series: 'Limited / Model S 4x4',
    engine_family: '2.0L Multijet II Diesel',
    engine_cc: '1956 cc',
    model_years: '2017–2026',
    fuel_type: 'Diesel',
    transmission_type: 'AT',
    power: '170 PS',
    torque: '350 Nm',
    parts: [
      { part_name: 'Oil Filter Element', oem_part_number: '55263704', price_inr: 890 }
    ]
  },

];
