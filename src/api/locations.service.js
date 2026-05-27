/**
 * Locations API Service
 * Handles all location-related API calls
 * Single source of truth for location endpoints
 */

import api from "@/utils/api";

/**
 * Get all countries
 * GET /api/countries/
 */
export async function fetchCountries() {
  try {
    const response = await api.get("/countries/", {
      params: { page_size: 100 },
    });
    const data = response.data.results || response.data;
    const countries = Array.isArray(data) ? data : [];
    return countries;
  } catch (error) {
    throw error;
  }
}

/**
 * Get states/regions for a country
 * GET /api/states/?country={countryId}
 * @param {number} countryId - Country ID
 */
export async function fetchStates(countryId) {
  if (!countryId) {
    return [];
  }

  try {
    const response = await api.get("/states/", {
      params: { country: countryId, page_size: 1000 },
    });
    const data = response.data.results || response.data;
    const states = Array.isArray(data) ? data : [];
    return states;
  } catch (error) {
    throw error;
  }
}

/**
 * Get cities for a state
 * GET /api/cities/?state={stateId}
 * @param {number} stateId - State/Region ID
 */
export async function fetchCities(stateId) {
  if (!stateId) {
    return [];
  }

  try {
    const response = await api.get("/cities/", {
      params: { state: stateId, page_size: 1000 },
    });
    const data = response.data.results || response.data;
    const cities = Array.isArray(data) ? data : [];
    return cities;
  } catch (error) {
    throw error;
  }
}

/**
 * Get towns for a city
 * GET /api/towns/?city={cityId}
 * @param {number} cityId - City ID
 */
export async function fetchTowns(cityId) {
  if (!cityId) {
    return [];
  }

  try {
    const response = await api.get("/towns/", {
      params: { city: cityId, page_size: 5000 },
    });
    const data = response.data.results || response.data;
    const towns = Array.isArray(data) ? data : [];
    return towns;
  } catch (error) {
    throw error;
  }
}

export const locationsAPI = {
  fetchCountries,
  fetchStates,
  fetchCities,
  fetchTowns,
};
