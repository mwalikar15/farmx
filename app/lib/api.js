// app/lib/api.js
// Client-side fetch helper used by all page components

// next/link and useRouter automatically prepend basePath, but fetch() does not.
// NEXT_PUBLIC_BASE_PATH is set in next.config.mjs env{} so it stays in sync.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Farmers
  getFarmers: (params = {}) => apiFetch('/api/farmers?' + new URLSearchParams(params)),
  getFarmer: (id) => apiFetch(`/api/farmers/${id}`),
  createFarmer: (data) => apiFetch('/api/farmers', { method: 'POST', body: data }),
  updateFarmer: (id, data) => apiFetch(`/api/farmers/${id}`, { method: 'PUT', body: data }),

  // FPOs
  getFpos: () => apiFetch('/api/fpos'),
  getFpo: (id) => apiFetch(`/api/fpos/${id}`),
  createFpo: (data) => apiFetch('/api/fpos', { method: 'POST', body: data }),
  deleteFpo: (id) => apiFetch(`/api/fpos/${id}`, { method: 'DELETE' }),

  // Crops & Seasons
  getCrops: () => apiFetch('/api/crops'),
  getSeasons: () => apiFetch('/api/seasons'),

  // Farmer Crop Seasons
  getFarmerCropSeasons: (farmerId) => apiFetch(`/api/farmer-crop-seasons?farmer_id=${farmerId}`),
  createFarmerCropSeason: (data) => apiFetch('/api/farmer-crop-seasons', { method: 'POST', body: data }),
  deleteFarmerCropSeason: (id) => apiFetch(`/api/farmer-crop-seasons/${id}`, { method: 'DELETE' }),

  // Farms
  getFarms: (farmerId) => apiFetch(`/api/farms?farmer_id=${farmerId}`),
  getFarm: (id) => apiFetch(`/api/farms/${id}`),
  createFarm: (data) => apiFetch('/api/farms', { method: 'POST', body: data }),
  updateFarmGeometry: (id, data) => apiFetch(`/api/farms/${id}`, { method: 'PATCH', body: data }),
  deleteFarm: (id) => apiFetch(`/api/farms/${id}`, { method: 'DELETE' }),

  // Produce
  getProduce: (params = {}) => apiFetch('/api/produce?' + new URLSearchParams(params)),
  getProduceRecords: (params = {}) => apiFetch('/api/produce?' + new URLSearchParams(params)),
  createProduce: (data) => apiFetch('/api/produce', { method: 'POST', body: data }),

  // Agro Waste
  getAgroWaste: (params = {}) => apiFetch('/api/agro-waste?' + new URLSearchParams(params)),
  createAgroWaste: (data) => apiFetch('/api/agro-waste', { method: 'POST', body: data }),

  // Advisories
  getAdvisories: () => apiFetch('/api/advisories'),
  createAdvisory: (data) => apiFetch('/api/advisories', { method: 'POST', body: data }),

  // Education
  getEducation: () => apiFetch('/api/education'),
  createEducation: (data) => apiFetch('/api/education', { method: 'POST', body: data }),

  // Schemes
  getSchemes: () => apiFetch('/api/schemes'),
  getGovtSchemes: () => apiFetch('/api/schemes'),
  createScheme: (data) => apiFetch('/api/schemes', { method: 'POST', body: data }),

  // Broadcasts
  getBroadcasts: () => apiFetch('/api/broadcasts'),
  createBroadcast: (data) => apiFetch('/api/broadcasts', { method: 'POST', body: data }),

  // Support Tickets
  getTickets: () => apiFetch('/api/support-tickets'),
  createTicket: (data) => apiFetch('/api/support-tickets', { method: 'POST', body: data }),
  getTicketAnswers: (id) => apiFetch(`/api/support-tickets/${id}/answers`),
  createAnswer: (id, data) => apiFetch(`/api/support-tickets/${id}/answers`, { method: 'POST', body: data }),
  resolveTicket: (id) => apiFetch(`/api/support-tickets/${id}/resolve`, { method: 'POST' }),

  // POP Library
  getPopLibrary: () => apiFetch('/api/pop-library'),
  createPop: (data) => apiFetch('/api/pop-library', { method: 'POST', body: data }),
  deletePop: (id) => apiFetch(`/api/pop-library/${id}`, { method: 'DELETE' }),

  // Directories
  getStorage: () => apiFetch('/api/directories/storage'),
  getEquipment: () => apiFetch('/api/directories/equipment'),
  getSoilLabs: () => apiFetch('/api/directories/soil-labs'),

  // Weather & AI
  getWeather: (farmerId) => apiFetch(`/api/weather/${farmerId}`),
  getAiRecommendations: (farmerId) => apiFetch(`/api/ai-recommendations/${farmerId}`),
  getLandRecords: (farmerId) => apiFetch(`/api/land-records/${farmerId}`),

  // Dashboard stats
  getDashboardStats: () => apiFetch('/api/dashboard/stats'),
};
