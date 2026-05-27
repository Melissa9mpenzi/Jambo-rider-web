// jamboapp-rider-web/src/stores/locations.js
import { defineStore } from "pinia";
import { ref, reactive } from "vue";
import { locationsAPI } from "@/api/locations.service";

/**
 * Locations Store
 * Manages state for cascading location selects: Country → State (Region) → City → Town
 * Uses locationsAPI service for all API calls (separation of concerns)
 *
 * East Africa terminology:
 * - Country: Country (e.g., Kenya, Uganda, Tanzania)
 * - State: Region/Province (e.g., Nairobi County, Eastern Region)
 * - City: Major city name (e.g., Nairobi, Mombasa, Kampala)
 * - Town: Smaller town/locality (e.g., Westlands, Makadara, Nakasero)
 */
export const useLocationsStore = defineStore("locations", () => {
  const countries = ref([]);
  const states = ref([]);
  const cities = ref([]);
  const towns = ref([]);

  const loading = reactive({
    countries: false,
    states: false,
    cities: false,
    towns: false,
  });

  const error = reactive({
    countries: null,
    states: null,
    cities: null,
    towns: null,
  });

  /**
   * Fetch all countries
   */
  async function fetchCountries() {
    if (countries.value.length > 0) {
      return countries.value;
    }

    loading.countries = true;
    error.countries = null;

    try {
      const result = await locationsAPI.fetchCountries();
      countries.value = result;
      return countries.value;
    } catch (err) {
      error.countries = err.message;
      throw err;
    } finally {
      loading.countries = false;
    }
  }

  /**
   * Fetch states/regions for a country
   * @param {number} countryId - Country ID
   */
  async function fetchStates(countryId) {
    if (!countryId) {
      states.value = [];
      return [];
    }

    loading.states = true;
    error.states = null;

    try {
      const result = await locationsAPI.fetchStates(countryId);
      states.value = result;
      return states.value;
    } catch (err) {
      error.states = err.message;
      states.value = [];
      throw err;
    } finally {
      loading.states = false;
    }
  }

  /**
   * Fetch cities for a state
   * @param {number} stateId - State/Region ID
   */
  async function fetchCities(stateId) {
    if (!stateId) {
      cities.value = [];
      return [];
    }

    loading.cities = true;
    error.cities = null;

    try {
      const result = await locationsAPI.fetchCities(stateId);
      cities.value = result;
      return cities.value;
    } catch (err) {
      error.cities = err.message;
      cities.value = [];
      throw err;
    } finally {
      loading.cities = false;
    }
  }

  /**
   * Fetch towns for a city
   * @param {number} cityId - City ID
   */
  async function fetchTowns(cityId) {
    if (!cityId) {
      towns.value = [];
      return [];
    }

    loading.towns = true;
    error.towns = null;

    try {
      const result = await locationsAPI.fetchTowns(cityId);
      towns.value = result;
      return towns.value;
    } catch (err) {
      error.towns = err.message;
      towns.value = [];
      throw err;
    } finally {
      loading.towns = false;
    }
  }

  /**
   * Clear state when country changes
   */
  function clearStates() {
    states.value = [];
    cities.value = [];
    towns.value = [];
  }

  /**
   * Clear cities when state changes
   */
  function clearCities() {
    cities.value = [];
    towns.value = [];
  }

  /**
   * Clear towns when city changes
   */
  function clearTowns() {
    towns.value = [];
  }

  /**
   * Get country name by ID
   */
  function getCountryName(countryId) {
    const country = countries.value.find(
      (c) => c.country_id === countryId || c.id === countryId,
    );
    return country?.name || "";
  }

  /**
   * Get state name by ID
   */
  function getStateName(stateId) {
    const state = states.value.find((s) => s.id === stateId);
    return state?.name || "";
  }

  /**
   * Get city name by ID
   */
  function getCityName(cityId) {
    const city = cities.value.find((c) => c.id === cityId);
    return city?.name || "";
  }

  /**
   * Get town name by ID
   */
  function getTownName(townId) {
    const town = towns.value.find((t) => t.id === townId);
    return town?.name || "";
  }

  return {
    // State
    countries,
    states,
    cities,
    towns,
    loading,
    error,

    // Methods
    fetchCountries,
    fetchStates,
    fetchCities,
    fetchTowns,
    clearStates,
    clearCities,
    clearTowns,
    getCountryName,
    getStateName,
    getCityName,
    getTownName,
  };
});
