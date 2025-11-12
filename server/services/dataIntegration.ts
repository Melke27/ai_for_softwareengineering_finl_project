/**
 * External Data Integration Service
 * Integrates data from WHO, CDC, and Weather APIs
 */

import axios from 'axios';

interface WeatherData {
  region: string;
  date: Date;
  temperature: number;
  humidity: number;
  precipitation: number;
}

interface DiseaseData {
  region: string;
  disease: 'dengue' | 'malaria' | 'influenza';
  casesReported: number;
  date: Date;
  population?: number;
}

/**
 * Fetch weather data from OpenWeatherMap API
 */
export async function fetchWeatherData(
  region: string,
  lat: number,
  lon: number
): Promise<WeatherData | null> {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      console.warn('OpenWeatherMap API key not configured');
      return null;
    }

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          lat,
          lon,
          appid: apiKey,
          units: 'metric',
        },
        timeout: 10000,
      }
    );

    const data = response.data;
    return {
      region,
      date: new Date(),
      temperature: Math.round(data.main.temp),
      humidity: Math.round(data.main.humidity),
      precipitation: data.rain ? Math.round(data.rain['1h'] || 0) : 0,
    };
  } catch (error) {
    console.error(`Error fetching weather data for ${region}:`, error);
    return null;
  }
}

/**
 * Fetch historical weather data from OpenWeatherMap API
 */
export async function fetchHistoricalWeatherData(
  region: string,
  lat: number,
  lon: number,
  startDate: Date,
  endDate: Date
): Promise<WeatherData[]> {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      console.warn('OpenWeatherMap API key not configured');
      return [];
    }

    // OpenWeather historical API requires timestamp in seconds
    const start = Math.floor(startDate.getTime() / 1000);
    const end = Math.floor(endDate.getTime() / 1000);

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/onecall/timemachine`,
      {
        params: {
          lat,
          lon,
          dt: start,
          appid: apiKey,
          units: 'metric',
        },
        timeout: 10000,
      }
    );

    const data = response.data;
    const weatherDataArray: WeatherData[] = [];

    // Process historical data
    if (data.hourly) {
      for (const hour of data.hourly) {
        weatherDataArray.push({
          region,
          date: new Date(hour.dt * 1000),
          temperature: Math.round(hour.temp),
          humidity: Math.round(hour.humidity),
          precipitation: hour.rain ? Math.round(hour.rain['1h'] || 0) : 0,
        });
      }
    }

    return weatherDataArray;
  } catch (error) {
    console.error(
      `Error fetching historical weather data for ${region}:`,
      error
    );
    return [];
  }
}

/**
 * Fetch disease data from WHO Global Health Observatory
 * Note: This is a placeholder implementation as WHO API requires authentication
 * and specific endpoints vary by disease
 */
export async function fetchWHODiseaseData(
  disease: 'dengue' | 'malaria' | 'influenza',
  region: string,
  startDate: Date,
  endDate: Date
): Promise<DiseaseData[]> {
  try {
    const apiKey = process.env.WHO_API_KEY;
    if (!apiKey) {
      console.warn('WHO API key not configured');
      return [];
    }

    // WHO Global Health Observatory API endpoint
    // This is a simplified example - actual WHO API structure may differ
    const response = await axios.get(
      `https://ghoapi.azureedge.net/api/${disease}`,
      {
        params: {
          $filter: `SpatialDim eq '${region}' and TimeDim ge ${startDate.getFullYear()} and TimeDim le ${endDate.getFullYear()}`,
        },
        timeout: 15000,
      }
    );

    const data = response.data;
    const diseaseDataArray: DiseaseData[] = [];

    // Process WHO data format
    if (data.value && Array.isArray(data.value)) {
      for (const record of data.value) {
        diseaseDataArray.push({
          region: record.SpatialDim || region,
          disease,
          casesReported: parseInt(record.NumericValue || '0', 10),
          date: new Date(record.TimeDim, 0, 1),
          population: parseInt(record.Population || '0', 10),
        });
      }
    }

    return diseaseDataArray;
  } catch (error) {
    console.error(`Error fetching WHO data for ${disease} in ${region}:`, error);
    return [];
  }
}

/**
 * Fetch disease data from CDC API
 * Note: This is a placeholder as CDC has various APIs for different diseases
 */
export async function fetchCDCDiseaseData(
  disease: 'dengue' | 'malaria' | 'influenza',
  region: string,
  startDate: Date,
  endDate: Date
): Promise<DiseaseData[]> {
  try {
    const apiKey = process.env.CDC_API_KEY;
    if (!apiKey) {
      console.warn('CDC API key not configured');
      return [];
    }

    // CDC WONDER API endpoint (example for influenza)
    // Actual endpoints and parameters vary by disease
    let endpoint = '';
    if (disease === 'influenza') {
      endpoint = 'https://wonder.cdc.gov/nndss/nndss_weekly_tables_data.asp';
    }

    // This is a simplified example - actual CDC API calls require specific formatting
    const response = await axios.get(endpoint, {
      params: {
        region,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
      },
      timeout: 15000,
    });

    const data = response.data;
    const diseaseDataArray: DiseaseData[] = [];

    // Process CDC data format
    // Actual processing depends on CDC API response structure
    if (Array.isArray(data)) {
      for (const record of data) {
        diseaseDataArray.push({
          region: record.region || region,
          disease,
          casesReported: parseInt(record.cases || '0', 10),
          date: new Date(record.date),
          population: parseInt(record.population || '0', 10),
        });
      }
    }

    return diseaseDataArray;
  } catch (error) {
    console.error(`Error fetching CDC data for ${disease} in ${region}:`, error);
    return [];
  }
}

/**
 * Aggregate data from multiple sources
 */
export async function aggregateDataFromSources(
  disease: 'dengue' | 'malaria' | 'influenza',
  region: string,
  lat: number,
  lon: number,
  startDate: Date,
  endDate: Date
): Promise<{
  diseaseData: DiseaseData[];
  weatherData: WeatherData[];
}> {
  // Fetch data from multiple sources in parallel
  const [whoData, cdcData, weatherData] = await Promise.all([
    fetchWHODiseaseData(disease, region, startDate, endDate),
    fetchCDCDiseaseData(disease, region, startDate, endDate),
    fetchHistoricalWeatherData(region, lat, lon, startDate, endDate),
  ]);

  // Merge disease data from WHO and CDC (remove duplicates by date)
  const diseaseDataMap = new Map<string, DiseaseData>();

  for (const data of [...whoData, ...cdcData]) {
    const key = `${data.region}-${data.date.toISOString().split('T')[0]}`;
    if (!diseaseDataMap.has(key) || diseaseDataMap.get(key)!.casesReported < data.casesReported) {
      diseaseDataMap.set(key, data);
    }
  }

  return {
    diseaseData: Array.from(diseaseDataMap.values()),
    weatherData,
  };
}

/**
 * Scheduled data refresh function
 * Should be called periodically (e.g., daily) to update the database
 */
export async function refreshAllData(regions: Array<{
  name: string;
  lat: number;
  lon: number;
}>) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30); // Last 30 days

  const diseases: Array<'dengue' | 'malaria' | 'influenza'> = ['dengue', 'malaria', 'influenza'];

  for (const region of regions) {
    for (const disease of diseases) {
      try {
        const data = await aggregateDataFromSources(
          disease,
          region.name,
          region.lat,
          region.lon,
          startDate,
          endDate
        );

        console.log(
          `Fetched ${data.diseaseData.length} disease records and ${data.weatherData.length} weather records for ${disease} in ${region.name}`
        );

        // TODO: Save data to database using db functions
        // This should be integrated with the existing database functions
      } catch (error) {
        console.error(`Error refreshing data for ${disease} in ${region.name}:`, error);
      }
    }
  }
}

// Default regions to monitor
export const DEFAULT_REGIONS = [
  { name: 'Southeast Asia', lat: 1.3521, lon: 103.8198 },
  { name: 'South Asia', lat: 28.6139, lon: 77.209 },
  { name: 'Africa', lat: -1.2864, lon: 36.8172 },
  { name: 'Latin America', lat: -23.5505, lon: -46.6333 },
  { name: 'Caribbean', lat: 18.4655, lon: -66.1057 },
];

