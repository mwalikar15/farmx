// ============================================================
// AgriConnect MVP — Mock Data Layer
// All data shapes follow the PRD Section 6.2 table reference
// ============================================================

// ----- Crop Master -----
export const crops = [
  { id: 1, name: 'Paddy (Rice)', category: 'Cereal', local_names: { hi: 'धान', kn: 'ಭತ್ತ' } },
  { id: 2, name: 'Wheat', category: 'Cereal', local_names: { hi: 'गेहूं', kn: 'ಗೋಧಿ' } },
  { id: 3, name: 'Maize', category: 'Cereal', local_names: { hi: 'मक्का', kn: 'ಮೆಕ್ಕೆ ಜೋಳ' } },
  { id: 4, name: 'Sugarcane', category: 'Cash Crop', local_names: { hi: 'गन्ना', kn: 'ಕಬ್ಬು' } },
  { id: 5, name: 'Mustard', category: 'Oilseed', local_names: { hi: 'सरसों', kn: 'ಸಾಸಿವೆ' } },
  { id: 6, name: 'Lentil (Masoor)', category: 'Pulse', local_names: { hi: 'मसूर', kn: 'ಮಸೂರ' } },
  { id: 7, name: 'Potato', category: 'Vegetable', local_names: { hi: 'आलू', kn: 'ಆಲೂಗಡ್ಡೆ' } },
  { id: 8, name: 'Ragi (Finger Millet)', category: 'Millet', local_names: { hi: 'रागी', kn: 'ರಾಗಿ' } },
];

// ----- Season Master -----
export const seasons = [
  { id: 1, name: 'Kharif', year: 2026, start_date: '2026-06-15', end_date: '2026-11-30' },
  { id: 2, name: 'Rabi', year: 2025, start_date: '2025-11-01', end_date: '2026-03-31' },
  { id: 3, name: 'Kharif', year: 2025, start_date: '2025-06-15', end_date: '2025-11-30' },
  { id: 4, name: 'Rabi', year: 2024, start_date: '2024-11-01', end_date: '2025-03-31' },
  { id: 5, name: 'Kharif', year: 2024, start_date: '2024-06-15', end_date: '2024-11-30' },
  { id: 6, name: 'Zaid', year: 2025, start_date: '2025-03-01', end_date: '2025-06-14' },
];

// ----- FPOs -----
export const fpos = [
  { id: 1, name: 'Patna Kisan FPO', registration_no: 'BR-FPO-2021-0042', address: 'Danapur, Patna, Bihar', contact_person: 'Rajesh Kumar', contact_phone: '9876543210', state: 'Bihar', district: 'Patna', farmer_count: 8 },
  { id: 2, name: 'Nalanda Agri Producer Co.', registration_no: 'BR-FPO-2022-0118', address: 'Bihar Sharif, Nalanda, Bihar', contact_person: 'Sunita Devi', contact_phone: '9876543211', state: 'Bihar', district: 'Nalanda', farmer_count: 5 },
  { id: 3, name: 'Mandya Raitha Sangha', registration_no: 'KA-FPO-2020-0067', address: 'Mandya Town, Mandya, Karnataka', contact_person: 'Venkatesh Gowda', contact_phone: '9876543212', state: 'Karnataka', district: 'Mandya', farmer_count: 4 },
  { id: 4, name: 'Dharwad Krishi Cooperative', registration_no: 'KA-FPO-2023-0201', address: 'Hubli, Dharwad, Karnataka', contact_person: 'Basavaraj Patil', contact_phone: '9876543213', state: 'Karnataka', district: 'Dharwad', farmer_count: 3 },
  { id: 5, name: 'Muzaffarpur Fruit Growers', registration_no: 'BR-FPO-2024-0305', address: 'Muzaffarpur, Bihar', contact_person: 'Anand Sharma', contact_phone: '9876543214', state: 'Bihar', district: 'Muzaffarpur', farmer_count: 2 },
];

// ----- Farmers -----
export const farmers = [
  { id: 1, name: 'Ram Prasad Yadav', phone: '9112345001', village: 'Bihta', district: 'Patna', state: 'Bihar', address: 'Ward 5, Bihta, Patna, Bihar', fpo_id: 1, created_at: '2025-08-12', aadhaar_masked: 'XXXX-XXXX-4521', completeness: 92 },
  { id: 2, name: 'Sita Kumari', phone: '9112345002', village: 'Danapur', district: 'Patna', state: 'Bihar', address: 'Near Market, Danapur, Patna', fpo_id: 1, created_at: '2025-09-03', aadhaar_masked: null, completeness: 68 },
  { id: 3, name: 'Mukesh Singh', phone: '9112345003', village: 'Rajgir', district: 'Nalanda', state: 'Bihar', address: 'Rajgir, Nalanda', fpo_id: 2, created_at: '2025-07-20', aadhaar_masked: 'XXXX-XXXX-7832', completeness: 85 },
  { id: 4, name: 'Priya Devi', phone: '9112345004', village: 'Hilsa', district: 'Nalanda', state: 'Bihar', address: 'Hilsa, Nalanda', fpo_id: 2, created_at: '2025-10-15', aadhaar_masked: null, completeness: 55 },
  { id: 5, name: 'Amit Kumar', phone: '9112345005', village: 'Bihar Sharif', district: 'Nalanda', state: 'Bihar', address: 'Bihar Sharif, Nalanda', fpo_id: 2, created_at: '2025-11-01', aadhaar_masked: 'XXXX-XXXX-1290', completeness: 78 },
  { id: 6, name: 'Venkatesh N.', phone: '9887654001', village: 'Maddur', district: 'Mandya', state: 'Karnataka', address: 'Maddur, Mandya, Karnataka', fpo_id: 3, created_at: '2025-06-10', aadhaar_masked: 'XXXX-XXXX-6643', completeness: 95 },
  { id: 7, name: 'Lakshmi Devi G.', phone: '9887654002', village: 'Nagamangala', district: 'Mandya', state: 'Karnataka', address: 'Nagamangala, Mandya', fpo_id: 3, created_at: '2025-07-22', aadhaar_masked: null, completeness: 60 },
  { id: 8, name: 'Basavaraj H.', phone: '9887654003', village: 'KR Pet', district: 'Mandya', state: 'Karnataka', address: 'KR Pet, Mandya', fpo_id: 3, created_at: '2025-08-30', aadhaar_masked: 'XXXX-XXXX-9981', completeness: 88 },
  { id: 9, name: 'Ravi Kumar P.', phone: '9887654004', village: 'Hubli', district: 'Dharwad', state: 'Karnataka', address: 'Hubli, Dharwad', fpo_id: 4, created_at: '2025-09-18', aadhaar_masked: null, completeness: 45 },
  { id: 10, name: 'Geeta Patil', phone: '9887654005', village: 'Dharwad', district: 'Dharwad', state: 'Karnataka', address: 'Dharwad, Karnataka', fpo_id: 4, created_at: '2025-10-05', aadhaar_masked: 'XXXX-XXXX-3347', completeness: 72 },
  { id: 11, name: 'Suresh Manjhi', phone: '9112345006', village: 'Bihta', district: 'Patna', state: 'Bihar', address: 'Bihta, Patna', fpo_id: 1, created_at: '2025-12-01', aadhaar_masked: null, completeness: 38 },
  { id: 12, name: 'Kavita Devi', phone: '9112345007', village: 'Danapur', district: 'Patna', state: 'Bihar', address: 'Danapur, Patna', fpo_id: 1, created_at: '2026-01-10', aadhaar_masked: 'XXXX-XXXX-5566', completeness: 82 },
  { id: 13, name: 'Mahendra Thakur', phone: '9112345008', village: 'Muzaffarpur', district: 'Muzaffarpur', state: 'Bihar', address: 'Muzaffarpur, Bihar', fpo_id: 5, created_at: '2026-02-14', aadhaar_masked: null, completeness: 50 },
  { id: 14, name: 'Anita Kumari', phone: '9112345009', village: 'Hajipur', district: 'Vaishali', state: 'Bihar', address: 'Hajipur, Vaishali, Bihar', fpo_id: null, created_at: '2026-03-01', aadhaar_masked: null, completeness: 32 },
  { id: 15, name: 'Deepak Mahato', phone: '9112345010', village: 'Buxar', district: 'Buxar', state: 'Bihar', address: 'Buxar, Bihar', fpo_id: null, created_at: '2026-03-20', aadhaar_masked: 'XXXX-XXXX-7788', completeness: 70 },
  { id: 16, name: 'Sangamma K.', phone: '9887654006', village: 'Navalgund', district: 'Dharwad', state: 'Karnataka', address: 'Navalgund, Dharwad', fpo_id: 4, created_at: '2026-04-02', aadhaar_masked: null, completeness: 42 },
  { id: 17, name: 'Manoj Yadav', phone: '9112345011', village: 'Bihta', district: 'Patna', state: 'Bihar', address: 'Bihta, Patna', fpo_id: 1, created_at: '2026-04-15', aadhaar_masked: null, completeness: 58 },
  { id: 18, name: 'Rekha Devi', phone: '9112345012', village: 'Rajgir', district: 'Nalanda', state: 'Bihar', address: 'Rajgir, Nalanda', fpo_id: 2, created_at: '2026-05-01', aadhaar_masked: 'XXXX-XXXX-1122', completeness: 75 },
  { id: 19, name: 'Prakash Gowda', phone: '9887654007', village: 'Mandya Town', district: 'Mandya', state: 'Karnataka', address: 'Mandya Town, Mandya', fpo_id: 3, created_at: '2026-05-20', aadhaar_masked: null, completeness: 65 },
  { id: 20, name: 'Shanti Devi', phone: '9112345013', village: 'Muzaffarpur', district: 'Muzaffarpur', state: 'Bihar', address: 'Muzaffarpur, Bihar', fpo_id: 5, created_at: '2026-06-10', aadhaar_masked: null, completeness: 28 },
];

// ----- Farmer–Crop–Season linkages -----
export const farmerCropSeasons = [
  // Current season – Kharif 2026
  { id: 1, farmer_id: 1, crop_id: 1, season_id: 1, area_acres: 3.5, sowing_date: '2026-06-20', status: 'sown' },
  { id: 2, farmer_id: 2, crop_id: 3, season_id: 1, area_acres: 2.0, sowing_date: '2026-06-22', status: 'sown' },
  { id: 3, farmer_id: 3, crop_id: 1, season_id: 1, area_acres: 4.0, sowing_date: '2026-06-18', status: 'sown' },
  { id: 4, farmer_id: 6, crop_id: 8, season_id: 1, area_acres: 2.5, sowing_date: '2026-06-25', status: 'sown' },
  { id: 5, farmer_id: 7, crop_id: 4, season_id: 1, area_acres: 5.0, sowing_date: '2026-06-15', status: 'sown' },
  { id: 6, farmer_id: 9, crop_id: 1, season_id: 1, area_acres: 3.0, sowing_date: '2026-06-28', status: 'planned' },
  { id: 7, farmer_id: 10, crop_id: 3, season_id: 1, area_acres: 1.5, sowing_date: '2026-06-30', status: 'planned' },
  // Rabi 2025
  { id: 8, farmer_id: 1, crop_id: 2, season_id: 2, area_acres: 3.5, sowing_date: '2025-11-10', status: 'harvested' },
  { id: 9, farmer_id: 3, crop_id: 5, season_id: 2, area_acres: 2.0, sowing_date: '2025-11-15', status: 'harvested' },
  { id: 10, farmer_id: 5, crop_id: 6, season_id: 2, area_acres: 1.5, sowing_date: '2025-11-20', status: 'harvested' },
  { id: 11, farmer_id: 6, crop_id: 2, season_id: 2, area_acres: 2.5, sowing_date: '2025-11-05', status: 'harvested' },
  // Kharif 2025
  { id: 12, farmer_id: 1, crop_id: 1, season_id: 3, area_acres: 3.0, sowing_date: '2025-06-20', status: 'harvested' },
  { id: 13, farmer_id: 2, crop_id: 1, season_id: 3, area_acres: 2.0, sowing_date: '2025-06-22', status: 'harvested' },
  { id: 14, farmer_id: 6, crop_id: 8, season_id: 3, area_acres: 2.5, sowing_date: '2025-06-25', status: 'harvested' },
  { id: 15, farmer_id: 8, crop_id: 1, season_id: 3, area_acres: 3.0, sowing_date: '2025-06-18', status: 'harvested' },
  // Rabi 2024
  { id: 16, farmer_id: 1, crop_id: 2, season_id: 4, area_acres: 3.0, sowing_date: '2024-11-12', status: 'harvested' },
  { id: 17, farmer_id: 3, crop_id: 7, season_id: 4, area_acres: 1.0, sowing_date: '2024-11-18', status: 'harvested' },
];

// ----- Produce Records -----
export const produceRecords = [
  { id: 1, farmer_id: 1, fpo_id: 1, crop_id: 2, season_id: 2, quantity: 42, unit: 'quintal', quality_grade: 'A', harvested_on: '2026-03-15', available_from: '2026-03-20', source: 'farmer', village: 'Bihta' },
  { id: 2, farmer_id: 3, fpo_id: 2, crop_id: 5, season_id: 2, quantity: 18, unit: 'quintal', quality_grade: 'B', harvested_on: '2026-03-10', available_from: '2026-03-15', source: 'fpo_bulk', village: 'Rajgir' },
  { id: 3, farmer_id: 5, fpo_id: 2, crop_id: 6, season_id: 2, quantity: 8, unit: 'quintal', quality_grade: 'A', harvested_on: '2026-03-20', available_from: '2026-03-25', source: 'fpo_bulk', village: 'Bihar Sharif' },
  { id: 4, farmer_id: 6, fpo_id: 3, crop_id: 2, season_id: 2, quantity: 35, unit: 'quintal', quality_grade: 'A', harvested_on: '2026-03-12', available_from: '2026-03-18', source: 'farmer', village: 'Maddur' },
  { id: 5, farmer_id: 1, fpo_id: 1, crop_id: 1, season_id: 3, quantity: 55, unit: 'quintal', quality_grade: 'A', harvested_on: '2025-11-10', available_from: '2025-11-15', source: 'farmer', village: 'Bihta' },
  { id: 6, farmer_id: 2, fpo_id: 1, crop_id: 1, season_id: 3, quantity: 30, unit: 'quintal', quality_grade: 'B', harvested_on: '2025-11-12', available_from: '2025-11-18', source: 'fpo_bulk', village: 'Danapur' },
  { id: 7, farmer_id: 6, fpo_id: 3, crop_id: 8, season_id: 3, quantity: 22, unit: 'quintal', quality_grade: 'A', harvested_on: '2025-11-08', available_from: '2025-11-14', source: 'farmer', village: 'Maddur' },
  { id: 8, farmer_id: 8, fpo_id: 3, crop_id: 1, season_id: 3, quantity: 40, unit: 'quintal', quality_grade: 'A', harvested_on: '2025-11-15', available_from: '2025-11-20', source: 'farmer', village: 'KR Pet' },
  { id: 9, farmer_id: 12, fpo_id: 1, crop_id: 2, season_id: 2, quantity: 28, unit: 'quintal', quality_grade: 'B', harvested_on: '2026-03-22', available_from: '2026-03-28', source: 'farmer', village: 'Danapur' },
  { id: 10, farmer_id: 15, fpo_id: null, crop_id: 2, season_id: 2, quantity: 15, unit: 'quintal', quality_grade: 'C', harvested_on: '2026-03-25', available_from: '2026-04-01', source: 'farmer', village: 'Buxar' },
];

// ----- Weather Snapshots (mock OpenWeatherMap shape) -----
export const weatherSnapshots = {
  1: {
    farm_id: 1, farmer_id: 1, fetched_at: '2026-07-02T10:00:00Z',
    current: { temp: 33, feels_like: 37, humidity: 78, wind_speed: 12, uvi: 8.2, weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }] },
    forecast: [
      { dt: '2026-07-03', temp_min: 27, temp_max: 34, humidity: 82, pop: 0.6, weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }] },
      { dt: '2026-07-04', temp_min: 26, temp_max: 32, humidity: 85, pop: 0.8, weather: [{ main: 'Rain', description: 'moderate rain', icon: '10d' }] },
      { dt: '2026-07-05', temp_min: 26, temp_max: 31, humidity: 88, pop: 0.9, weather: [{ main: 'Rain', description: 'heavy rain', icon: '09d' }] },
      { dt: '2026-07-06', temp_min: 27, temp_max: 33, humidity: 80, pop: 0.4, weather: [{ main: 'Clouds', description: 'overcast clouds', icon: '04d' }] },
      { dt: '2026-07-07', temp_min: 28, temp_max: 35, humidity: 72, pop: 0.2, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }] },
    ],
  },
  6: {
    farm_id: 6, farmer_id: 6, fetched_at: '2026-07-02T10:00:00Z',
    current: { temp: 28, feels_like: 30, humidity: 65, wind_speed: 8, uvi: 6.5, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }] },
    forecast: [
      { dt: '2026-07-03', temp_min: 22, temp_max: 29, humidity: 60, pop: 0.1, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }] },
      { dt: '2026-07-04', temp_min: 21, temp_max: 28, humidity: 55, pop: 0.0, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }] },
      { dt: '2026-07-05', temp_min: 22, temp_max: 30, humidity: 68, pop: 0.3, weather: [{ main: 'Clouds', description: 'few clouds', icon: '02d' }] },
      { dt: '2026-07-06', temp_min: 23, temp_max: 31, humidity: 70, pop: 0.5, weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }] },
      { dt: '2026-07-07', temp_min: 22, temp_max: 29, humidity: 62, pop: 0.2, weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '03d' }] },
    ],
  },
};

// ----- Broadcast Messages -----
export const broadcasts = [
  { id: 1, body: 'Kharif 2026 sowing advisory: Ensure seed treatment before sowing paddy. Contact your nearest KVK for guidance.', channel: 'sms', filter_criteria: { state: 'Bihar', crop_id: 1 }, sent_by: 'System Admin', sent_at: '2026-06-18T09:00:00Z', recipient_count: 245, status: 'delivered' },
  { id: 2, body: 'Heavy rainfall expected in Patna district over the next 3 days. Ensure proper drainage in paddy fields.', channel: 'sms', filter_criteria: { district: 'Patna' }, sent_by: 'System Admin', sent_at: '2026-07-01T14:30:00Z', recipient_count: 89, status: 'delivered' },
  { id: 3, body: 'Ragi growers in Mandya: Pest alert — stem borer activity reported. Apply recommended pesticide. See advisory on AgriConnect.', channel: 'in_app', filter_criteria: { district: 'Mandya', crop_id: 8 }, sent_by: 'FPO Admin', sent_at: '2026-06-28T11:00:00Z', recipient_count: 34, status: 'delivered' },
  { id: 4, body: 'FPO bulk produce upload for Rabi 2025 is complete. Please verify your produce records on your profile.', channel: 'in_app', filter_criteria: { fpo_id: 2 }, sent_by: 'FPO Admin', sent_at: '2026-04-05T10:00:00Z', recipient_count: 18, status: 'delivered' },
  { id: 5, body: 'New government scheme: PM-KISAN installment due. Check eligibility on the AgriConnect Schemes page.', channel: 'sms', filter_criteria: { state: 'Bihar' }, sent_by: 'System Admin', sent_at: '2026-05-15T08:00:00Z', recipient_count: 312, status: 'delivered' },
];

// ----- Recent Activity Feed (derived) -----
export const recentActivity = [
  { type: 'farmer_registered', text: 'Shanti Devi registered as a new farmer', detail: 'Muzaffarpur, Bihar', time: '2026-06-10T14:20:00Z', icon: 'bi-person-plus' },
  { type: 'produce_uploaded', text: 'FPO bulk produce upload completed', detail: 'Nalanda Agri Producer Co. — 3 records', time: '2026-06-08T11:30:00Z', icon: 'bi-box-seam' },
  { type: 'crop_season_linked', text: 'Ram Prasad Yadav linked Paddy for Kharif 2026', detail: 'Bihta, Patna — 3.5 acres', time: '2026-06-20T09:15:00Z', icon: 'bi-tree' },
  { type: 'broadcast_sent', text: 'Weather alert broadcast sent', detail: 'Patna district — 89 recipients', time: '2026-07-01T14:30:00Z', icon: 'bi-megaphone' },
  { type: 'farmer_registered', text: 'Prakash Gowda registered as a new farmer', detail: 'Mandya Town, Karnataka', time: '2026-05-20T16:45:00Z', icon: 'bi-person-plus' },
  { type: 'produce_uploaded', text: 'Deepak Mahato self-reported Wheat produce', detail: 'Buxar, Bihar — 15 quintal', time: '2026-03-25T10:00:00Z', icon: 'bi-box-seam' },
  { type: 'crop_season_linked', text: 'Venkatesh N. linked Ragi for Kharif 2026', detail: 'Maddur, Mandya — 2.5 acres', time: '2026-06-25T08:30:00Z', icon: 'bi-tree' },
];

// ----- Helper functions -----
export function getFarmerById(id) {
  return farmers.find(f => f.id === parseInt(id));
}

export function getFarmersByFpo(fpoId) {
  return farmers.filter(f => f.fpo_id === parseInt(fpoId));
}

export function getFpoById(id) {
  return fpos.find(f => f.id === parseInt(id));
}

export function getCropById(id) {
  return crops.find(c => c.id === parseInt(id));
}

export function getSeasonById(id) {
  return seasons.find(s => s.id === parseInt(id));
}

export function getFarmerCropSeasons(farmerId) {
  return farmerCropSeasons.filter(fcs => fcs.farmer_id === parseInt(farmerId));
}

export function getFarmerProduceRecords(farmerId) {
  return produceRecords.filter(pr => pr.farmer_id === parseInt(farmerId));
}

export function getWeatherForFarmer(farmerId) {
  return weatherSnapshots[parseInt(farmerId)] || weatherSnapshots[1]; // fallback to farmer 1's weather
}

export function getProduceByFpo(fpoId) {
  return produceRecords.filter(pr => pr.fpo_id === parseInt(fpoId));
}

// ============================================================
// Phase 2: Advisory & Market Linkage Mock Data
// ============================================================

export const pestDiseaseAdvisories = [
  { id: 1, crop_id: 1, title: 'Stem Borer Outbreak Warning', symptoms: 'Dead hearts in young plants, whiteheads at reproductive stage.', remedy: 'Apply Cartap Hydrochloride 4G @ 10 kg/acre. Maintain proper water level.', severity: 'High', region_tags: ['Bihar', 'Patna'], active_window: '2026-06-01 to 2026-08-15' },
  { id: 2, crop_id: 8, title: 'Blast Disease Alert', symptoms: 'Spindle-shaped spots with grey centers on leaves.', remedy: 'Spray Tricyclazole 75 WP @ 120g/acre mixed in 200L water.', severity: 'Medium', region_tags: ['Karnataka', 'Mandya'], active_window: '2026-06-15 to 2026-07-30' },
  { id: 3, crop_id: 3, title: 'Fall Armyworm Infestation', symptoms: 'Large irregular holes on leaves, presence of sawdust-like frass.', remedy: 'Whorl application of Emamectin benzoate 5 SG @ 80g/acre.', severity: 'High', region_tags: ['Bihar', 'Nalanda', 'Karnataka', 'Dharwad'], active_window: '2026-05-15 to 2026-08-01' }
];

export const agroWasteRecords = [
  { id: 1, farmer_id: 1, waste_type: 'Paddy Straw', quantity: 20, unit: 'quintal', available_from: '2025-11-20', available_to: '2025-12-31', village: 'Bihta' },
  { id: 2, farmer_id: 3, waste_type: 'Mustard Stalk', quantity: 10, unit: 'quintal', available_from: '2026-03-25', available_to: '2026-04-30', village: 'Rajgir' },
  { id: 3, farmer_id: 6, waste_type: 'Sugarcane Trash', quantity: 45, unit: 'ton', available_from: '2025-12-15', available_to: '2026-02-28', village: 'Maddur' }
];

export const storageLocations = [
  { id: 1, name: 'Patna Central Cold Storage', type: 'cold_storage', capacity_tons: 5000, current_utilization: 3200, location_desc: 'Danapur, Patna', distance_km: 12, contact_person: 'Amit Verma', contact_phone: '9988776655', commodities_supported: ['Potato', 'Vegetables', 'Fruits'] },
  { id: 2, name: 'Nalanda Krishi Warehouse', type: 'warehouse', capacity_tons: 10000, current_utilization: 8500, location_desc: 'Bihar Sharif, Nalanda', distance_km: 25, contact_person: 'Rajiv Singh', contact_phone: '9988776656', commodities_supported: ['Paddy', 'Wheat', 'Maize'] },
  { id: 3, name: 'Mandya Agro Silos', type: 'silo', capacity_tons: 15000, current_utilization: 6000, location_desc: 'Mandya Town', distance_km: 8, contact_person: 'Srinivas Gowda', contact_phone: '9988776657', commodities_supported: ['Ragi', 'Paddy'] }
];

export const soilTestLabs = [
  { id: 1, name: 'Govt. Soil Testing Center, Patna', govt_or_private: 'Govt', location_desc: 'Patna City', distance_km: 15, contact_person: 'Dr. Sharma', contact_phone: '1800123456', services: ['Macronutrients', 'Micronutrients', 'pH', 'EC'] },
  { id: 2, name: 'AgriCare Labs', govt_or_private: 'Private', location_desc: 'Hubli, Dharwad', distance_km: 22, contact_person: 'Ramesh Patil', contact_phone: '9876123450', services: ['Complete Soil Health', 'Water Testing'] },
  { id: 3, name: 'KVK Mandya Soil Lab', govt_or_private: 'Govt', location_desc: 'VC Farm, Mandya', distance_km: 5, contact_person: 'Extension Officer', contact_phone: '9876123451', services: ['Basic Soil Testing', 'Fertilizer Recommendation'] }
];

export const equipmentProviders = [
  { id: 1, name: 'Kisan Tractors & Implements', equipment_types: ['Tractor', 'Rotavator', 'Seed Drill'], location_desc: 'Bihta, Patna', distance_km: 4, pricing_notes: 'Hourly rental available', contact_person: 'Suresh Kumar', contact_phone: '9123456780' },
  { id: 2, name: 'GreenFarm Drone Services', equipment_types: ['Spraying Drone'], location_desc: 'Bihar Sharif, Nalanda', distance_km: 18, pricing_notes: '₹500 per acre', contact_person: 'Vikash', contact_phone: '9123456781' },
  { id: 3, name: 'Mandya Harvesters Coop', equipment_types: ['Combine Harvester', 'Thresher'], location_desc: 'Maddur, Mandya', distance_km: 10, pricing_notes: 'Booking 1 week in advance required', contact_person: 'Manjappa', contact_phone: '9123456782' }
];

// ============================================================
// Phase 3: Knowledge, AI & Schemes Mock Data
// ============================================================

export const educationContent = [
  { id: 1, crop_id: 1, title: 'System of Rice Intensification (SRI)', type: 'video', duration: '5:30', author: 'ICAR Extension', views: 1250, description: 'Learn how to maximize paddy yields using less water and fewer seeds.' },
  { id: 2, crop_id: 8, title: 'Integrated Pest Management for Ragi', type: 'article', read_time: '4 min', author: 'UAS Dharwad', views: 890, description: 'Comprehensive guide to identifying and treating common pests in Ragi without excessive chemical use.' },
  { id: 3, crop_id: 3, title: 'Optimal Sowing Depth for Maize', type: 'video', duration: '3:15', author: 'AgriConnect AI', views: 420, description: 'AI-generated tutorial on maximizing germination rates for Kharif maize.' }
];

export const govtSchemes = [
  { id: 1, name: 'PM-KISAN Samman Nidhi', provider: 'Central Govt', amount: '₹6,000/year', description: 'Direct income support for farmer families with cultivable land.', eligible_states: ['All'], max_land_acres: 5 },
  { id: 2, name: 'Bihar Krishi Yantra Subsidy', provider: 'State Govt (Bihar)', amount: 'Up to 50% subsidy', description: 'Financial assistance for purchasing agricultural equipment like tractors, rotavators, and pumps.', eligible_states: ['Bihar'], max_land_acres: 999 },
  { id: 3, name: 'Raitha Siri Scheme', provider: 'State Govt (Karnataka)', amount: '₹10,000/hectare', description: 'Encouraging farmers to grow minor millets to promote dryland farming.', eligible_states: ['Karnataka'], max_land_acres: 999 },
  { id: 4, name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)', provider: 'Central Govt', amount: 'Crop Insurance', description: 'Comprehensive crop insurance coverage against non-preventable natural risks.', eligible_states: ['All'], max_land_acres: 999 }
];

export const aiRecommendations = {
  1: { // Farmer ID 1
    fertilizer: { crop: 'Paddy', recommended: 'Urea: 35kg/acre, DAP: 20kg/acre, MOP: 15kg/acre', stage: 'Tillering', logic: 'Based on last soil test and current growth stage (30 DAS).' },
    climate: { heat_stress_risk: 'Low', drought_risk: 'Medium', prediction: 'Normal rainfall expected over the next 14 days. No immediate irrigation stress.' }
  },
  6: { // Farmer ID 6
    fertilizer: { crop: 'Ragi', recommended: 'Urea: 20kg/acre, SSP: 40kg/acre', stage: 'Vegetative', logic: 'Standard recommendation for rainfed Ragi.' },
    climate: { heat_stress_risk: 'High', drought_risk: 'High', prediction: 'Extended dry spell predicted. Consider life-saving irrigation if available.' }
  }
};

// ============================================================
// Land Records (RTC / Bhoomi) Mock Data
// ============================================================

export const landRecords = {
  1: [ // Farmer ID 1
    {
      id: 101,
      survey_number: '42/1',
      hissa_number: 'A',
      village: 'Koppa',
      hobli: 'Koppa',
      taluk: 'Maddur',
      district: 'Mandya',
      owner_name: 'Ramesh Kumar',
      father_name: 'Govinda',
      total_extent: '2 Acres 10 Guntas',
      kharab_land: '0 Acres 2 Guntas',
      net_extent: '2 Acres 8 Guntas',
      soil_type: 'Red Soil',
      water_source: 'Borewell',
      joint_owners: 'None',
      last_updated: '2026-05-12'
    },
    {
      id: 102,
      survey_number: '45/3',
      hissa_number: '*',
      village: 'Koppa',
      hobli: 'Koppa',
      taluk: 'Maddur',
      district: 'Mandya',
      owner_name: 'Ramesh Kumar',
      father_name: 'Govinda',
      total_extent: '1 Acre 5 Guntas',
      kharab_land: '0 Acres 0 Guntas',
      net_extent: '1 Acre 5 Guntas',
      soil_type: 'Red Soil',
      water_source: 'Canal',
      joint_owners: 'Suresh Kumar',
      last_updated: '2026-05-12'
    }
  ],
  6: [ // Farmer ID 6
    {
      id: 103,
      survey_number: '112/A',
      hissa_number: '2',
      village: 'Alal',
      hobli: 'Alal',
      taluk: 'Patna',
      district: 'Patna',
      owner_name: 'Sita Devi',
      father_name: 'Ram Singh',
      total_extent: '3 Acres 0 Guntas',
      kharab_land: '0 Acres 5 Guntas',
      net_extent: '2 Acres 35 Guntas',
      soil_type: 'Alluvial',
      water_source: 'Tube Well',
      joint_owners: 'None',
      last_updated: '2026-01-20'
    }
  ]
};
