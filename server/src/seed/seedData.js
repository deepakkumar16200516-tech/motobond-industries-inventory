require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');
const Enquiry = require('../models/Enquiry');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/motobond_inventory';

const VENDORS = [
  {
    name: 'Tesa Automotive India Pvt Ltd',
    contactPerson: 'Rajesh Kulkarni',
    email: 'rajesh.kulkarni@tesa-auto.example.com',
    phone: '2066421900',
    address: 'Plot E-42, Chakan MIDC Phase II',
    city: 'Pune, Maharashtra',
    gstNumber: '27AABCT1234F1Z5',
    leadTimeDays: 4,
  },
  {
    name: '3M Industrial Adhesives Division',
    contactPerson: 'Ananya Nair',
    email: 'ananya.nair@3m-industrial.example.com',
    phone: '8022231414',
    address: 'Electronics City Phase 1, Hosur Rd',
    city: 'Bengaluru, Karnataka',
    gstNumber: '29AAAC3192M1Z2',
    leadTimeDays: 3,
  },
  {
    name: 'Nitto Denko Automotive Polymers',
    contactPerson: 'Kenji Takahashi',
    email: 'k.takahashi@nitto-poly.example.com',
    phone: '4447418800',
    address: 'Oragadam Industrial Corridor, Sipcot',
    city: 'Chennai, Tamil Nadu',
    gstNumber: '33AAACN4491D1Z8',
    leadTimeDays: 6,
  },
  {
    name: 'Avery Dennison Performance Tapes',
    contactPerson: 'Vikramaditya Rao',
    email: 'v.rao@avery-tapes.example.com',
    phone: '1244125500',
    address: 'Sector 18, Udyog Vihar',
    city: 'Gurugram, Haryana',
    gstNumber: '06AAACA8821K1Z1',
    leadTimeDays: 5,
  },
  {
    name: 'Lohmann Adhesive Systems',
    contactPerson: 'Meera Deshmukh',
    email: 'm.deshmukh@lohmann-sys.example.com',
    phone: '2240913200',
    address: 'TTC Industrial Area, Mahape',
    city: 'Navi Mumbai, Maharashtra',
    gstNumber: '27AAACL9921B1Z9',
    leadTimeDays: 7,
  },
  {
    name: 'Scapa Automotive Solutions',
    contactPerson: 'Suresh Subramanian',
    email: 's.subramanian@scapa-auto.example.com',
    phone: '4426259100',
    address: 'Ambattur Industrial Estate',
    city: 'Chennai, Tamil Nadu',
    gstNumber: '33AAACS7123E1Z4',
    leadTimeDays: 4,
  },
  {
    name: 'Saint-Gobain Tape Solutions',
    contactPerson: 'Priya Menon',
    email: 'priya.menon@sg-tapes.example.com',
    phone: '8041127700',
    address: 'Whitefield Industrial Area',
    city: 'Bengaluru, Karnataka',
    gstNumber: '29AAACS5521Q1Z7',
    leadTimeDays: 5,
  },
  {
    name: 'Berry Global Engineered Tapes',
    contactPerson: 'Arjun Malhotra',
    email: 'arjun.m@berry-tapes.example.com',
    phone: '2717610400',
    address: 'Sanand GIDC Phase II',
    city: 'Ahmedabad, Gujarat',
    gstNumber: '24AAACB6631N1Z3',
    leadTimeDays: 6,
  },
  {
    name: 'Coroplast Harness Tapes India',
    contactPerson: 'Deepak Verma',
    email: 'd.verma@coroplast-in.example.com',
    phone: '1204568900',
    address: 'Ecotech III, Greater Noida',
    city: 'Noida, Uttar Pradesh',
    gstNumber: '09AAACC4412P1Z6',
    leadTimeDays: 4,
  },
  {
    name: 'Intertape Polymer Automotive',
    contactPerson: 'Kavitha Iyer',
    email: 'kavitha.iyer@intertape-auto.example.com',
    phone: '4433012210',
    address: 'Sriperumbudur Hi-Tech SEZ',
    city: 'Kanchipuram, Tamil Nadu',
    gstNumber: '33AAACI3319R1Z2',
    leadTimeDays: 5,
  },
];

const CATEGORIES = [
  {
    name: 'Acrylic Foam Tapes',
    prefix: 'MB-AFT',
    seriesNames: [
      'VHB Structural Trim Bond',
      'Viscoelastic Emblem Mount',
      'Exterior Cladding Acrylic Core',
      'Rocker Panel High-Peel Foam',
      'Spoiler & Roof Rail Bond',
      'Weatherstrip Primerless Core',
    ],
    widths: [12, 19, 25, 38, 50],
    thicknesses: [0.8, 1.1, 1.5, 2.0],
    lengths: [33, 50, 66],
    brands: ['Motobond Pro', '3M VHB', 'Tesa ACXplus', 'Lohmann DuploCOLL'],
    basePrice: 1450,
  },
  {
    name: 'High-Temp Masking Tapes',
    prefix: 'MB-HTM',
    seriesNames: [
      'Paint Booth 150C Crepe Mask',
      'E-Coat Powder Cure Fine Line',
      'Two-Tone Bumper Precision Mask',
      'Clearcoat Bake Resistance Tape',
      'Silicone-Free Refinish Mask',
    ],
    widths: [18, 24, 36, 48, 72],
    thicknesses: [0.14, 0.16, 0.18],
    lengths: [50, 55, 100],
    brands: ['Motobond Therm', 'Tesa 4334', '3M 233+', 'Nitto 720'],
    basePrice: 480,
  },
  {
    name: 'Harness & Bundling Cloth Tapes',
    prefix: 'MB-HBC',
    seriesNames: [
      'PET Fleece Cabin Harness Wrap',
      'Engine Bay Abrasion Cloth',
      'Flame-Retardant EV HV Loom',
      'Velour Anti-Rattle Cable Wrap',
      'High-Flex Door Conduit Tape',
    ],
    widths: [15, 19, 25, 32],
    thicknesses: [0.22, 0.28, 0.35],
    lengths: [25, 50, 100],
    brands: ['Coroplast', 'Tesa 51608', 'Scapa Loom', 'Motobond Loom'],
    basePrice: 520,
  },
  {
    name: 'Double-Sided PET & Transfer Tapes',
    prefix: 'MB-DPT',
    seriesNames: [
      'Low-VOC Headliner Laminate',
      'Instrument Cluster Graphic Mount',
      'Mirror Heater Plate Transfer',
      'LSE Plastic Bonding Film',
      'Splicing & Seam PET Carrier',
    ],
    widths: [12, 25, 50, 75, 100],
    thicknesses: [0.05, 0.1, 0.13, 0.2],
    lengths: [50, 100, 150],
    brands: ['Avery Dennison', '3M 300LSE', 'Tesa 4965', 'Motobond Film'],
    basePrice: 890,
  },
  {
    name: 'NVH & Acoustic Foam Tapes',
    prefix: 'MB-NVH',
    seriesNames: [
      'EPDM Dashboard Gap Seal',
      'PU Acoustic Door Damper',
      'B-Pillar BSR Prevention Felt',
      'HVAC Duct Gasket Foam',
      'Sunroof Frame Anti-Squeak',
    ],
    widths: [10, 15, 20, 30, 50],
    thicknesses: [1.5, 2.0, 3.0, 5.0],
    lengths: [20, 30, 50],
    brands: ['Saint-Gobain', 'Nitto EPT', 'Scapa Foam', 'Motobond Quiet'],
    basePrice: 760,
  },
  {
    name: 'Die-Cut & Trim Mounting Tapes',
    prefix: 'MB-DTM',
    seriesNames: [
      'Pillar Garnish Pre-Laminate',
      'Wheel Arch Flare Carrier',
      'Sensor Bracket Precision Mount',
      'Badge & Lettering Transfer',
      'Grille Bezel Structural Tape',
    ],
    widths: [12, 19, 25, 40],
    thicknesses: [0.4, 0.64, 0.8, 1.2],
    lengths: [33, 50, 66],
    brands: ['Lohmann', '3M Auto', 'Avery FasMount', 'Motobond Trim'],
    basePrice: 1180,
  },
  {
    name: 'EMI & Thermal Shielding Tapes',
    prefix: 'MB-ETS',
    seriesNames: [
      'Conductive Copper Foil Shield',
      'EV Battery Thermal Barrier',
      'Aluminum Exhaust Heat Reflect',
      'Polyimide Kapton PCB Mask',
      'Grounding Busbar Foil Tape',
    ],
    widths: [12, 25, 38, 50],
    thicknesses: [0.06, 0.09, 0.12, 0.15],
    lengths: [33, 50],
    brands: ['3M EMI', 'Nitto Shield', 'Saint-Gobain', 'Motobond Volt'],
    basePrice: 1680,
  },
  {
    name: 'Surface Protection Films',
    prefix: 'MB-SPF',
    seriesNames: [
      'Transit Exterior Paint Guard',
      'Gloss Piano-Black Trim Mask',
      'Headlamp Lens Assembly Film',
      'Chrome Grille Scratch Shield',
      'Door Sill Scuff Transit Film',
    ],
    widths: [50, 100, 150, 200],
    thicknesses: [0.05, 0.07, 0.1],
    lengths: [100, 150, 200],
    brands: ['Nitto SPV', 'Tesa Bodyguard', 'Berry Protect', 'Motobond Shield'],
    basePrice: 1120,
  },
];

function buildProducts() {
  const products = [];
  let counter = 1;

  for (let cIdx = 0; cIdx < CATEGORIES.length; cIdx++) {
    const cat = CATEGORIES[cIdx];
    const targetForCat = cIdx < 5 ? 26 : 25; // 5*26 + 3*25 = 205 products

    for (let i = 0; i < targetForCat; i++) {
      const series = cat.seriesNames[i % cat.seriesNames.length];
      const widthMm = cat.widths[i % cat.widths.length];
      const thicknessMm = cat.thicknesses[(i + Math.floor(i / 5)) % cat.thicknesses.length];
      const standardRollLengthM = cat.lengths[(i + cIdx) % cat.lengths.length];
      const brand = cat.brands[(i + cIdx) % cat.brands.length];

      const sku = `${cat.prefix}-${String(counter).padStart(4, '0')}`;
      const purchasePrice = Math.round(
        cat.basePrice * (0.75 + (widthMm / 50) * 0.35 + (standardRollLengthM / 100) * 0.25)
      );
      const sellingPrice = Math.round(purchasePrice * 1.28);
      const minStockLevelM = standardRollLengthM * 3;

      products.push({
        name: `${series} ${widthMm}mm`,
        sku,
        category: cat.name,
        widthMm,
        thicknessMm,
        brand,
        standardRollLengthM,
        purchasePrice,
        sellingPrice,
        minStockLevelM,
        description: `Automotive-grade ${cat.name.toLowerCase()} (${widthMm}mm x ${thicknessMm}mm, ${standardRollLengthM}m standard roll) engineered for Tier 1 & Tier 2 assembly lines.`,
        isActive: counter % 45 !== 0, // 4 inactive legacy SKUs for realistic filtering
      });
      counter++;
    }
  }
  return products;
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding:', MONGODB_URI);

    await Promise.all([
      Product.deleteMany({}),
      Vendor.deleteMany({}),
      Roll.deleteMany({}),
      Transaction.deleteMany({}),
      Enquiry.deleteMany({}),
    ]);

    const vendors = await Vendor.insertMany(VENDORS);
    const productTemplates = buildProducts();
    const products = await Product.insertMany(productTemplates);

    const rollDocs = [];
    const txDocs = [];
    const now = Date.now();

    for (let pIdx = 0; pIdx < products.length; pIdx++) {
      const prod = products[pIdx];
      const isIntentionalLowStock = pIdx % 13 === 0; // ~16 low-stock items
      const rollCount = isIntentionalLowStock ? (pIdx % 2 === 0 ? 1 : 2) : 3 + (pIdx % 3);

      for (let rIdx = 0; rIdx < rollCount; rIdx++) {
        const vendor = vendors[(pIdx + rIdx) % vendors.length];
        const origLen = prod.standardRollLengthM;
        let remLen = origLen;
        let status = 'available';

        // Simulate realistic partial rolls after cutting
        if (isIntentionalLowStock) {
          remLen = Number((origLen * 0.42).toFixed(1));
        } else if (rIdx === 0 && pIdx % 3 === 0) {
          remLen = Number((origLen * 0.65).toFixed(1));
        } else if (rIdx === 1 && pIdx % 7 === 0) {
          remLen = Number((origLen * 0.35).toFixed(1));
        }

        // Occasional damaged roll excluded from available inventory
        if (rIdx === rollCount - 1 && pIdx % 29 === 0) {
          status = 'damaged';
        }

        const daysAgo = (pIdx + rIdx) % 7;
        const receivedAt = new Date(now - daysAgo * 86400000 - rIdx * 3600000);
        const rollId = `MB-R${String(pIdx + 1).padStart(3, '0')}-${String(rIdx + 1).padStart(2, '0')}`;

        rollDocs.push({
          rollId,
          product: prod._id,
          vendor: vendor._id,
          originalLengthM: origLen,
          remainingLengthM: remLen,
          purchaseBatch: `PO-2026-${String(1000 + pIdx).slice(-4)}`,
          unitPurchaseCost: prod.purchasePrice,
          status,
          damageReason: status === 'damaged' ? 'Edge adhesive contamination during transit' : '',
          receivedAt,
        });
      }
    }

    const insertedRolls = await Roll.insertMany(rollDocs);

    // Create matching receipt, cut, and damage transactions
    for (let i = 0; i < insertedRolls.length; i++) {
      const roll = insertedRolls[i];
      txDocs.push({
        type: 'receipt',
        product: roll.product,
        roll: roll._id,
        rollCode: roll.rollId,
        vendor: roll.vendor,
        lengthChangeM: roll.originalLengthM,
        previousLengthM: 0,
        newLengthM: roll.originalLengthM,
        referenceNo: roll.purchaseBatch,
        operatorName: 'Receiving Bay A',
        notes: `Bulk roll receipt (${roll.originalLengthM}m)`,
        createdAt: roll.receivedAt,
        updatedAt: roll.receivedAt,
      });

      if (roll.remainingLengthM < roll.originalLengthM && roll.status === 'available') {
        const cutAmt = Number((roll.originalLengthM - roll.remainingLengthM).toFixed(2));
        const cutTime = new Date(roll.receivedAt.getTime() + 7200000);
        txDocs.push({
          type: 'cut',
          product: roll.product,
          roll: roll._id,
          rollCode: roll.rollId,
          vendor: roll.vendor,
          lengthChangeM: -cutAmt,
          previousLengthM: roll.originalLengthM,
          newLengthM: roll.remainingLengthM,
          referenceNo: `WO-AUTO-${200 + (i % 80)}`,
          operatorName: ['Karthik R.', 'Sanjay M.', 'Priya D.', 'Arun K.'][i % 4],
          notes: `Precision cut ${cutAmt}m for Tier-1 stickering batch`,
          createdAt: cutTime,
          updatedAt: cutTime,
        });
      }

      if (roll.status === 'damaged') {
        const dmgTime = new Date(roll.receivedAt.getTime() + 5400000);
        txDocs.push({
          type: 'damage',
          product: roll.product,
          roll: roll._id,
          rollCode: roll.rollId,
          vendor: roll.vendor,
          lengthChangeM: -roll.remainingLengthM,
          previousLengthM: roll.remainingLengthM,
          newLengthM: 0,
          operatorName: 'QC Inspector',
          notes: roll.damageReason,
          createdAt: dmgTime,
          updatedAt: dmgTime,
        });
      }
    }

    await Transaction.insertMany(txDocs);

    await Enquiry.create({
      companyName: 'Bharat Apex Automotive Components Ltd.',
      contactName: 'Rohan Sharma',
      email: 'rohan.sharma@bharatapex.example.com',
      phone: '4428154400',
      tapeCategory: 'Acrylic Foam Tapes',
      estimatedMonthlyVolume: '25,000 metres / month',
      message: 'Requesting technical datasheet and PPAP samples for 19mm exterior emblem mounting tape.',
    });

    console.log(
      `Seeded ${products.length} products, ${vendors.length} vendors, ${insertedRolls.length} rolls, and ${txDocs.length} transactions.`
    );
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
