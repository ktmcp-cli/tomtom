import axios from 'axios';
import { getConfig } from './config.js';

function getBaseURL() {
  return getConfig('baseUrl') || 'https://api.tomtom.com';
}

function getApiKey() {
  const apiKey = getConfig('apiKey');
  if (!apiKey) {
    throw new Error('API key not configured. Run: tomtom config set --api-key YOUR_KEY');
  }
  return apiKey;
}

async function request(endpoint, params = {}) {
  const baseURL = getBaseURL();
  const apiKey = getApiKey();

  try {
    const response = await axios.get(`${baseURL}${endpoint}`, {
      params: {
        key: apiKey,
        ...params
      }
    });
    return response.data;
  } catch (error) {
    if (error.response?.data) {
      throw new Error(`API Error: ${JSON.stringify(error.response.data)}`);
    }
    throw new Error(`Request failed: ${error.message}`);
  }
}

// ============================================================
// Search
// ============================================================

export async function search(query, params = {}) {
  return await request('/search/2/search/' + encodeURIComponent(query) + '.json', params);
}

export async function geocode(query, params = {}) {
  return await request('/search/2/geocode/' + encodeURIComponent(query) + '.json', params);
}

export async function reverseGeocode(lat, lon, params = {}) {
  return await request(`/search/2/reverseGeocode/${lat},${lon}.json`, params);
}

// ============================================================
// Routing
// ============================================================

export async function calculateRoute(locations, params = {}) {
  const coordString = locations.map(loc => `${loc.lat},${loc.lon}`).join(':');
  return await request(`/routing/1/calculateRoute/${coordString}/json`, params);
}

// ============================================================
// Traffic
// ============================================================

export async function getTrafficFlow(params = {}) {
  return await request('/traffic/services/4/flowSegmentData/absolute/10/json', params);
}

export async function getTrafficIncidents(bbox, params = {}) {
  return await request(`/traffic/services/5/incidentDetails/json`, {
    bbox,
    ...params
  });
}

// ============================================================
// Places
// ============================================================

export async function searchPOI(query, lat, lon, params = {}) {
  return await request('/search/2/poiSearch/' + encodeURIComponent(query) + '.json', {
    lat,
    lon,
    ...params
  });
}

export async function nearbySearch(lat, lon, params = {}) {
  return await request('/search/2/nearbySearch/.json', {
    lat,
    lon,
    ...params
  });
}
