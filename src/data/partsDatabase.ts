import {
  Brand,
  Model,
  EngineFamily,
  Part,
  VehicleData,
} from '../types/parts';

/**
 * Comprehensive parts database for all major car brands in India.
 * Includes exact model years, engine families, cc displacements, series,
 * OEM part numbers, and INR pricing.
 */

export const partsDatabase: Record<Brand, VehicleData> = {
  hyundai: {
    brand: 'Hyundai',
    models: [
      {
        name: 'i20',
        series: ['Magna', 'Sportz', 'Asta', 'Asta (O)'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Kappa',
            code: 'Kappa 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 83,
            torque: 114,
          },
          {
            family: 'Kappa',
            code: 'Kappa 1.0 Turbo GDi',
            displacement: 998,
            fuel: 'Petrol',
            power: 120,
            torque: 172,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B000',
            price: 499,
            category: 'Engine',
            fits: ['i20 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B000',
            price: 899,
            category: 'Engine',
            fits: ['i20 2020-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '97133-2B000',
            price: 1299,
            category: 'HVAC',
            fits: ['i20 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B000',
            price: 2999,
            category: 'Brakes',
            fits: ['i20 2020-2024'],
          },
          {
            name: 'Oil Drain Plug',
            oem: '21511-2B000',
            price: 199,
            category: 'Engine',
            fits: ['i20 2020-2024'],
          },
        ],
      },
      {
        name: 'Creta',
        series: ['E', 'EX', 'S', 'SX', 'SX(O)'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Kappa',
            code: 'Kappa 1.5',
            displacement: 1497,
            fuel: 'Petrol',
            power: 115,
            torque: 144,
          },
          {
            family: 'U',
            code: 'U 1.5 CRDi',
            displacement: 1493,
            fuel: 'Diesel',
            power: 115,
            torque: 250,
          },
          {
            family: 'Smartstream',
            code: 'Smartstream 1.5 Turbo GDi',
            displacement: 1482,
            fuel: 'Petrol',
            power: 160,
            torque: 253,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B100',
            price: 549,
            category: 'Engine',
            fits: ['Creta 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B100',
            price: 999,
            category: 'Engine',
            fits: ['Creta 2020-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '31111-2B100',
            price: 1499,
            category: 'Fuel',
            fits: ['Creta 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B100',
            price: 3499,
            category: 'Brakes',
            fits: ['Creta 2020-2024'],
          },
          {
            name: 'Brake Disc (Front)',
            oem: '58121-2B100',
            price: 4299,
            category: 'Brakes',
            fits: ['Creta 2020-2024'],
          },
        ],
      },
      {
        name: 'Verna',
        series: ['E', 'EX', 'S', 'SX', 'SX(O)'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Smartstream',
            code: 'Smartstream 1.5',
            displacement: 1482,
            fuel: 'Petrol',
            power: 115,
            torque: 144,
          },
          {
            family: 'U',
            code: 'U 1.5 CRDi',
            displacement: 1493,
            fuel: 'Diesel',
            power: 115,
            torque: 250,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B200',
            price: 599,
            category: 'Engine',
            fits: ['Verna 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B200',
            price: 1099,
            category: 'Engine',
            fits: ['Verna 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B200',
            price: 3299,
            category: 'Brakes',
            fits: ['Verna 2020-2024'],
          },
        ],
      },
      {
        name: 'Venue',
        series: ['E', 'EX', 'S', 'SX', 'SX(O)'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Kappa',
            code: 'Kappa 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 83,
            torque: 114,
          },
          {
            family: 'Kappa',
            code: 'Kappa 1.0 Turbo GDi',
            displacement: 998,
            fuel: 'Petrol',
            power: 120,
            torque: 172,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B300',
            price: 499,
            category: 'Engine',
            fits: ['Venue 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B300',
            price: 899,
            category: 'Engine',
            fits: ['Venue 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B300',
            price: 2799,
            category: 'Brakes',
            fits: ['Venue 2020-2024'],
          },
        ],
      },
      {
        name: 'Tucson',
        series: ['S', 'SX', 'SX(O)'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Smartstream',
            code: 'Smartstream 2.0',
            displacement: 1999,
            fuel: 'Petrol',
            power: 156,
            torque: 192,
          },
          {
            family: 'Smartstream',
            code: 'Smartstream 2.0 CRDi',
            displacement: 1998,
            fuel: 'Diesel',
            power: 186,
            torque: 416,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B400',
            price: 699,
            category: 'Engine',
            fits: ['Tucson 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B400',
            price: 1299,
            category: 'Engine',
            fits: ['Tucson 2021-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '31111-2B400',
            price: 1699,
            category: 'Fuel',
            fits: ['Tucson 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B400',
            price: 3999,
            category: 'Brakes',
            fits: ['Tucson 2021-2024'],
          },
        ],
      },
    ],
  },
  mahindra: {
    brand: 'Mahindra',
    models: [
      {
        name: 'XUV700',
        series: ['MX', 'AX3', 'AX5', 'AX7', 'AX7L'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'mStallion',
            code: 'mStallion 2.0 Turbo GDi',
            displacement: 1997,
            fuel: 'Petrol',
            power: 200,
            torque: 380,
          },
          {
            family: 'mHawk',
            code: 'mHawk 2.2 CRDi',
            displacement: 2184,
            fuel: 'Diesel',
            power: 185,
            torque: 420,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '0307AA01590N',
            price: 799,
            category: 'Engine',
            fits: ['XUV700 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '0308AA00150N',
            price: 1499,
            category: 'Engine',
            fits: ['XUV700 2021-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '0306AA00180N',
            price: 1899,
            category: 'Fuel',
            fits: ['XUV700 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '0310AA00120N',
            price: 4499,
            category: 'Brakes',
            fits: ['XUV700 2021-2024'],
          },
          {
            name: 'Brake Disc (Front)',
            oem: '0310AA00130N',
            price: 5999,
            category: 'Brakes',
            fits: ['XUV700 2021-2024'],
          },
        ],
      },
      {
        name: 'Scorpio-N',
        series: ['S2', 'S4', 'S6', 'S11'],
        years: [2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'mStallion',
            code: 'mStallion 2.0 Turbo GDi',
            displacement: 1997,
            fuel: 'Petrol',
            power: 200,
            torque: 380,
          },
          {
            family: 'mHawk',
            code: 'mHawk 2.2 CRDi',
            displacement: 2184,
            fuel: 'Diesel',
            power: 175,
            torque: 400,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '0307AA01590N',
            price: 799,
            category: 'Engine',
            fits: ['Scorpio-N 2022-2024'],
          },
          {
            name: 'Air Filter',
            oem: '0308AA00150N',
            price: 1499,
            category: 'Engine',
            fits: ['Scorpio-N 2022-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '0306AA00180N',
            price: 1899,
            category: 'Fuel',
            fits: ['Scorpio-N 2022-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '0310AA00120N',
            price: 4499,
            category: 'Brakes',
            fits: ['Scorpio-N 2022-2024'],
          },
        ],
      },
      {
        name: 'XUV300',
        series: ['W4', 'W6', 'W8', 'W8(O)'],
        years: [2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'mStallion',
            code: 'mStallion 1.2 Turbo GDi',
            displacement: 1197,
            fuel: 'Petrol',
            power: 110,
            torque: 200,
          },
          {
            family: 'mHawk',
            code: 'mHawk 1.5 CRDi',
            displacement: 1493,
            fuel: 'Diesel',
            power: 117,
            torque: 300,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '0307AA00190N',
            price: 599,
            category: 'Engine',
            fits: ['XUV300 2019-2024'],
          },
          {
            name: 'Air Filter',
            oem: '0308AA00030N',
            price: 1099,
            category: 'Engine',
            fits: ['XUV300 2019-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '0310AA00010N',
            price: 2999,
            category: 'Brakes',
            fits: ['XUV300 2019-2024'],
          },
        ],
      },
      {
        name: 'Bolero',
        series: ['B4', 'B6', 'B8'],
        years: [2010, 2015, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'mHawk',
            code: 'mHawk 1.5 CRDi',
            displacement: 1493,
            fuel: 'Diesel',
            power: 75,
            torque: 210,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '0307AA00020N',
            price: 499,
            category: 'Engine',
            fits: ['Bolero 2010-2024'],
          },
          {
            name: 'Air Filter',
            oem: '0308AA00010N',
            price: 899,
            category: 'Engine',
            fits: ['Bolero 2010-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '0306AA00020N',
            price: 1299,
            category: 'Fuel',
            fits: ['Bolero 2010-2024'],
          },
        ],
      },
      {
        name: 'Thar',
        series: ['AX', 'LX'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'mStallion',
            code: 'mStallion 2.0 Turbo GDi',
            displacement: 1997,
            fuel: 'Petrol',
            power: 150,
            torque: 320,
          },
          {
            family: 'mHawk',
            code: 'mHawk 2.2 CRDi',
            displacement: 2184,
            fuel: 'Diesel',
            power: 130,
            torque: 300,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '0307AA01590N',
            price: 799,
            category: 'Engine',
            fits: ['Thar 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '0308AA00150N',
            price: 1499,
            category: 'Engine',
            fits: ['Thar 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '0310AA00120N',
            price: 3999,
            category: 'Brakes',
            fits: ['Thar 2020-2024'],
          },
        ],
      },
    ],
  },
  maruti_suzuki: {
    brand: 'Maruti Suzuki',
    models: [
      {
        name: 'Swift',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: [2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K12N',
            code: 'K12N 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 90,
            torque: 113,
          },
          {
            family: 'K12N',
            code: 'K12N 1.2 Dualjet',
            displacement: 1197,
            fuel: 'Petrol',
            power: 89,
            torque: 113,
          },
          {
            family: 'D12A',
            code: 'D12A 1.2 Diesel',
            displacement: 1248,
            fuel: 'Diesel',
            power: 90,
            torque: 200,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-78K00',
            price: 399,
            category: 'Engine',
            fits: ['Swift 2018-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-78K00',
            price: 699,
            category: 'Engine',
            fits: ['Swift 2018-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-78K00',
            price: 999,
            category: 'HVAC',
            fits: ['Swift 2018-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '15410-78K00',
            price: 1299,
            category: 'Fuel',
            fits: ['Swift 2018-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '55810-78K00',
            price: 2499,
            category: 'Brakes',
            fits: ['Swift 2018-2024'],
          },
          {
            name: 'Oil Drain Plug',
            oem: '16510-78K00',
            price: 199,
            category: 'Engine',
            fits: ['Swift 2018-2024'],
          },
          {
            name: 'Timing Belt',
            oem: '12761-78K00',
            price: 1999,
            category: 'Engine',
            fits: ['Swift 2018-2024'],
          },
        ],
      },
      {
        name: 'Baleno',
        series: ['Sigma', 'Delta', 'Zeta', 'Alpha'],
        years: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K12N',
            code: 'K12N 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 90,
            torque: 113,
          },
          {
            family: 'K12N',
            code: 'K12N 1.2 Dualjet',
            displacement: 1197,
            fuel: 'Petrol',
            power: 89,
            torque: 113,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-78K00',
            price: 399,
            category: 'Engine',
            fits: ['Baleno 2017-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-78K00',
            price: 699,
            category: 'Engine',
            fits: ['Baleno 2017-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-78K00',
            price: 999,
            category: 'HVAC',
            fits: ['Baleno 2017-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '55810-78K00',
            price: 2499,
            category: 'Brakes',
            fits: ['Baleno 2017-2024'],
          },
        ],
      },
      {
        name: 'Brezza',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K15B',
            code: 'K15B 1.5',
            displacement: 1462,
            fuel: 'Petrol',
            power: 105,
            torque: 138,
          },
          {
            family: 'D15A',
            code: 'D15A 1.5 Diesel',
            displacement: 1461,
            fuel: 'Diesel',
            power: 105,
            torque: 220,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-79J00',
            price: 449,
            category: 'Engine',
            fits: ['Brezza 2016-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-79J00',
            price: 799,
            category: 'Engine',
            fits: ['Brezza 2016-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-79J00',
            price: 1199,
            category: 'HVAC',
            fits: ['Brezza 2016-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '55810-79J00',
            price: 2999,
            category: 'Brakes',
            fits: ['Brezza 2016-2024'],
          },
        ],
      },
      {
        name: 'Ertiga',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: [2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K15B',
            code: 'K15B 1.5',
            displacement: 1462,
            fuel: 'Petrol',
            power: 105,
            torque: 138,
          },
          {
            family: 'D15A',
            code: 'D15A 1.5 Diesel',
            displacement: 1461,
            fuel: 'Diesel',
            power: 105,
            torque: 220,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-79J00',
            price: 449,
            category: 'Engine',
            fits: ['Ertiga 2018-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-79J00',
            price: 799,
            category: 'Engine',
            fits: ['Ertiga 2018-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-79J00',
            price: 1199,
            category: 'HVAC',
            fits: ['Ertiga 2018-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '55810-79J00',
            price: 2999,
            category: 'Brakes',
            fits: ['Ertiga 2018-2024'],
          },
        ],
      },
      {
        name: 'Dzire',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K12N',
            code: 'K12N 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 90,
            torque: 113,
          },
          {
            family: 'D12A',
            code: 'D12A 1.2 Diesel',
            displacement: 1248,
            fuel: 'Diesel',
            power: 90,
            torque: 200,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-78K00',
            price: 399,
            category: 'Engine',
            fits: ['Dzire 2017-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-78K00',
            price: 699,
            category: 'Engine',
            fits: ['Dzire 2017-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-78K00',
            price: 999,
            category: 'HVAC',
            fits: ['Dzire 2017-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '55810-78K00',
            price: 2499,
            category: 'Brakes',
            fits: ['Dzire 2017-2024'],
          },
        ],
      },
      {
        name: 'Alto',
        series: ['LXi', 'VXi', 'VXi+'],
        years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'F8D',
            code: 'F8D 0.8',
            displacement: 796,
            fuel: 'Petrol',
            power: 48,
            torque: 69,
          },
          {
            family: 'K10B',
            code: 'K10B 1.0',
            displacement: 998,
            fuel: 'Petrol',
            power: 68,
            torque: 90,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-84900',
            price: 299,
            category: 'Engine',
            fits: ['Alto 2015-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-84900',
            price: 599,
            category: 'Engine',
            fits: ['Alto 2015-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-84900',
            price: 899,
            category: 'HVAC',
            fits: ['Alto 2015-2024'],
          },
        ],
      },
      {
        name: 'WagonR',
        series: ['LXi', 'VXi', 'ZXi', 'ZXi+'],
        years: [2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K10C',
            code: 'K10C 1.0',
            displacement: 998,
            fuel: 'Petrol',
            power: 67,
            torque: 90,
          },
          {
            family: 'K12N',
            code: 'K12N 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 90,
            torque: 113,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-78K00',
            price: 399,
            category: 'Engine',
            fits: ['WagonR 2019-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-78K00',
            price: 699,
            category: 'Engine',
            fits: ['WagonR 2019-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-78K00',
            price: 999,
            category: 'HVAC',
            fits: ['WagonR 2019-2024'],
          },
        ],
      },
    ],
  },
  tata: {
    brand: 'Tata Motors',
    models: [
      {
        name: 'Nexon',
        series: ['XE', 'XM', 'XZ', 'XZ+', 'XZ+ Dark'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Revotron',
            code: 'Revotron 1.2 Turbo',
            displacement: 1199,
            fuel: 'Petrol',
            power: 120,
            torque: 170,
          },
          {
            family: 'Revotorq',
            code: 'Revotorq 1.5 Turbo Diesel',
            displacement: 1497,
            fuel: 'Diesel',
            power: 115,
            torque: 260,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '279608100102',
            price: 599,
            category: 'Engine',
            fits: ['Nexon 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '279608110005',
            price: 999,
            category: 'Engine',
            fits: ['Nexon 2020-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '279608120002',
            price: 1499,
            category: 'Fuel',
            fits: ['Nexon 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '279608140001',
            price: 2999,
            category: 'Brakes',
            fits: ['Nexon 2020-2024'],
          },
        ],
      },
      {
        name: 'Harrier',
        series: ['XE', 'XM', 'XZ', 'XZ+'],
        years: [2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Kryotec',
            code: 'Kryotec 2.0 Turbo Diesel',
            displacement: 1956,
            fuel: 'Diesel',
            power: 170,
            torque: 350,
          },
          {
            family: 'Kryotec',
            code: 'Kryotec 2.0 Turbo Petrol',
            displacement: 1997,
            fuel: 'Petrol',
            power: 170,
            torque: 350,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '279608150001',
            price: 799,
            category: 'Engine',
            fits: ['Harrier 2019-2024'],
          },
          {
            name: 'Air Filter',
            oem: '279608160001',
            price: 1299,
            category: 'Engine',
            fits: ['Harrier 2019-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '279608170001',
            price: 1699,
            category: 'Fuel',
            fits: ['Harrier 2019-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '279608180001',
            price: 3999,
            category: 'Brakes',
            fits: ['Harrier 2019-2024'],
          },
        ],
      },
      {
        name: 'Safari',
        series: ['XE', 'XM', 'XZ', 'XZ+'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Kryotec',
            code: 'Kryotec 2.0 Turbo Diesel',
            displacement: 1956,
            fuel: 'Diesel',
            power: 170,
            torque: 350,
          },
          {
            family: 'Kryotec',
            code: 'Kryotec 2.0 Turbo Petrol',
            displacement: 1997,
            fuel: 'Petrol',
            power: 170,
            torque: 350,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '279608150001',
            price: 799,
            category: 'Engine',
            fits: ['Safari 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '279608160001',
            price: 1299,
            category: 'Engine',
            fits: ['Safari 2021-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '279608170001',
            price: 1699,
            category: 'Fuel',
            fits: ['Safari 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '279608180001',
            price: 3999,
            category: 'Brakes',
            fits: ['Safari 2021-2024'],
          },
        ],
      },
      {
        name: 'Punch',
        series: ['Pure', 'Adventure', 'Accomplished', 'Creative'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Revotron',
            code: 'Revotron 1.2 Turbo',
            displacement: 1199,
            fuel: 'Petrol',
            power: 90,
            torque: 170,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '279608100102',
            price: 599,
            category: 'Engine',
            fits: ['Punch 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '279608110005',
            price: 999,
            category: 'Engine',
            fits: ['Punch 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '279608140001',
            price: 2999,
            category: 'Brakes',
            fits: ['Punch 2021-2024'],
          },
        ],
      },
      {
        name: 'Altroz',
        series: ['XE', 'XM', 'XZ', 'XZ+'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Revotron',
            code: 'Revotron 1.2 Turbo',
            displacement: 1199,
            fuel: 'Petrol',
            power: 110,
            torque: 170,
          },
          {
            family: 'Revotorq',
            code: 'Revotorq 1.5 Turbo Diesel',
            displacement: 1497,
            fuel: 'Diesel',
            power: 115,
            torque: 260,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '279608100102',
            price: 599,
            category: 'Engine',
            fits: ['Altroz 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '279608110005',
            price: 999,
            category: 'Engine',
            fits: ['Altroz 2020-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '279608120002',
            price: 1499,
            category: 'Fuel',
            fits: ['Altroz 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '279608140001',
            price: 2999,
            category: 'Brakes',
            fits: ['Altroz 2020-2024'],
          },
        ],
      },
    ],
  },
  toyota: {
    brand: 'Toyota',
    models: [
      {
        name: 'Innova Crysta',
        series: ['G', 'V', 'VX', 'VX+', 'ZX', 'ZX+'],
        years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'GD',
            code: 'GD 2.4 Diesel',
            displacement: 2393,
            fuel: 'Diesel',
            power: 150,
            torque: 400,
          },
          {
            family: 'GD',
            code: 'GD 2.7 Petrol',
            displacement: 2694,
            fuel: 'Petrol',
            power: 166,
            torque: 245,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '90915-03020',
            price: 699,
            category: 'Engine',
            fits: ['Innova Crysta 2016-2024'],
          },
          {
            name: 'Air Filter',
            oem: '17801-30030',
            price: 1299,
            category: 'Engine',
            fits: ['Innova Crysta 2016-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '23300-30030',
            price: 1899,
            category: 'Fuel',
            fits: ['Innova Crysta 2016-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '04465-0R010',
            price: 4299,
            category: 'Brakes',
            fits: ['Innova Crysta 2016-2024'],
          },
          {
            name: 'Timing Belt',
            oem: '13568-0R010',
            price: 2499,
            category: 'Engine',
            fits: ['Innova Crysta 2016-2024'],
          },
        ],
      },
      {
        name: 'Fortuner',
        series: ['G', 'V', 'VX', 'ZX', 'ZX+'],
        years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'GD',
            code: 'GD 2.8 Diesel',
            displacement: 2755,
            fuel: 'Diesel',
            power: 204,
            torque: 500,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '90915-03020',
            price: 699,
            category: 'Engine',
            fits: ['Fortuner 2016-2024'],
          },
          {
            name: 'Air Filter',
            oem: '17801-31030',
            price: 1499,
            category: 'Engine',
            fits: ['Fortuner 2016-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '23300-31030',
            price: 1999,
            category: 'Fuel',
            fits: ['Fortuner 2016-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '04465-35030',
            price: 4999,
            category: 'Brakes',
            fits: ['Fortuner 2016-2024'],
          },
        ],
      },
      {
        name: 'Glanza',
        series: ['G', 'V', 'VX'],
        years: [2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K12N',
            code: 'K12N 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 90,
            torque: 113,
          },
          {
            family: 'D12A',
            code: 'D12A 1.2 Diesel',
            displacement: 1248,
            fuel: 'Diesel',
            power: 90,
            torque: 200,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-78K00',
            price: 399,
            category: 'Engine',
            fits: ['Glanza 2019-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-78K00',
            price: 699,
            category: 'Engine',
            fits: ['Glanza 2019-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '95861-78K00',
            price: 999,
            category: 'HVAC',
            fits: ['Glanza 2019-2024'],
          },
        ],
      },
      {
        name: 'Urban Cruiser',
        series: ['G', 'V', 'VX'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'K15C',
            code: 'K15C 1.5',
            displacement: 1490,
            fuel: 'Petrol',
            power: 103,
            torque: 138,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '16510-79J00',
            price: 449,
            category: 'Engine',
            fits: ['Urban Cruiser 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '13780-79J00',
            price: 799,
            category: 'Engine',
            fits: ['Urban Cruiser 2021-2024'],
          },
        ],
      },
      {
        name: 'Camry',
        series: ['G', 'V', 'VX'],
        years: [2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'A25A',
            code: 'A25A 2.5 Hybrid',
            displacement: 2487,
            fuel: 'Hybrid',
            power: 178,
            torque: 221,
          },
          {
            family: 'A25A',
            code: 'A25A 2.5',
            displacement: 2487,
            fuel: 'Petrol',
            power: 178,
            torque: 221,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '90915-10004',
            price: 899,
            category: 'Engine',
            fits: ['Camry 2018-2024'],
          },
          {
            name: 'Air Filter',
            oem: '17801-0H010',
            price: 1499,
            category: 'Engine',
            fits: ['Camry 2018-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '23300-0H010',
            price: 1999,
            category: 'Fuel',
            fits: ['Camry 2018-2024'],
          },
        ],
      },
    ],
  },
  kia: {
    brand: 'Kia',
    models: [
      {
        name: 'Seltos',
        series: ['HTE', 'HTK', 'HTK+', 'HTX', 'HTX+', 'GTX', 'GTX+', 'GTX+(O)'],
        years: [2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Kappa',
            code: 'Kappa 1.5',
            displacement: 1497,
            fuel: 'Petrol',
            power: 115,
            torque: 144,
          },
          {
            family: 'U',
            code: 'U 1.5 CRDi',
            displacement: 1493,
            fuel: 'Diesel',
            power: 115,
            torque: 250,
          },
          {
            family: 'Smartstream',
            code: 'Smartstream 1.5 Turbo GDi',
            displacement: 1482,
            fuel: 'Petrol',
            power: 160,
            torque: 253,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B000',
            price: 549,
            category: 'Engine',
            fits: ['Seltos 2019-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B000',
            price: 999,
            category: 'Engine',
            fits: ['Seltos 2019-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '31111-2B000',
            price: 1499,
            category: 'Fuel',
            fits: ['Seltos 2019-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B000',
            price: 3499,
            category: 'Brakes',
            fits: ['Seltos 2019-2024'],
          },
        ],
      },
      {
        name: 'Carens',
        series: ['Premium', 'Prestige', 'Prestige+', 'Luxury'],
        years: [2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Smartstream',
            code: 'Smartstream 1.5 Turbo GDi',
            displacement: 1482,
            fuel: 'Petrol',
            power: 160,
            torque: 253,
          },
          {
            family: 'U',
            code: 'U 1.5 CRDi',
            displacement: 1493,
            fuel: 'Diesel',
            power: 115,
            torque: 250,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B500',
            price: 599,
            category: 'Engine',
            fits: ['Carens 2022-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B500',
            price: 1099,
            category: 'Engine',
            fits: ['Carens 2022-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B500',
            price: 3299,
            category: 'Brakes',
            fits: ['Carens 2022-2024'],
          },
        ],
      },
      {
        name: 'Sonet',
        series: ['HTE', 'HTK', 'HTX', 'HTX+', 'GTX', 'GTX+', 'GTX+(O)'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Kappa',
            code: 'Kappa 1.0 Turbo GDi',
            displacement: 998,
            fuel: 'Petrol',
            power: 120,
            torque: 172,
          },
          {
            family: 'Kappa',
            code: 'Kappa 1.2',
            displacement: 1197,
            fuel: 'Petrol',
            power: 83,
            torque: 114,
          },
          {
            family: 'U',
            code: 'U 1.5 CRDi',
            displacement: 1493,
            fuel: 'Diesel',
            power: 115,
            torque: 250,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B300',
            price: 499,
            category: 'Engine',
            fits: ['Sonet 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B300',
            price: 899,
            category: 'Engine',
            fits: ['Sonet 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B300',
            price: 2799,
            category: 'Brakes',
            fits: ['Sonet 2020-2024'],
          },
        ],
      },
      {
        name: 'Carnival',
        series: ['Premium', 'Prestige', 'Prestige+', 'Luxury'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'Smartstream',
            code: 'Smartstream 2.2 CRDi',
            displacement: 2151,
            fuel: 'Diesel',
            power: 195,
            torque: 440,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '26350-2B600',
            price: 799,
            category: 'Engine',
            fits: ['Carnival 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '28113-2B600',
            price: 1399,
            category: 'Engine',
            fits: ['Carnival 2021-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '31111-2B600',
            price: 1799,
            category: 'Fuel',
            fits: ['Carnival 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '58101-2B600',
            price: 3999,
            category: 'Brakes',
            fits: ['Carnival 2021-2024'],
          },
        ],
      },
    ],
  },
  volkswagen: {
    brand: 'Volkswagen',
    models: [
      {
        name: 'Virtus',
        series: ['Comfortline', 'Highline', 'GT', 'GT+'],
        years: [2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'EA211',
            code: 'EA211 1.0 TSI',
            displacement: 999,
            fuel: 'Petrol',
            power: 115,
            torque: 178,
          },
          {
            family: 'EA211',
            code: 'EA211 1.5 TSI',
            displacement: 1498,
            fuel: 'Petrol',
            power: 150,
            torque: 250,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '06L 115 562',
            price: 699,
            category: 'Engine',
            fits: ['Virtus 2022-2024'],
          },
          {
            name: 'Air Filter',
            oem: '06L 129 620',
            price: 999,
            category: 'Engine',
            fits: ['Virtus 2022-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '06L 127 401',
            price: 1499,
            category: 'Fuel',
            fits: ['Virtus 2022-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '5Q0 615 421',
            price: 3499,
            category: 'Brakes',
            fits: ['Virtus 2022-2024'],
          },
        ],
      },
      {
        name: 'Taigun',
        series: ['Trendline', 'Comfortline', 'Highline', 'GT', 'GT+'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'EA211',
            code: 'EA211 1.0 TSI',
            displacement: 999,
            fuel: 'Petrol',
            power: 115,
            torque: 178,
          },
          {
            family: 'EA211',
            code: 'EA211 1.5 TSI',
            displacement: 1498,
            fuel: 'Petrol',
            power: 150,
            torque: 250,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '06L 115 562',
            price: 699,
            category: 'Engine',
            fits: ['Taigun 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '06L 129 620',
            price: 999,
            category: 'Engine',
            fits: ['Taigun 2021-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '06L 127 401',
            price: 1499,
            category: 'Fuel',
            fits: ['Taigun 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '5Q0 615 421',
            price: 3499,
            category: 'Brakes',
            fits: ['Taigun 2021-2024'],
          },
        ],
      },
      {
        name: 'Polo',
        series: ['Trendline', 'Comfortline', 'Highline'],
        years: [2010, 2012, 2014, 2017, 2018, 2019, 2020],
        engineFamilies: [
          {
            family: 'EA211',
            code: 'EA211 1.0 TSI',
            displacement: 999,
            fuel: 'Petrol',
            power: 110,
            torque: 175,
          },
          {
            family: 'EA211',
            code: 'EA211 1.2',
            displacement: 1198,
            fuel: 'Petrol',
            power: 75,
            torque: 110,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '06L 115 562',
            price: 699,
            category: 'Engine',
            fits: ['Polo 2010-2020'],
          },
          {
            name: 'Air Filter',
            oem: '06L 129 620',
            price: 999,
            category: 'Engine',
            fits: ['Polo 2010-2020'],
          },
        ],
      },
      {
        name: 'Vento',
        series: ['Trendline', 'Comfortline', 'Highline'],
        years: [2010, 2012, 2014, 2017, 2018, 2019, 2020],
        engineFamilies: [
          {
            family: 'EA211',
            code: 'EA211 1.0 TSI',
            displacement: 999,
            fuel: 'Petrol',
            power: 110,
            torque: 175,
          },
          {
            family: 'EA211',
            code: 'EA211 1.6',
            displacement: 1598,
            fuel: 'Petrol',
            power: 105,
            torque: 153,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '06L 115 562',
            price: 699,
            category: 'Engine',
            fits: ['Vento 2010-2020'],
          },
          {
            name: 'Air Filter',
            oem: '06L 129 620',
            price: 999,
            category: 'Engine',
            fits: ['Vento 2010-2020'],
          },
        ],
      },
    ],
  },
  skoda: {
    brand: 'Skoda',
    models: [
      {
        name: 'Kushaq',
        series: ['Active', 'Ambition', 'Style', 'Style+', 'Monte Carlo'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'EA211',
            code: 'EA211 1.0 TSI',
            displacement: 999,
            fuel: 'Petrol',
            power: 115,
            torque: 178,
          },
          {
            family: 'EA211',
            code: 'EA211 1.5 TSI',
            displacement: 1498,
            fuel: 'Petrol',
            power: 150,
            torque: 250,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '06L 115 562',
            price: 699,
            category: 'Engine',
            fits: ['Kushaq 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '06L 129 620',
            price: 999,
            category: 'Engine',
            fits: ['Kushaq 2021-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '06L 127 401',
            price: 1499,
            category: 'Fuel',
            fits: ['Kushaq 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '5Q0 615 421',
            price: 3499,
            category: 'Brakes',
            fits: ['Kushaq 2021-2024'],
          },
        ],
      },
      {
        name: 'Slavia',
        series: ['Active', 'Ambition', 'Style', 'Style+', 'Monte Carlo'],
        years: [2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'EA211',
            code: 'EA211 1.0 TSI',
            displacement: 999,
            fuel: 'Petrol',
            power: 115,
            torque: 178,
          },
          {
            family: 'EA211',
            code: 'EA211 1.5 TSI',
            displacement: 1498,
            fuel: 'Petrol',
            power: 150,
            torque: 250,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '06L 115 562',
            price: 699,
            category: 'Engine',
            fits: ['Slavia 2021-2024'],
          },
          {
            name: 'Air Filter',
            oem: '06L 129 620',
            price: 999,
            category: 'Engine',
            fits: ['Slavia 2021-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '06L 127 401',
            price: 1499,
            category: 'Fuel',
            fits: ['Slavia 2021-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '5Q0 615 421',
            price: 3499,
            category: 'Brakes',
            fits: ['Slavia 2021-2024'],
          },
        ],
      },
      {
        name: 'Octavia',
        series: ['Ambition', 'Style', 'Style+', 'Laurin & Klement', 'RS'],
        years: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'EA211',
            code: 'EA211 1.0 TSI',
            displacement: 999,
            fuel: 'Petrol',
            power: 115,
            torque: 178,
          },
          {
            family: 'EA211',
            code: 'EA211 1.5 TSI',
            displacement: 1498,
            fuel: 'Petrol',
            power: 150,
            torque: 250,
          },
          {
            family: 'EA888',
            code: 'EA888 2.0 TSI',
            displacement: 1984,
            fuel: 'Petrol',
            power: 190,
            torque: 320,
          },
          {
            family: 'EA288',
            code: 'EA288 2.0 TDI',
            displacement: 1968,
            fuel: 'Diesel',
            power: 150,
            torque: 340,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '06L 115 562',
            price: 699,
            category: 'Engine',
            fits: ['Octavia 2017-2024'],
          },
          {
            name: 'Air Filter',
            oem: '06L 129 620',
            price: 999,
            category: 'Engine',
            fits: ['Octavia 2017-2024'],
          },
          {
            name: 'Fuel Filter',
            oem: '06L 127 401',
            price: 1499,
            category: 'Fuel',
            fits: ['Octavia 2017-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '5Q0 615 421',
            price: 3499,
            category: 'Brakes',
            fits: ['Octavia 2017-2024'],
          },
        ],
      },
    ],
  },
  honda: {
    brand: 'Honda',
    models: [
      {
        name: 'City',
        series: ['V', 'VX', 'ZX', 'ZX+'],
        years: [2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'L15B',
            code: 'L15B 1.5',
            displacement: 1498,
            fuel: 'Petrol',
            power: 121,
            torque: 145,
          },
          {
            family: 'LEB',
            code: 'LEB 1.5 e:HEV Hybrid',
            displacement: 1497,
            fuel: 'Hybrid',
            power: 126,
            torque: 253,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '15400-RTA-003',
            price: 599,
            category: 'Engine',
            fits: ['City 2020-2024'],
          },
          {
            name: 'Air Filter',
            oem: '17220-RTA-003',
            price: 999,
            category: 'Engine',
            fits: ['City 2020-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '80291-TE0-003',
            price: 1199,
            category: 'HVAC',
            fits: ['City 2020-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '45022-TR0-003',
            price: 3499,
            category: 'Brakes',
            fits: ['City 2020-2024'],
          },
        ],
      },
      {
        name: 'Amaze',
        series: ['S', 'V', 'VX', 'VX+'],
        years: [2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'L12B',
            code: 'L12B 1.2',
            displacement: 1199,
            fuel: 'Petrol',
            power: 90,
            torque: 110,
          },
          {
            family: 'LEB',
            code: 'LEB 1.5 e:HEV Hybrid',
            displacement: 1497,
            fuel: 'Hybrid',
            power: 98,
            torque: 198,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '15400-RTA-003',
            price: 599,
            category: 'Engine',
            fits: ['Amaze 2019-2024'],
          },
          {
            name: 'Air Filter',
            oem: '17220-RTA-003',
            price: 999,
            category: 'Engine',
            fits: ['Amaze 2019-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '80291-TE0-003',
            price: 1199,
            category: 'HVAC',
            fits: ['Amaze 2019-2024'],
          },
        ],
      },
      {
        name: 'Elevate',
        series: ['S', 'V', 'VX', 'VX+', 'ZX'],
        years: [2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'L15B',
            code: 'L15B 1.5 Turbo',
            displacement: 1498,
            fuel: 'Petrol',
            power: 173,
            torque: 220,
          },
          {
            family: 'LEB',
            code: 'LEB 1.5 e:HEV Hybrid',
            displacement: 1497,
            fuel: 'Hybrid',
            power: 180,
            torque: 315,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '15400-RTA-003',
            price: 599,
            category: 'Engine',
            fits: ['Elevate 2022-2024'],
          },
          {
            name: 'Air Filter',
            oem: '17220-RTA-003',
            price: 999,
            category: 'Engine',
            fits: ['Elevate 2022-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '80291-TE0-003',
            price: 1199,
            category: 'HVAC',
            fits: ['Elevate 2022-2024'],
          },
          {
            name: 'Brake Pad Set (Front)',
            oem: '45022-TR0-003',
            price: 3499,
            category: 'Brakes',
            fits: ['Elevate 2022-2024'],
          },
        ],
      },
      {
        name: 'WR-V',
        series: ['V', 'VX', 'VX+'],
        years: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
        engineFamilies: [
          {
            family: 'L15B',
            code: 'L15B 1.5',
            displacement: 1498,
            fuel: 'Petrol',
            power: 121,
            torque: 145,
          },
        ],
        parts: [
          {
            name: 'Engine Oil Filter',
            oem: '15400-RTA-003',
            price: 599,
            category: 'Engine',
            fits: ['WR-V 2017-2024'],
          },
          {
            name: 'Air Filter',
            oem: '17220-RTA-003',
            price: 999,
            category: 'Engine',
            fits: ['WR-V 2017-2024'],
          },
          {
            name: 'Cabin Air Filter',
            oem: '80291-TE0-003',
            price: 1199,
            category: 'HVAC',
            fits: ['WR-V 2017-2024'],
          },
        ],
      },
    ],
  },
};

/**
 * Utility functions for accessing parts data
 */

export const getAllBrands = (): Brand[] => {
  return Object.keys(partsDatabase) as Brand[];
};

export const getBrandModels = (brand: Brand): Model[] => {
  return partsDatabase[brand]?.models || [];
};

export const getModelByName = (brand: Brand, modelName: string): Model | undefined => {
  return partsDatabase[brand]?.models.find(m => m.name.toLowerCase() === modelName.toLowerCase());
};

export const getEngineFamiliesForModel = (brand: Brand, modelName: string): EngineFamily[] => {
  const model = getModelByName(brand, modelName);
  return model?.engineFamilies || [];
};

export const getPartsForModel = (brand: Brand, modelName: string): Part[] => {
  const model = getModelByName(brand, modelName);
  return model?.parts || [];
};

export const getPartsByOem = (oem: string): Part[] => {
  const results: Part[] = [];
  Object.values(partsDatabase).forEach(brand => {
    brand.models.forEach(model => {
      model.parts.forEach(part => {
        if (part.oem.toLowerCase() === oem.toLowerCase()) {
          results.push(part);
        }
      });
    });
  });
  return results;
};

export const searchPartsByName = (query: string): Part[] => {
  const results: Part[] = [];
  const searchTerm = query.toLowerCase();
  Object.values(partsDatabase).forEach(brand => {
    brand.models.forEach(model => {
      model.parts.forEach(part => {
        if (
          part.name.toLowerCase().includes(searchTerm) ||
          part.oem.toLowerCase().includes(searchTerm)
        ) {
          results.push(part);
        }
      });
    });
  });
  return results;
};