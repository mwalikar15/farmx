// scripts/seed.js
// Seeds all mock data into the real PostgreSQL database
// Run: node scripts/seed.js

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const { Pool } = pg;

const __dirname = dirname(fileURLToPath(import.meta.url));
try {
  const envFile = readFileSync(join(__dirname, '../.env.local'), 'utf-8');
  for (const line of envFile.split('\n')) {
    const [key, ...rest] = line.split('=');
    if (key && rest.length) process.env[key.trim()] = rest.join('=').trim();
  }
} catch (_) {}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  const client = await pool.connect();
  console.log('🌱 Starting AgriConnect seed...');

  try {
    await client.query('BEGIN');

    // ── FPOs ────────────────────────────────────────────────────────────────
    console.log('  → Seeding FPOs...');
    const fpoResult = await client.query(`
      INSERT INTO fpos (name, registration_no, address, state, district, contact_person, contact_phone)
      VALUES
        ('Patna Kisan FPO','BR-FPO-2021-0042','Danapur, Patna, Bihar','Bihar','Patna','Rajesh Kumar','9876543210'),
        ('Nalanda Agri Producer Co.','BR-FPO-2022-0118','Bihar Sharif, Nalanda, Bihar','Bihar','Nalanda','Sunita Devi','9876543211'),
        ('Mandya Raitha Sangha','KA-FPO-2020-0067','Mandya Town, Mandya, Karnataka','Karnataka','Mandya','Venkatesh Gowda','9876543212'),
        ('Dharwad Krishi Cooperative','KA-FPO-2023-0201','Hubli, Dharwad, Karnataka','Karnataka','Dharwad','Basavaraj Patil','9876543213'),
        ('Muzaffarpur Fruit Growers','BR-FPO-2024-0305','Muzaffarpur, Bihar','Bihar','Muzaffarpur','Anand Sharma','9876543214')
      ON CONFLICT DO NOTHING
      RETURNING id, name
    `);
    const fpoMap = {}; // name -> id
    fpoResult.rows.forEach(r => { fpoMap[r.name] = r.id; });

    // If FPOs already exist, fetch them
    if (Object.keys(fpoMap).length === 0) {
      const existing = await client.query('SELECT id, name FROM fpos');
      existing.rows.forEach(r => { fpoMap[r.name] = r.id; });
    }
    console.log(`     ${Object.keys(fpoMap).length} FPOs ready`);

    // ── FARMERS ─────────────────────────────────────────────────────────────
    console.log('  → Seeding Farmers...');
    const farmersData = [
      { name:'Ram Prasad Yadav', phone:'9112345001', village:'Bihta', district:'Patna', state:'Bihar', address:'Ward 5, Bihta, Patna, Bihar', fpo:'Patna Kisan FPO', aadhaar_masked:'XXXX-XXXX-4521', completeness:92, lat: 25.56, lng: 84.86 },
      { name:'Sita Kumari', phone:'9112345002', village:'Danapur', district:'Patna', state:'Bihar', address:'Near Market, Danapur, Patna', fpo:'Patna Kisan FPO', aadhaar_masked:null, completeness:68, lat: 25.63, lng: 85.04 },
      { name:'Mukesh Singh', phone:'9112345003', village:'Rajgir', district:'Nalanda', state:'Bihar', address:'Rajgir, Nalanda', fpo:'Nalanda Agri Producer Co.', aadhaar_masked:'XXXX-XXXX-7832', completeness:85, lat: 25.02, lng: 85.42 },
      { name:'Priya Devi', phone:'9112345004', village:'Hilsa', district:'Nalanda', state:'Bihar', address:'Hilsa, Nalanda', fpo:'Nalanda Agri Producer Co.', aadhaar_masked:null, completeness:55, lat: 25.31, lng: 85.28 },
      { name:'Amit Kumar', phone:'9112345005', village:'Bihar Sharif', district:'Nalanda', state:'Bihar', address:'Bihar Sharif, Nalanda', fpo:'Nalanda Agri Producer Co.', aadhaar_masked:'XXXX-XXXX-1290', completeness:78, lat: 25.19, lng: 85.51 },
      { name:'Suresh Manjhi', phone:'9112345006', village:'Bihta', district:'Patna', state:'Bihar', address:'Bihta, Patna', fpo:'Patna Kisan FPO', aadhaar_masked:null, completeness:38, lat: 25.55, lng: 84.85 },
      { name:'Kavita Devi', phone:'9112345007', village:'Danapur', district:'Patna', state:'Bihar', address:'Danapur, Patna', fpo:'Patna Kisan FPO', aadhaar_masked:'XXXX-XXXX-5566', completeness:82, lat: 25.64, lng: 85.05 },
      { name:'Mahendra Thakur', phone:'9112345008', village:'Muzaffarpur', district:'Muzaffarpur', state:'Bihar', address:'Muzaffarpur, Bihar', fpo:'Muzaffarpur Fruit Growers', aadhaar_masked:null, completeness:50, lat: 26.12, lng: 85.38 },
      { name:'Anita Kumari', phone:'9112345009', village:'Hajipur', district:'Vaishali', state:'Bihar', address:'Hajipur, Vaishali, Bihar', fpo:null, aadhaar_masked:null, completeness:32, lat: 25.68, lng: 85.20 },
      { name:'Deepak Mahato', phone:'9112345010', village:'Buxar', district:'Buxar', state:'Bihar', address:'Buxar, Bihar', fpo:null, aadhaar_masked:'XXXX-XXXX-7788', completeness:70, lat: 25.56, lng: 83.97 },
      { name:'Manoj Yadav', phone:'9112345011', village:'Bihta', district:'Patna', state:'Bihar', address:'Bihta, Patna', fpo:'Patna Kisan FPO', aadhaar_masked:null, completeness:58, lat: 25.57, lng: 84.87 },
      { name:'Rekha Devi', phone:'9112345012', village:'Rajgir', district:'Nalanda', state:'Bihar', address:'Rajgir, Nalanda', fpo:'Nalanda Agri Producer Co.', aadhaar_masked:'XXXX-XXXX-1122', completeness:75, lat: 25.01, lng: 85.43 },
      { name:'Shanti Devi', phone:'9112345013', village:'Muzaffarpur', district:'Muzaffarpur', state:'Bihar', address:'Muzaffarpur, Bihar', fpo:'Muzaffarpur Fruit Growers', aadhaar_masked:null, completeness:28, lat: 26.13, lng: 85.39 },
    ];

    const farmerMap = {}; // name -> id
    for (const f of farmersData) {
      const res = await client.query(`
        INSERT INTO farmers (name, phone_number, village, district, state, address, profile_completeness, latitude, longitude)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        ON CONFLICT (phone_number) DO UPDATE SET name=EXCLUDED.name, latitude=EXCLUDED.latitude, longitude=EXCLUDED.longitude
        RETURNING id
      `, [f.name, f.phone, f.village, f.district, f.state, f.address, f.completeness, f.lat, f.lng]);
      farmerMap[f.name] = res.rows[0].id;

      // Aadhaar record
      if (f.aadhaar_masked) {
        await client.query(`
          INSERT INTO farmer_aadhaar (farmer_id, aadhaar_masked, consent_given, consent_at)
          VALUES ($1,$2,true,now())
          ON CONFLICT DO NOTHING
        `, [farmerMap[f.name], f.aadhaar_masked]);
      }

      // FPO link
      if (f.fpo && fpoMap[f.fpo]) {
        await client.query(`
          INSERT INTO farmer_fpo_links (farmer_id, fpo_id, status)
          VALUES ($1,$2,'active')
          ON CONFLICT (farmer_id, fpo_id) DO NOTHING
        `, [farmerMap[f.name], fpoMap[f.fpo]]);
      }
    }
    console.log(`     ${Object.keys(farmerMap).length} farmers ready`);

    // ── USERS ───────────────────────────────────────────────────────────────
    console.log('  → Seeding Users...');
    const usersData = [
      { username:'admin', role:'system_admin', name:'System Admin', email:'admin@agriconnect.in', initials:'SA', color:'#1565C0', fpo:null, farmer:null },
      { username:'fpo_admin', role:'fpo_admin', name:'Rajesh Kumar', email:'rajesh@patnakisanfpo.in', initials:'RK', color:'#2E7D32', fpo:'Patna Kisan FPO', farmer:null },
      { username:'agent', role:'field_agent', name:'Sundar Lal', email:'sundar@agriconnect.in', initials:'SL', color:'#6A1B9A', fpo:null, farmer:null },
      { username:'dalal', role:'aadhatiya', name:'Mohan Das', email:'mohan@market.in', initials:'MD', color:'#E65100', fpo:null, farmer:null },
      { username:'rnd', role:'agronomist', name:'Dr. Priya Iyer', email:'priya.iyer@agriconnect.in', initials:'PI', color:'#00695C', fpo:null, farmer:null },
      { username:'farmer', role:'farmer', name:'Ram Prasad Yadav', email:null, initials:'RP', color:'#558B2F', fpo:'Patna Kisan FPO', farmer:'Ram Prasad Yadav' },
    ];
    const userMap = {};
    for (const u of usersData) {
      const res = await client.query(`
        INSERT INTO users (username, password_hash, role, name, email, initials, color, fpo_id, farmer_id)
        VALUES ($1, 'hashed_placeholder', $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (username) DO UPDATE SET name=EXCLUDED.name
        RETURNING id
      `, [u.username, u.role, u.name, u.email, u.initials, u.color,
          u.fpo ? fpoMap[u.fpo] : null,
          u.farmer ? farmerMap[u.farmer] : null]);
      userMap[u.username] = res.rows[0].id;
    }
    console.log(`     ${Object.keys(userMap).length} users ready`);

    // ── CROPS ───────────────────────────────────────────────────────────────
    console.log('  → Seeding Crops...');
    const cropsData = [
      { name:'Paddy (Rice)', scientific_name:'Oryza sativa', variety:'IR64', crop_family:'Poaceae' },
      { name:'Wheat', scientific_name:'Triticum', variety:'HD2967', crop_family:'Poaceae' },
      { name:'Maize', scientific_name:'Zea mays', variety:'Shaktiman', crop_family:'Poaceae' },
      { name:'Sugarcane', scientific_name:'Saccharum officinarum', variety:'Co 0238', crop_family:'Poaceae' },
      { name:'Mustard', scientific_name:'Brassica juncea', variety:'Pusa Bold', crop_family:'Brassicaceae' },
      { name:'Lentil (Masoor)', scientific_name:'Lens culinaris', variety:'HUL 57', crop_family:'Fabaceae' },
      { name:'Potato', scientific_name:'Solanum tuberosum', variety:'Kufri Jyoti', crop_family:'Solanaceae' },
      { name:'Ragi (Finger Millet)', scientific_name:'Eleusine coracana', variety:'MR 1', crop_family:'Poaceae' },
    ];
    const cropMap = {};
    for (const c of cropsData) {
      const res = await client.query(`
        INSERT INTO crops (name, scientific_name, variety, crop_family)
        VALUES ($1,$2,$3,$4)
        ON CONFLICT (name) DO UPDATE SET 
          scientific_name=EXCLUDED.scientific_name,
          variety=EXCLUDED.variety,
          crop_family=EXCLUDED.crop_family
        RETURNING id
      `, [c.name, c.scientific_name, c.variety, c.crop_family]);
      cropMap[c.name] = res.rows[0].id;
    }
    console.log(`     ${Object.keys(cropMap).length} crops ready`);

    // ── SEASONS ─────────────────────────────────────────────────────────────
    console.log('  → Seeding Seasons...');
    const seasonsData = [
      { name:'Kharif', year:2026, start:'2026-06-15', end:'2026-11-30' },
      { name:'Rabi', year:2025, start:'2025-11-01', end:'2026-03-31' },
      { name:'Kharif', year:2025, start:'2025-06-15', end:'2025-11-30' },
      { name:'Rabi', year:2024, start:'2024-11-01', end:'2025-03-31' },
      { name:'Kharif', year:2024, start:'2024-06-15', end:'2024-11-30' },
      { name:'Zaid', year:2025, start:'2025-03-01', end:'2025-06-14' },
    ];
    const seasonMap = {};
    for (const s of seasonsData) {
      const key = `${s.name}_${s.year}`;
      const res = await client.query(`
        INSERT INTO seasons (name, year, start_date, end_date)
        VALUES ($1,$2,$3,$4)
        ON CONFLICT DO NOTHING
        RETURNING id
      `, [s.name, s.year, s.start, s.end]);
      if (res.rows.length) {
        seasonMap[key] = res.rows[0].id;
      } else {
        const ex = await client.query('SELECT id FROM seasons WHERE name=$1 AND year=$2', [s.name, s.year]);
        seasonMap[key] = ex.rows[0]?.id;
      }
    }
    console.log(`     ${Object.keys(seasonMap).length} seasons ready`);

    // ── FARMER CROP SEASONS ─────────────────────────────────────────────────
    console.log('  → Seeding Farmer Crop Seasons...');
    const fcsData = [
      { farmer:'Ram Prasad Yadav', crop:'Paddy (Rice)', season:'Kharif_2026', area:3.5, sowing:'2026-06-20', status:'sown' },
      { farmer:'Sita Kumari', crop:'Maize', season:'Kharif_2026', area:2.0, sowing:'2026-06-22', status:'sown' },
      { farmer:'Mukesh Singh', crop:'Paddy (Rice)', season:'Kharif_2026', area:4.0, sowing:'2026-06-18', status:'sown' },
      { farmer:'Sita Kumari', crop:'Ragi (Finger Millet)', season:'Kharif_2026', area:2.5, sowing:'2026-06-25', status:'sown' },
      { farmer:'Priya Devi', crop:'Sugarcane', season:'Kharif_2026', area:5.0, sowing:'2026-06-15', status:'sown' },
      { farmer:'Amit Kumar', crop:'Paddy (Rice)', season:'Kharif_2026', area:3.0, sowing:'2026-06-28', status:'planned' },
      { farmer:'Suresh Manjhi', crop:'Maize', season:'Kharif_2026', area:1.5, sowing:'2026-06-30', status:'planned' },
      { farmer:'Ram Prasad Yadav', crop:'Wheat', season:'Rabi_2025', area:3.5, sowing:'2025-11-10', status:'harvested' },
      { farmer:'Mukesh Singh', crop:'Mustard', season:'Rabi_2025', area:2.0, sowing:'2025-11-15', status:'harvested' },
      { farmer:'Amit Kumar', crop:'Lentil (Masoor)', season:'Rabi_2025', area:1.5, sowing:'2025-11-20', status:'harvested' },
      { farmer:'Sita Kumari', crop:'Wheat', season:'Rabi_2025', area:2.5, sowing:'2025-11-05', status:'harvested' },
      { farmer:'Ram Prasad Yadav', crop:'Paddy (Rice)', season:'Kharif_2025', area:3.0, sowing:'2025-06-20', status:'harvested' },
      { farmer:'Sita Kumari', crop:'Paddy (Rice)', season:'Kharif_2025', area:2.0, sowing:'2025-06-22', status:'harvested' },
      { farmer:'Sita Kumari', crop:'Ragi (Finger Millet)', season:'Kharif_2025', area:2.5, sowing:'2025-06-25', status:'harvested' },
      { farmer:'Mukesh Singh', crop:'Paddy (Rice)', season:'Kharif_2025', area:3.0, sowing:'2025-06-18', status:'harvested' },
      { farmer:'Ram Prasad Yadav', crop:'Wheat', season:'Rabi_2024', area:3.0, sowing:'2024-11-12', status:'harvested' },
      { farmer:'Mukesh Singh', crop:'Potato', season:'Rabi_2024', area:1.0, sowing:'2024-11-18', status:'harvested' },
    ];
    for (const f of fcsData) {
      if (!farmerMap[f.farmer] || !cropMap[f.crop] || !seasonMap[f.season]) continue;
      await client.query(`
        INSERT INTO farmer_crop_seasons (farmer_id, crop_id, season_id, area_acres, sowing_date, status)
        VALUES ($1,$2,$3,$4,$5,$6)
        ON CONFLICT DO NOTHING
      `, [farmerMap[f.farmer], cropMap[f.crop], seasonMap[f.season], f.area, f.sowing, f.status]);
    }
    console.log(`     ${fcsData.length} farmer-crop-season links done`);

    // ── PRODUCE RECORDS ─────────────────────────────────────────────────────
    console.log('  → Seeding Produce Records...');
    const produceData = [
      { farmer:'Ram Prasad Yadav', fpo:'Patna Kisan FPO', crop:'Wheat', season:'Rabi_2025', qty:42, grade:'A', harvested:'2026-03-15', available:'2026-03-20', source:'farmer', village:'Bihta' },
      { farmer:'Mukesh Singh', fpo:'Nalanda Agri Producer Co.', crop:'Mustard', season:'Rabi_2025', qty:18, grade:'B', harvested:'2026-03-10', available:'2026-03-15', source:'fpo_bulk', village:'Rajgir' },
      { farmer:'Amit Kumar', fpo:'Nalanda Agri Producer Co.', crop:'Lentil (Masoor)', season:'Rabi_2025', qty:8, grade:'A', harvested:'2026-03-20', available:'2026-03-25', source:'fpo_bulk', village:'Bihar Sharif' },
      { farmer:'Sita Kumari', fpo:'Mandya Raitha Sangha', crop:'Wheat', season:'Rabi_2025', qty:35, grade:'A', harvested:'2026-03-12', available:'2026-03-18', source:'farmer', village:'Maddur' },
      { farmer:'Ram Prasad Yadav', fpo:'Patna Kisan FPO', crop:'Paddy (Rice)', season:'Kharif_2025', qty:55, grade:'A', harvested:'2025-11-10', available:'2025-11-15', source:'farmer', village:'Bihta' },
      { farmer:'Sita Kumari', fpo:'Patna Kisan FPO', crop:'Paddy (Rice)', season:'Kharif_2025', qty:30, grade:'B', harvested:'2025-11-12', available:'2025-11-18', source:'fpo_bulk', village:'Danapur' },
      { farmer:'Sita Kumari', fpo:'Mandya Raitha Sangha', crop:'Ragi (Finger Millet)', season:'Kharif_2025', qty:22, grade:'A', harvested:'2025-11-08', available:'2025-11-14', source:'farmer', village:'Maddur' },
      { farmer:'Mukesh Singh', fpo:'Mandya Raitha Sangha', crop:'Paddy (Rice)', season:'Kharif_2025', qty:40, grade:'A', harvested:'2025-11-15', available:'2025-11-20', source:'farmer', village:'KR Pet' },
      { farmer:'Kavita Devi', fpo:'Patna Kisan FPO', crop:'Wheat', season:'Rabi_2025', qty:28, grade:'B', harvested:'2026-03-22', available:'2026-03-28', source:'farmer', village:'Danapur' },
      { farmer:'Deepak Mahato', fpo:null, crop:'Wheat', season:'Rabi_2025', qty:15, grade:'C', harvested:'2026-03-25', available:'2026-04-01', source:'farmer', village:'Buxar' },
    ];
    for (const p of produceData) {
      await client.query(`
        INSERT INTO produce_records (farmer_id, fpo_id, crop_id, season_id, quantity, quality_grade, harvested_on, available_from, source, village)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        ON CONFLICT DO NOTHING
      `, [
        farmerMap[p.farmer], p.fpo ? fpoMap[p.fpo] : null,
        cropMap[p.crop], seasonMap[p.season],
        p.qty, p.grade, p.harvested, p.available, p.source, p.village
      ]);
    }
    console.log(`     ${produceData.length} produce records done`);

    // ── AGRO WASTE ──────────────────────────────────────────────────────────
    console.log('  → Seeding Agro Waste Records...');
    await client.query(`
      INSERT INTO agro_waste_records (farmer_id, waste_type, quantity, unit, available_from, available_to, village)
      VALUES
        ($1,'Paddy Straw',20,'quintal','2025-11-20','2025-12-31','Bihta'),
        ($2,'Mustard Stalk',10,'quintal','2026-03-25','2026-04-30','Rajgir'),
        ($3,'Sugarcane Trash',45,'ton','2025-12-15','2026-02-28','Maddur')
      ON CONFLICT DO NOTHING
    `, [farmerMap['Ram Prasad Yadav'], farmerMap['Mukesh Singh'], farmerMap['Sita Kumari']]);
    console.log('     3 agro waste records done');

    // ── PEST DISEASE ADVISORIES ─────────────────────────────────────────────
    console.log('  → Seeding Advisories...');
    await client.query(`
      INSERT INTO pest_disease_advisories (crop_id, title, symptoms, remedy, severity, region_tags, active_window_start, active_window_end)
      VALUES
        ($1,'Stem Borer Outbreak Warning','Dead hearts in young plants, whiteheads at reproductive stage.','Apply Cartap Hydrochloride 4G @ 10 kg/acre. Maintain proper water level.','High','["Bihar","Patna"]','2026-06-01','2026-08-15'),
        ($2,'Blast Disease Alert','Spindle-shaped spots with grey centers on leaves.','Spray Tricyclazole 75 WP @ 120g/acre mixed in 200L water.','Medium','["Karnataka","Mandya"]','2026-06-15','2026-07-30'),
        ($3,'Fall Armyworm Infestation','Large irregular holes on leaves, presence of sawdust-like frass.','Whorl application of Emamectin benzoate 5 SG @ 80g/acre.','High','["Bihar","Nalanda","Karnataka","Dharwad"]','2026-05-15','2026-08-01')
      ON CONFLICT DO NOTHING
    `, [cropMap['Paddy (Rice)'], cropMap['Ragi (Finger Millet)'], cropMap['Maize']]);
    console.log('     3 advisories done');

    // ── EDUCATION CONTENT ───────────────────────────────────────────────────
    console.log('  → Seeding Education Content...');
    await client.query(`
      INSERT INTO education_content (crop_id, title, content_type, author, duration, description, views)
      VALUES
        ($1,'System of Rice Intensification (SRI)','video','ICAR Extension','5:30','Learn how to maximize paddy yields using less water and fewer seeds.',1250),
        ($2,'Integrated Pest Management for Ragi','article','UAS Dharwad',null,'Comprehensive guide to identifying and treating common pests in Ragi without excessive chemical use.',890),
        ($3,'Optimal Sowing Depth for Maize','video','AgriConnect AI','3:15','AI-generated tutorial on maximizing germination rates for Kharif maize.',420)
      ON CONFLICT DO NOTHING
    `, [cropMap['Paddy (Rice)'], cropMap['Ragi (Finger Millet)'], cropMap['Maize']]);
    console.log('     3 education items done');

    // ── GOVT SCHEMES ────────────────────────────────────────────────────────
    console.log('  → Seeding Govt Schemes...');
    await client.query(`
      INSERT INTO govt_schemes (name, provider, amount, description, region_tags)
      VALUES
        ('PM-KISAN Samman Nidhi','Central Govt','₹6,000/year','Direct income support for farmer families with cultivable land.','["All"]'),
        ('Bihar Krishi Yantra Subsidy','State Govt (Bihar)','Up to 50% subsidy','Financial assistance for purchasing agricultural equipment.','["Bihar"]'),
        ('Raitha Siri Scheme','State Govt (Karnataka)','₹10,000/hectare','Encouraging farmers to grow minor millets to promote dryland farming.','["Karnataka"]'),
        ('Pradhan Mantri Fasal Bima Yojana (PMFBY)','Central Govt','Crop Insurance','Comprehensive crop insurance coverage against non-preventable natural risks.','["All"]')
      ON CONFLICT DO NOTHING
    `);
    console.log('     4 govt schemes done');

    // ── STORAGE LOCATIONS ───────────────────────────────────────────────────
    console.log('  → Seeding Storage Locations...');
    await client.query(`
      INSERT INTO storage_locations (name, type, capacity_tons, current_utilization, location_desc, distance_km, contact_person, contact_phone, commodities_supported)
      VALUES
        ('Patna Central Cold Storage','cold_storage',5000,3200,'Danapur, Patna',12,'Amit Verma','9988776655','["Potato","Vegetables","Fruits"]'),
        ('Nalanda Krishi Warehouse','warehouse',10000,8500,'Bihar Sharif, Nalanda',25,'Rajiv Singh','9988776656','["Paddy","Wheat","Maize"]'),
        ('Mandya Agro Silos','silo',15000,6000,'Mandya Town',8,'Srinivas Gowda','9988776657','["Ragi","Paddy"]')
      ON CONFLICT DO NOTHING
    `);
    console.log('     3 storage locations done');

    // ── SOIL TEST LABS ──────────────────────────────────────────────────────
    console.log('  → Seeding Soil Test Labs...');
    await client.query(`
      INSERT INTO soil_test_labs (name, location_desc, distance_km, services_offered, contact_person, contact_phone, govt_or_private)
      VALUES
        ('Govt. Soil Testing Center, Patna','Patna City',15,'["Macronutrients","Micronutrients","pH","EC"]','Dr. Sharma','1800123456','Govt'),
        ('AgriCare Labs','Hubli, Dharwad',22,'["Complete Soil Health","Water Testing"]','Ramesh Patil','9876123450','Private'),
        ('KVK Mandya Soil Lab','VC Farm, Mandya',5,'["Basic Soil Testing","Fertilizer Recommendation"]','Extension Officer','9876123451','Govt')
      ON CONFLICT DO NOTHING
    `);
    console.log('     3 soil labs done');

    // ── EQUIPMENT PROVIDERS ─────────────────────────────────────────────────
    console.log('  → Seeding Equipment Providers...');
    await client.query(`
      INSERT INTO equipment_providers (name, equipment_types, location_desc, distance_km, pricing_notes, contact_person, contact_phone)
      VALUES
        ('Kisan Tractors & Implements','["Tractor","Rotavator","Seed Drill"]','Bihta, Patna',4,'Hourly rental available','Suresh Kumar','9123456780'),
        ('GreenFarm Drone Services','["Spraying Drone"]','Bihar Sharif, Nalanda',18,'₹500 per acre','Vikash','9123456781'),
        ('Mandya Harvesters Coop','["Combine Harvester","Thresher"]','Maddur, Mandya',10,'Booking 1 week in advance required','Manjappa','9123456782')
      ON CONFLICT DO NOTHING
    `);
    console.log('     3 equipment providers done');

    // ── BROADCAST MESSAGES ──────────────────────────────────────────────────
    console.log('  → Seeding Broadcasts...');
    await client.query(`
      INSERT INTO broadcast_messages (body, channel, filter_criteria, sent_by, sent_at, recipient_count, status)
      VALUES
        ('Kharif 2026 sowing advisory: Ensure seed treatment before sowing paddy.','sms','{"state":"Bihar","crop_id":1}',$1,'2026-06-18 09:00:00',245,'delivered'),
        ('Heavy rainfall expected in Patna district over the next 3 days.','sms','{"district":"Patna"}',$1,'2026-07-01 14:30:00',89,'delivered'),
        ('Ragi growers in Mandya: Pest alert — stem borer activity reported.','in_app','{"district":"Mandya"}',$1,'2026-06-28 11:00:00',34,'delivered'),
        ('FPO bulk produce upload for Rabi 2025 is complete.','in_app','{"fpo":"Nalanda"}',$1,'2026-04-05 10:00:00',18,'delivered'),
        ('New government scheme: PM-KISAN installment due.','sms','{"state":"Bihar"}',$1,'2026-05-15 08:00:00',312,'delivered')
      ON CONFLICT DO NOTHING
    `, [userMap['admin']]);
    console.log('     5 broadcast messages done');

    // ── SUPPORT TICKETS ─────────────────────────────────────────────────────
    console.log('  → Seeding Support Tickets...');
    const t1 = await client.query(`
      INSERT INTO support_tickets (asked_by_user_id, question, category, status, created_at)
      VALUES ($1,'today is it raining?','weather','Open','2026-04-29 10:07:00')
      ON CONFLICT DO NOTHING RETURNING id
    `, [userMap['farmer']]);
    const t2 = await client.query(`
      INSERT INTO support_tickets (asked_by_user_id, question, category, status, created_at)
      VALUES ($1,'when to irrigate','irrigation','Open','2026-04-28 04:45:00')
      ON CONFLICT DO NOTHING RETURNING id
    `, [userMap['farmer']]);
    const t3 = await client.query(`
      INSERT INTO support_tickets (asked_by_user_id, question, category, status, created_at)
      VALUES ($1,'suggest ideal time to spray','Pest Spray','Open','2026-04-28 09:15:00')
      ON CONFLICT DO NOTHING RETURNING id
    `, [userMap['farmer']]);
    console.log('     3 support tickets done');

    // ── POP LIBRARY ─────────────────────────────────────────────────────────
    console.log('  → Seeding POP Library...');
    await client.query(`
      INSERT INTO crop_pop_content (crop_id, pop_name, headers, rows, uploaded_by, file_name, language)
      VALUES
        ($1, 'Kharif Paddy Standard Package of Practices',
         '["Stage","Duration","Recommendation"]',
         '[{"Stage":"Sowing","Duration":"0-5 Days","Recommendation":"Prepare soil with organic manure. Apply seed treatment of Carbendazim."},{"Stage":"Tillering","Duration":"25-30 Days","Recommendation":"Apply 30kg Nitrogen fertilizer per acre. Maintain shallow water level (2-3 cm)."},{"Stage":"Panicle Initiation","Duration":"60-65 Days","Recommendation":"Apply second dose of Nitrogen and Potassium. Check for leaf folder pest."},{"Stage":"Flowering","Duration":"85-90 Days","Recommendation":"Keep fields flooded. Avoid any chemical sprays during active flowering."},{"Stage":"Harvesting","Duration":"110-120 Days","Recommendation":"Drain fields 10 days before harvest. Harvest when 80-85% grains turn golden."}]',
         $2, 'paddy_kharif_pop.csv', 'en'),
        ($3, 'Rabi Wheat High Yielding SOP',
         '["Stage","Duration","Recommendation"]',
         '[{"Stage":"Field Preparation","Duration":"Before Sowing","Recommendation":"Plough 2-3 times. Apply 4 tons of Farm Yard Manure (FYM) per acre."},{"Stage":"Sowing","Duration":"Day 0","Recommendation":"Use seed rate of 40kg/acre. Maintain row-to-row spacing of 22.5 cm."},{"Stage":"Crown Root Initiation","Duration":"20-25 Days","Recommendation":"First irrigation is critical. Apply first dose of Nitrogen (Urea)."},{"Stage":"Tillering to Jointing","Duration":"40-45 Days","Recommendation":"Second irrigation. Spray weedicide if broadleaf weeds appear."},{"Stage":"Milking Stage","Duration":"80-85 Days","Recommendation":"Fourth irrigation. Protect crop from hot westerly winds."}]',
         $2, 'wheat_rabi_pop.csv', 'en')
      ON CONFLICT DO NOTHING
    `, [cropMap['Paddy (Rice)'], userMap['rnd'], cropMap['Wheat']]);
    console.log('     2 POP entries done');

    // ── LAND RECORDS ────────────────────────────────────────────────────────
    console.log('  → Seeding Land Records...');
    await client.query(`
      INSERT INTO land_records (farmer_id, survey_number, hissa_number, village, hobli, taluk, district, owner_name, father_name, total_extent, kharab_land, net_extent, soil_type, water_source, joint_owners, source_system, last_updated)
      VALUES
        ($1,'42/1','A','Koppa','Koppa','Maddur','Mandya','Ramesh Kumar','Govinda','2 Acres 10 Guntas','0 Acres 2 Guntas','2 Acres 8 Guntas','Red Soil','Borewell','None','Bhoomi','2026-05-12'),
        ($1,'45/3','*','Koppa','Koppa','Maddur','Mandya','Ramesh Kumar','Govinda','1 Acre 5 Guntas','0 Acres 0 Guntas','1 Acre 5 Guntas','Red Soil','Canal','Suresh Kumar','Bhoomi','2026-05-12'),
        ($2,'112/A','2','Alal','Alal','Patna','Patna','Sita Devi','Ram Singh','3 Acres 0 Guntas','0 Acres 5 Guntas','2 Acres 35 Guntas','Alluvial','Tube Well','None','Bhulekh','2026-01-20')
      ON CONFLICT DO NOTHING
    `, [farmerMap['Ram Prasad Yadav'], farmerMap['Sita Kumari']]);
    console.log('     3 land records done');

    // ── AI RECOMMENDATIONS ──────────────────────────────────────────────────
    console.log('  → Seeding AI Recommendations...');
    await client.query(`
      INSERT INTO ai_recommendations (farmer_id, crop_id, recommendation_type, fertilizer_recommendation, climate_risk_assessment, growth_stage)
      VALUES
        ($1,$2,'fertilizer','{"crop":"Paddy","recommended":"Urea: 35kg/acre, DAP: 20kg/acre, MOP: 15kg/acre","stage":"Tillering","logic":"Based on last soil test and current growth stage (30 DAS)."}','{"heat_stress_risk":"Low","drought_risk":"Medium","prediction":"Normal rainfall expected over the next 14 days. No immediate irrigation stress."}','Tillering'),
        ($3,$4,'fertilizer','{"crop":"Ragi","recommended":"Urea: 20kg/acre, SSP: 40kg/acre","stage":"Vegetative","logic":"Standard recommendation for rainfed Ragi."}','{"heat_stress_risk":"High","drought_risk":"High","prediction":"Extended dry spell predicted. Consider life-saving irrigation if available."}','Vegetative')
      ON CONFLICT DO NOTHING
    `, [farmerMap['Ram Prasad Yadav'], cropMap['Paddy (Rice)'], farmerMap['Sita Kumari'], cropMap['Ragi (Finger Millet)']]);
    console.log('     2 AI recommendations done');

    await client.query('COMMIT');
    console.log('\n✅ Seed complete!');
    console.log('   Run `npm run dev` and open http://localhost:3000');

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err.message, err.detail);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
