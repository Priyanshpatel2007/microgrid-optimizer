import {
  MicrogridStatusResponse,
  AssetConfig,
  MicrogridPreset,
  ForecastResponse,
  OptimizationResponse,
  BaselineComparison,
  ScenarioDetails,
  ScenarioRunResponse,
  AlertItem,
  DecisionExplanation
} from '../types/microgrid';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      const errorBody = await res.text();
      throw new Error(`HTTP ${res.status}: ${errorBody || res.statusText}`);
    }

    return await res.json();
  } catch (err: any) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Microgrid
  getStatus: () => fetchJson<MicrogridStatusResponse>('/microgrid/status'),
  getAssets: () => fetchJson<AssetConfig>('/microgrid/assets'),
  getPresets: () => fetchJson<MicrogridPreset[]>('/microgrid/presets'),
  selectPreset: (presetId: string) => 
    fetchJson<{ message: string; status: MicrogridStatusResponse }>('/microgrid/select-preset', {
      method: 'POST',
      body: JSON.stringify({ preset_id: presetId }),
    }),
  updateConfig: (config: AssetConfig) =>
    fetchJson<AssetConfig>('/microgrid/config', {
      method: 'POST',
      body: JSON.stringify(config),
    }),

  // Forecast
  getForecast: (hours: number = 72) => 
    fetchJson<ForecastResponse>(`/forecast?hours=${hours}`),

  // Optimization
  getLatestOptimization: () => 
    fetchJson<OptimizationResponse>('/optimization/latest'),
  runOptimization: (params: {
    horizon_hours?: number;
    objective_mode?: string;
    scenario?: string;
    demand_response_enabled?: boolean;
    initial_soc?: number;
    custom_assets?: AssetConfig;
  }) =>
    fetchJson<OptimizationResponse>('/optimization/run', {
      method: 'POST',
      body: JSON.stringify(params),
    }),
  getBaselines: () => fetchJson<BaselineComparison>('/optimization/baselines'),

  // Scenarios
  getScenarios: () => fetchJson<ScenarioDetails[]>('/scenarios'),
  runScenario: (scenarioId: string, horizonHours: number = 72, objectiveMode: string = 'balanced') =>
    fetchJson<ScenarioRunResponse>('/scenarios/run', {
      method: 'POST',
      body: JSON.stringify({
        scenario_id: scenarioId,
        horizon_hours: horizonHours,
        objective_mode: objectiveMode,
      }),
    }),

  // Simulation
  tickSimulation: (minutes: number = 15) =>
    fetchJson<{ message: string; status: MicrogridStatusResponse }>('/simulation/tick', {
      method: 'POST',
      body: JSON.stringify({ minutes }),
    }),
  resetSimulation: () =>
    fetchJson<{ message: string; status: MicrogridStatusResponse }>('/simulation/reset', {
      method: 'POST',
    }),

  // Analytics & Alerts
  getAlerts: () => fetchJson<AlertItem[]>('/alerts'),
  getExplanations: () => fetchJson<DecisionExplanation[]>('/explanations'),
  getAnalytics: () => fetchJson<any>('/analytics'),
};
