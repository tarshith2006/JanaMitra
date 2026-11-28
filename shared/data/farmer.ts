/**
 * Farmer Hub Sample Service Layer
 * --------------------------------
 * Clearly marked SAMPLE DATA for demonstration and offline rural accessibility.
 * Swap point for live integrations:
 *   - Weather: IMD Mausam / Open-Meteo API
 *   - Mandi Prices: data.gov.in Agmarknet API / e-NAM API
 *   - Crop Advisories: ICAR / State Agriculture Department bulletins
 */

export interface SampleWeatherForecast {
  district: string;
  state: string;
  isSampleData: true;
  updatedLabel: string;
  temperatureC: number;
  humidityPct: number;
  windKmph: number;
  condition: string;
  rainfallChancePct: number;
  advisoryNote: string;
  daily: Array<{
    day: string;
    highC: number;
    lowC: number;
    rainPct: number;
    summary: string;
  }>;
}

export interface SampleCropAdvisory {
  id: string;
  crop: string;
  season: 'Kharif' | 'Rabi' | 'Year-round';
  stage: string;
  irrigationTip: string;
  pestWatch: string;
  fertilizerTip: string;
}

export interface SampleMandiPrice {
  id: string;
  commodity: string;
  variety: string;
  market: string;
  minPricePerQuintal: number;
  modalPricePerQuintal: number;
  maxPricePerQuintal: number;
  trend: 'up' | 'steady' | 'down';
}

export async function getFarmerHubSampleData(): Promise<{
  weather: SampleWeatherForecast;
  advisories: SampleCropAdvisory[];
  mandiPrices: SampleMandiPrice[];
}> {
  return {
    weather: {
      district: 'Vizianagaram',
      state: 'Andhra Pradesh',
      isSampleData: true,
      updatedLabel: 'Sample Forecast — Verify live weather on mausam.imd.gov.in',
      temperatureC: 30,
      humidityPct: 68,
      windKmph: 14,
      condition: 'Partly Cloudy, Mild Breeze',
      rainfallChancePct: 25,
      advisoryNote:
        'Good morning window for weeding and top-dressing; monitor afternoon cloud build-up before pesticide spraying.',
      daily: [
        { day: 'Today', highC: 31, lowC: 22, rainPct: 25, summary: 'Partly cloudy' },
        { day: 'Tomorrow', highC: 30, lowC: 22, rainPct: 40, summary: 'Isolated evening showers' },
        { day: 'Day 3', highC: 29, lowC: 21, rainPct: 55, summary: 'Light rain likely' },
        { day: 'Day 4', highC: 31, lowC: 22, rainPct: 15, summary: 'Clear and sunny' },
        { day: 'Day 5', highC: 32, lowC: 23, rainPct: 10, summary: 'Warm & dry' },
      ],
    },
    advisories: [
      {
        id: 'paddy',
        crop: 'Paddy (Samba / MTU-1010)',
        season: 'Kharif',
        stage: 'Panicle Initiation / Grain Filling',
        irrigationTip: 'Maintain 2–3 cm shallow standing water; drain excess water if heavy rainfall is forecast.',
        pestWatch: 'Inspect leaf bases for Brown Planthopper (BPH) and stem borer; use pheromone traps first.',
        fertilizerTip: 'Apply split potash only as recommended by Soil Health Card values.',
      },
      {
        id: 'groundnut',
        crop: 'Groundnut (K-6 / Dharani)',
        season: 'Rabi',
        stage: 'Pegging & Pod Development',
        irrigationTip: 'Provide light sprinkler irrigation at critical pegging stage; avoid waterlogging.',
        pestWatch: 'Watch for Tikka leaf spot on lower leaves after humid mornings.',
        fertilizerTip: 'Gypsum application at flowering supports healthy pod filling.',
      },
      {
        id: 'maize',
        crop: 'Maize (Hybrid)',
        season: 'Rabi',
        stage: 'Knee-High Vegetative',
        irrigationTip: 'Irrigate furrows gently during dry spells; conserve moisture with inter-row mulching.',
        pestWatch: 'Scout whorl leaves early in the morning for Fall Armyworm signs.',
        fertilizerTip: 'Ensure balanced nitrogen top-dressing after weeding.',
      },
      {
        id: 'sugarcane',
        crop: 'Sugarcane',
        season: 'Year-round',
        stage: 'Grand Growth / Earthing Up',
        irrigationTip: 'Use alternate furrow or drip irrigation to save 30–40% groundwater.',
        pestWatch: 'Remove dry lower leaves (detrashing) to improve airflow and reduce scale insects.',
        fertilizerTip: 'Apply composted farmyard manure alongside micronutrient foliar sprays if yellowing appears.',
      },
    ],
    mandiPrices: [
      {
        id: 'm1',
        commodity: 'Paddy (Common)',
        variety: 'MTU-1010',
        market: 'Vizianagaram Rythu Bazaar / APMC',
        minPricePerQuintal: 2220,
        modalPricePerQuintal: 2320,
        maxPricePerQuintal: 2410,
        trend: 'up',
      },
      {
        id: 'm2',
        commodity: 'Groundnut (Pods)',
        variety: 'K-6 Local',
        market: 'Bobbili APMC',
        minPricePerQuintal: 6150,
        modalPricePerQuintal: 6480,
        maxPricePerQuintal: 6720,
        trend: 'steady',
      },
      {
        id: 'm3',
        commodity: 'Maize',
        variety: 'Yellow Hybrid',
        market: 'Parvathipuram Mandi',
        minPricePerQuintal: 2080,
        modalPricePerQuintal: 2210,
        maxPricePerQuintal: 2300,
        trend: 'up',
      },
      {
        id: 'm4',
        commodity: 'Cotton (Kapas)',
        variety: 'Medium Staple',
        market: 'Gajapathinagaram Market',
        minPricePerQuintal: 6900,
        modalPricePerQuintal: 7150,
        maxPricePerQuintal: 7380,
        trend: 'down',
      },
      {
        id: 'm5',
        commodity: 'Green Gram (Moong)',
        variety: 'FAQ',
        market: 'Vizianagaram APMC',
        minPricePerQuintal: 7850,
        modalPricePerQuintal: 8200,
        maxPricePerQuintal: 8550,
        trend: 'steady',
      },
    ],
  };
}
