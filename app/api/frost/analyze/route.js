// app/api/frost/analyze/route.js
// Google Earth Engine REST API — Ground Frost Resilience Analysis
// Ported directly from Predictive-Climate-Resilience-&-Damage-Verification.txt
// using @google/earthengine Node.js SDK

import ee from '@google/earthengine';

export const runtime = 'nodejs';

// ─── CONFIG DEFAULTS (mirrors GEE script CONFIG) ─────────────────────────────
const DEFAULTS = {
  histYearsBack: 10,
  s2CloudPixelPctMax: 40,
  cropMaskNdviMin: 0.25,
  dNdviModerate: 0.05,
  dNdviSevere: 0.15,
  focalRadiusM: 2000,
  basinDepthModerateMin: 5,
  basinDepthModerateMax: 15,
  basinDepthSevereMin: 15,
  slopeModerateMaxDeg: 10,
  slopeSevereMaxDeg: 5,
  frostTempLight: 0,
  frostTempModerate: -1.5,
  frostTempSevere: -3.5,
  zModerate: -1.0,
  zSevere: -2.0,
  minStdDevFloor: 0.05,
  statsScaleM: 1000,
  preOpticalOffsetStart: -14,
  preOpticalOffsetEnd: -1,
  postOpticalOffsetStart: 7,
  postOpticalOffsetEnd: 18,
};

function normalizePemKey(key) {
  if (!key) return '';
  let str = String(key).trim();
  if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
    str = str.slice(1, -1).trim();
  }
  str = str.replace(/\\n/g, '\n').replace(/\\r/g, '').replace(/\r/g, '').trim();
  if (!str.includes('-----BEGIN')) {
    str = `-----BEGIN PRIVATE KEY-----\n${str}\n-----END PRIVATE KEY-----`;
  }
  return str;
}

// ─── GEE AUTHENTICATION ──────────────────────────────────────────────────────
async function getGeeAccessToken() {
  let parsedCreds = null;
  const rawCreds = process.env.GEE_CREDENTIALS;
  const rawPrivateKey = process.env.GEE_PRIVATE_KEY;

  if (rawCreds) {
    try { parsedCreds = JSON.parse(rawCreds); } catch {}
  } else if (rawPrivateKey && rawPrivateKey.trim().startsWith('{')) {
    try { parsedCreds = JSON.parse(rawPrivateKey); } catch {}
  }

  // Option A: OAuth Refresh Token
  const refreshToken = process.env.GEE_REFRESH_TOKEN || parsedCreds?.refresh_token;
  const clientId = process.env.GEE_CLIENT_ID || parsedCreds?.client_id;
  const clientSecret = process.env.GEE_CLIENT_SECRET || parsedCreds?.client_secret;

  if (refreshToken) {
    const cid = clientId || '517222506229-ee528258.apps.googleusercontent.com';
    const bodyParams = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: cid,
    });
    if (clientSecret) bodyParams.append('client_secret', clientSecret);

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: bodyParams,
    });
    if (!tokenRes.ok) {
      throw new Error(`GEE OAuth refresh failed: ${await tokenRes.text()}`);
    }
    const { access_token } = await tokenRes.json();
    return access_token;
  }

  // Option B: Service Account JWT
  const email = process.env.GEE_SERVICE_ACCOUNT_EMAIL || parsedCreds?.client_email;
  const keyToUse = parsedCreds?.private_key || rawPrivateKey;

  if (email && keyToUse) {
    const formattedPrivateKey = normalizePemKey(keyToUse);
    const header = { alg: 'RS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const claim = {
      iss: email,
      scope: 'https://www.googleapis.com/auth/earthengine',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    };

    const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
    const signingInput = `${b64(header)}.${b64(claim)}`;

    let sig;
    try {
      const { createSign } = await import('crypto');
      const signer = createSign('RSA-SHA256');
      signer.update(signingInput);
      sig = signer.sign(formattedPrivateKey, 'base64url');
    } catch (cryptoErr) {
      throw new Error(`Invalid GEE Private Key: ${cryptoErr.message}`);
    }

    const jwt = `${signingInput}.${sig}`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwt,
      }),
    });

    if (!tokenRes.ok) {
      throw new Error(`GEE JWT auth failed: ${await tokenRes.text()}`);
    }
    const { access_token } = await tokenRes.json();
    return access_token;
  }

  throw new Error('No valid GEE credentials found. Provide GEE_CREDENTIALS or GEE_SERVICE_ACCOUNT_EMAIL / GEE_PRIVATE_KEY in .env.local');
}

// ─── Initialize Earth Engine ────────────────────────────────────────────────
async function initEarthEngine(token) {
  return new Promise((resolve, reject) => {
    ee.data.setAuthToken('', 'Bearer', token, 3600, [], () => {
      ee.initialize(null, null, resolve, reject);
    }, false);
  });
}

// ─── Build AOI geometry ──────────────────────────────────────────────────────
function buildAoiGeometry(lat, lon, radiusKm = 25) {
  const r = radiusKm / 111.32;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  return {
    type: 'Polygon',
    coordinates: [[
      [lon - r / cosLat, lat - r],
      [lon + r / cosLat, lat - r],
      [lon + r / cosLat, lat + r],
      [lon - r / cosLat, lat + r],
      [lon - r / cosLat, lat - r],
    ]],
  };
}

// ─── CORE ANALYSIS (Direct port of computeFrostResilience from GEE script) ───
function computeFrostResilience(config) {
  const aoi = ee.Geometry.Polygon(config.aoi.coordinates);
  const start = ee.Date(config.startDate);
  const end = ee.Date(config.endDate);

  const preStart  = start.advance(config.preOpticalOffsetStart, 'day');
  const preEnd    = start.advance(config.preOpticalOffsetEnd, 'day');
  const postStart = end.advance(config.postOpticalOffsetStart, 'day');
  const postEnd   = end.advance(config.postOpticalOffsetEnd, 'day');

  // 1a. Historical Climatology (10-year ERA5-Land)
  const histYearsOffset = ee.List.sequence(1, config.histYearsBack);
  const getHistoricalMin = function(yearOffset) {
    const s = start.advance(ee.Number(yearOffset).multiply(-1), 'year');
    const e = end.advance(ee.Number(yearOffset).multiply(-1), 'year').advance(1, 'day');
    return ee.ImageCollection('ECMWF/ERA5_LAND/HOURLY')
      .filterBounds(aoi).filterDate(s, e)
      .select('skin_temperature').min().subtract(273.15).rename('min_temp');
  };

  const historicalCol = ee.ImageCollection(histYearsOffset.map(getHistoricalMin));
  const histMean = historicalCol.mean().clip(aoi).rename('Hist_Mean_Temp_C');
  const histStdDevRaw = historicalCol.reduce(ee.Reducer.stdDev()).clip(aoi).rename('Hist_StdDev_C');
  const histStdDev = histStdDevRaw.max(config.minStdDevFloor);

  // 1b. Current ERA5 Min Temp
  const currentEra5Min = ee.ImageCollection('ECMWF/ERA5_LAND/HOURLY')
    .filterBounds(aoi).filterDate(start, end.advance(1, 'day'))
    .select('skin_temperature')
    .min().subtract(273.15)
    .clip(aoi).rename('Current_ERA5_Min_Temp_C');

  // 1c. Anomaly Z-Score
  const anomalyZScore = currentEra5Min.subtract(histMean).divide(histStdDev)
    .clip(aoi).rename('Climate_Anomaly_Z');

  // 1d. MODIS Night LST
  function prepareModisLST(image) {
    const lst = image.select('LST_Night_1km');
    const qc  = image.select('QC_Night');
    const mask = qc.bitwiseAnd(3).lte(1)
      .and(qc.rightShift(2).bitwiseAnd(3).lte(1))
      .and(lst.gt(7500));
    return lst.updateMask(mask).multiply(0.02).subtract(273.15).rename('LST_Night_C');
  }

  const modisCol = ee.ImageCollection('MODIS/061/MOD11A1').filterBounds(aoi).filterDate(start, end.advance(1, 'day')).map(prepareModisLST)
    .merge(ee.ImageCollection('MODIS/061/MYD11A1').filterBounds(aoi).filterDate(start, end.advance(1, 'day')).map(prepareModisLST));

  const modisMinTemp = ee.Image(ee.Algorithms.If(
    modisCol.size().gt(0),
    modisCol.min(),
    currentEra5Min
  )).clip(aoi).rename('MODIS_Min_Temp_C');

  // Blended min temp (MODIS primary, ERA5 fallback)
  const blendedMinTemp = modisMinTemp.unmask(currentEra5Min).clip(aoi).rename('Blended_Min_Temp_C');

  // 1e. Sentinel-2 Optical dNDVI
  function maskS2Clouds(image) {
    const scl = image.select('SCL');
    const clearMask = scl.eq(4).or(scl.eq(5)).or(scl.eq(6)).or(scl.eq(7));
    return image.addBands(image.normalizedDifference(['B8', 'B4']).rename('NDVI')).updateMask(clearMask);
  }

  const s2Col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(aoi)
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', config.s2CloudPixelPctMax))
    .map(maskS2Clouds);

  const preNDVICol  = s2Col.filterDate(preStart, preEnd).select('NDVI');
  const postNDVICol = s2Col.filterDate(postStart, postEnd).select('NDVI');

  const preNDVI = ee.Image(ee.Algorithms.If(
    preNDVICol.size().gt(0), preNDVICol.median(), ee.Image.constant(0).updateMask(0)
  )).clip(aoi).rename('Pre_NDVI');

  const postNDVI = ee.Image(ee.Algorithms.If(
    postNDVICol.size().gt(0), postNDVICol.median(), ee.Image.constant(0).updateMask(0)
  )).clip(aoi).rename('Post_NDVI');

  const cropMask = preNDVI.gte(config.cropMaskNdviMin);
  const dNDVI = preNDVI.subtract(postNDVI).updateMask(cropMask).rename('dNDVI');

  // Unified image stack for statistics
  const masterStack = blendedMinTemp
    .addBands(currentEra5Min)
    .addBands(modisMinTemp)
    .addBands(anomalyZScore)
    .addBands(preNDVI)
    .addBands(postNDVI)
    .addBands(dNDVI);

  return {
    aoi,
    blendedMinTemp,
    currentEra5Min,
    anomalyZScore,
    preNDVI,
    postNDVI,
    dNDVI,
    masterStack,
  };
}

// ─── Get Tile URL helper ──────────────────────────────────────────────────────
async function getMapTileUrl(image, visParams) {
  return new Promise((resolve) => {
    image.getMap(visParams, (mapObj, err) => {
      if (err || !mapObj) {
        resolve(null);
      } else {
        const url = mapObj.urlFormat || `https://earthengine.googleapis.com/v1/${mapObj.mapid}/tiles/{z}/{x}/{y}`;
        resolve(url);
      }
    });
  });
}

// ─── POST HANDLER ─────────────────────────────────────────────────────────────
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      lat, lon,
      startDate, endDate,
      geojson,
      districtName,
      radiusKm = 25,
    } = body;

    if (!startDate || !endDate) {
      return Response.json(
        { error: 'startDate and endDate are required' },
        { status: 400 }
      );
    }

    let parsedLat = lat ? parseFloat(lat) : null;
    let parsedLon = lon ? parseFloat(lon) : null;
    const aoiGeom = geojson?.geometry || (geojson?.type === 'Polygon' || geojson?.type === 'MultiPolygon' ? geojson : null);

    if ((!parsedLat || !parsedLon) && aoiGeom) {
      // Compute centroid of GeoJSON polygon
      const ring = aoiGeom.coordinates?.[0] || aoiGeom.coordinates?.[0]?.[0];
      if (ring && ring.length) {
        const sumLon = ring.reduce((sum, pt) => sum + pt[0], 0);
        const sumLat = ring.reduce((sum, pt) => sum + pt[1], 0);
        parsedLon = sumLon / ring.length;
        parsedLat = sumLat / ring.length;
      }
    }

    if (!parsedLat || !parsedLon) {
      return Response.json(
        { error: 'District selection or valid GeoJSON with coordinates is required' },
        { status: 400 }
      );
    }

    const aoi = aoiGeom || buildAoiGeometry(parsedLat, parsedLon, radiusKm);
    const config = {
      ...DEFAULTS,
      aoi,
      startDate,
      endDate,
      lat: parsedLat,
      lon: parsedLon,
    };

    // Check credentials
    const project = process.env.GEE_PROJECT;
    const hasServiceAccount = process.env.GEE_SERVICE_ACCOUNT_EMAIL || process.env.GEE_CREDENTIALS || process.env.GEE_PRIVATE_KEY;
    const hasRefreshToken = process.env.GEE_REFRESH_TOKEN;

    if (!project || (!hasServiceAccount && !hasRefreshToken)) {
      return Response.json(buildMockResponse(config), { status: 200 });
    }

    // 1. Authenticate with GEE
    const token = await getGeeAccessToken();
    await initEarthEngine(token);

    // 2. Compute Frost Resilience using GEE SDK
    const R = computeFrostResilience(config);

    // 3. Evaluate Regional Stats
    const statsDict = R.masterStack.reduceRegion({
      reducer: ee.Reducer.min().combine({
        reducer2: ee.Reducer.mean(),
        sharedInputs: true
      }),
      geometry: R.aoi,
      scale: config.statsScaleM,
      maxPixels: 1e9,
      bestEffort: true,
    });

    const rawStats = await new Promise((res, rej) => {
      statsDict.evaluate((result, err) => err ? rej(err) : res(result));
    });

    const blendedMin = rawStats?.Blended_Min_Temp_C_min ?? rawStats?.Blended_Min_Temp_C_mean ?? null;
    const era5Min    = rawStats?.Current_ERA5_Min_Temp_C_min ?? null;
    const era5Mean   = rawStats?.Current_ERA5_Min_Temp_C_mean ?? null;
    const modisMin   = rawStats?.MODIS_Min_Temp_C_min ?? null;
    const avgZScore  = rawStats?.Climate_Anomaly_Z_mean ?? null;
    const preNDVI    = rawStats?.Pre_NDVI_mean ?? null;
    const postNDVI   = rawStats?.Post_NDVI_mean ?? null;
    const dNDVI      = rawStats?.dNDVI_mean ?? null;

    // 4. Generate GEE Tile Layer URLs
    const frostSeverityVis = { min: -5, max: 0, palette: ['#4A148C', '#0288D1', '#B3E5FC', '#FFFFFF'] };
    const anomalyVis       = { min: -3, max: 0, palette: ['#1A237E', '#42A5F5', '#E0F7FA'] };

    const [frostTileUrl, anomalyTileUrl] = await Promise.all([
      getMapTileUrl(R.blendedMinTemp, frostSeverityVis),
      getMapTileUrl(R.anomalyZScore, anomalyVis),
    ]);

    // 5. Classify Severity and Shock
    const frostSeverity = classifyFrost(blendedMin, config);
    const climateShock  = classifyShock(blendedMin, avgZScore, config);

    return Response.json({
      districtName,
      startDate, endDate,
      aoi,
      stats: {
        blended_min_temp_C: blendedMin,
        era5_min_temp_C: era5Min,
        era5_mean_temp_C: era5Mean,
        modis_min_lst_C: modisMin,
        avg_z_score: avgZScore,
        frost_severity: frostSeverity,
        climate_shock: climateShock,
        pre_ndvi: preNDVI,
        post_ndvi: postNDVI,
        d_ndvi: dNDVI,
      },
      tiles: {
        frost_severity: frostTileUrl,
        anomaly_z: anomalyTileUrl,
      },
      config: {
        frostTempLight: config.frostTempLight,
        frostTempModerate: config.frostTempModerate,
        frostTempSevere: config.frostTempSevere,
        zModerate: config.zModerate,
        zSevere: config.zSevere,
        histYearsBack: config.histYearsBack,
      }
    });

  } catch (err) {
    console.error('[frost/analyze] error:', err);
    return Response.json(
      { error: err.message || 'GEE Analysis failed' },
      { status: 500 }
    );
  }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function classifyFrost(minTemp, config) {
  if (minTemp === null) return 'no_data';
  if (minTemp <= config.frostTempSevere) return 'severe';
  if (minTemp <= config.frostTempModerate) return 'moderate';
  if (minTemp <= config.frostTempLight) return 'light';
  return 'none';
}

function classifyShock(minTemp, zScore, config) {
  if (minTemp === null) return { level: 'insufficient_data', color: '#8b949e', emoji: '❓' };
  if (minTemp > config.frostTempLight) return { level: 'normal', color: '#00e676', emoji: '✅' };
  if (zScore !== null && zScore <= config.zSevere) return { level: 'extreme', color: '#ff5252', emoji: '🚨' };
  if (zScore !== null && zScore <= config.zModerate) return { level: 'moderate_shock', color: '#ff9800', emoji: '⚠️' };
  return { level: 'standard_frost', color: '#42a5f5', emoji: '❄️' };
}

function buildMockResponse(config) {
  const mockMinTemp = -2.3;
  const mockZScore = -1.8;
  return {
    districtName: 'Demo District',
    startDate: config.startDate,
    endDate: config.endDate,
    aoi: config.aoi,
    _mock: true,
    _message: 'GEE credentials not configured — showing demo data.',
    stats: {
      blended_min_temp_C: mockMinTemp,
      era5_min_temp_C: mockMinTemp,
      era5_mean_temp_C: -0.8,
      modis_min_lst_C: -2.1,
      frost_severity: classifyFrost(mockMinTemp, config),
      climate_shock: classifyShock(mockMinTemp, mockZScore, config),
      pre_ndvi: 0.61,
      post_ndvi: 0.42,
      d_ndvi: 0.19,
      avg_z_score: mockZScore,
      frost_days: 3,
      frost_area_ha: 8420,
      total_area_ha: 18600,
    },
    tiles: {
      frost_severity: null,
      topo_risk: null,
      crop_damage: null,
      anomaly_z: null,
    },
    config: {
      frostTempLight: config.frostTempLight,
      frostTempModerate: config.frostTempModerate,
      frostTempSevere: config.frostTempSevere,
      zModerate: config.zModerate,
      zSevere: config.zSevere,
      histYearsBack: config.histYearsBack,
    }
  };
}
