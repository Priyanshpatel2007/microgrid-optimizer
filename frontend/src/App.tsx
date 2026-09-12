import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/common/Navbar';
import { Sidebar, NavPage } from './components/common/Sidebar';
import { OverviewPage } from './pages/OverviewPage';
import { LiveGridPage } from './pages/LiveGridPage';
import { ForecastPage } from './pages/ForecastPage';
import { OptimizationPage } from './pages/OptimizationPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { ScenariosPage } from './pages/ScenariosPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { DemoTourController } from './components/demo/DemoTourController';
import { api } from './services/api';
import {
  MicrogridStatusResponse,
  AssetConfig,
  MicrogridPreset,
  ForecastResponse,
  OptimizationResponse,
  ScenarioDetails,
  ScenarioRunResponse,
  AlertItem,
  DecisionExplanation,
  BaselineComparison
} from './types/microgrid';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<NavPage>('overview');
  const [status, setStatus] = useState<MicrogridStatusResponse | null>(null);
  const [assets, setAssets] = useState<AssetConfig | null>(null);
  const [presets, setPresets] = useState<MicrogridPreset[]>([]);
  const [activePresetId, setActivePresetId] = useState<string>('rajpur_balanced');
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [horizonHours, setHorizonHours] = useState<number>(72);
  const [optimization, setOptimization] = useState<OptimizationResponse | null>(null);
  const [scenarios, setScenarios] = useState<ScenarioDetails[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string>('normal');
  const [scenarioResult, setScenarioResult] = useState<ScenarioRunResponse | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [explanations, setExplanations] = useState<DecisionExplanation[]>([]);
  const [baselines, setBaselines] = useState<BaselineComparison | null>(null);
  const [isDemoActive, setIsDemoActive] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Initial load
  const loadInitialData = useCallback(async () => {
    try {
      const [
        statusRes,
        assetsRes,
        presetsRes,
        forecastRes,
        optRes,
        scenariosRes,
        alertsRes,
        expRes,
        blRes
      ] = await Promise.all([
        api.getStatus(),
        api.getAssets(),
        api.getPresets(),
        api.getForecast(horizonHours),
        api.getLatestOptimization(),
        api.getScenarios(),
        api.getAlerts(),
        api.getExplanations(),
        api.getBaselines()
      ]);

      setStatus(statusRes);
      setAssets(assetsRes);
      setPresets(presetsRes);
      setForecast(forecastRes);
      setOptimization(optRes);
      setScenarios(scenariosRes);
      setAlerts(alertsRes);
      setExplanations(expRes);
      setBaselines(blRes);
    } catch (err) {
      console.error('Failed to load initial microgrid data:', err);
    }
  }, [horizonHours]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Periodic Telemetry Refresh (every 8 seconds)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [statusRes, alertsRes] = await Promise.all([
          api.getStatus(),
          api.getAlerts()
        ]);
        setStatus(statusRes);
        setAlerts(alertsRes);
      } catch (err) {
        // Keep existing telemetry if temporary network hitch
      }
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Handlers
  const handleHorizonChange = async (hours: number) => {
    setHorizonHours(hours);
    try {
      const forecastRes = await api.getForecast(hours);
      setForecast(forecastRes);
    } catch (err) {
      console.error('Failed to update forecast horizon:', err);
    }
  };

  const handleRunOptimization = async (mode: string = 'balanced') => {
    setIsLoading(true);
    try {
      const optRes = await api.runOptimization({
        horizon_hours: horizonHours,
        objective_mode: mode,
        scenario: activeScenarioId
      });
      setOptimization(optRes);
      setBaselines(optRes.baseline_comparison);
      setExplanations(optRes.explanations);

      const statusRes = await api.getStatus();
      setStatus(statusRes);
    } catch (err) {
      console.error('Failed to run optimization:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectScenario = async (scId: string) => {
    setActiveScenarioId(scId);
    setIsLoading(true);
    try {
      const result = await api.runScenario(scId, horizonHours, optimization?.objective_mode || 'balanced');
      setScenarioResult(result);
      setOptimization(result.after_optimization);
      setBaselines(result.after_optimization.baseline_comparison);
      setExplanations(result.after_optimization.explanations);

      const [statusRes, forecastRes, alertsRes] = await Promise.all([
        api.getStatus(),
        api.getForecast(horizonHours),
        api.getAlerts()
      ]);
      setStatus(statusRes);
      setForecast(forecastRes);
      setAlerts(alertsRes);
    } catch (err) {
      console.error('Failed to trigger scenario:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTick = async () => {
    try {
      const res = await api.tickSimulation(15);
      setStatus(res.status);
    } catch (err) {
      console.error('Simulation tick failed:', err);
    }
  };

  const handleReset = async () => {
    try {
      const res = await api.resetSimulation();
      setStatus(res.status);
      setActiveScenarioId('normal');
      setScenarioResult(null);
      await loadInitialData();
    } catch (err) {
      console.error('Reset simulation failed:', err);
    }
  };

  const handleSelectPreset = async (presetId: string) => {
    setActivePresetId(presetId);
    setIsLoading(true);
    try {
      await api.selectPreset(presetId);
      await loadInitialData();
    } catch (err) {
      console.error('Failed to switch preset:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateConfig = async (newConfig: AssetConfig) => {
    setIsLoading(true);
    try {
      const updated = await api.updateConfig(newConfig);
      setAssets(updated);
      await loadInitialData();
    } catch (err) {
      console.error('Failed to update asset config:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-950">
      {/* Persistent Navigation Bar */}
      <Navbar
        status={status}
        onTriggerDemo={() => setIsDemoActive(!isDemoActive)}
        onTick={handleTick}
        onReset={handleReset}
        isDemoActive={isDemoActive}
      />

      {/* Main Workspace Layout */}
      <div className="flex flex-1">
        <Sidebar currentPage={currentPage} onSelectPage={setCurrentPage} />

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {currentPage === 'overview' && (
            <OverviewPage
              status={status}
              optimization={optimization}
              forecast={forecast}
              alerts={alerts}
              explanations={explanations}
              onNavigate={setCurrentPage}
              horizonHours={horizonHours}
              onHorizonChange={handleHorizonChange}
              onTriggerScenario={(scId) => {
                handleSelectScenario(scId);
                setCurrentPage('simulator');
              }}
            />
          )}

          {currentPage === 'live' && (
            <LiveGridPage status={status} assets={assets} />
          )}

          {currentPage === 'forecast' && (
            <ForecastPage
              forecast={forecast}
              horizonHours={horizonHours}
              onHorizonChange={handleHorizonChange}
            />
          )}

          {currentPage === 'optimization' && (
            <OptimizationPage
              optimization={optimization}
              onRunOptimization={handleRunOptimization}
              isLoading={isLoading}
              assets={assets}
            />
          )}

          {currentPage === 'simulator' && (
            <SimulatorPage
              scenarios={scenarios}
              activeScenarioId={activeScenarioId}
              onSelectScenario={handleSelectScenario}
              scenarioResult={scenarioResult}
              isLoading={isLoading}
            />
          )}

          {currentPage === 'digital-twin' && (
            <DigitalTwinPage
              assets={assets}
              flow={status?.power_flow ?? null}
              currentSoc={status?.kpis.battery_soc_pct ?? 65}
            />
          )}

          {currentPage === 'scenarios' && (
            <ScenariosPage baselines={baselines} />
          )}

          {currentPage === 'analytics' && (
            <AnalyticsPage />
          )}

          {currentPage === 'settings' && (
            <SettingsPage
              assets={assets}
              presets={presets}
              activePresetId={activePresetId}
              onSelectPreset={handleSelectPreset}
              onUpdateConfig={handleUpdateConfig}
              isLoading={isLoading}
            />
          )}
        </main>
      </div>

      {/* Flagship Demo Tour Modal Controller */}
      {isDemoActive && (
        <DemoTourController
          onClose={() => setIsDemoActive(false)}
          onNavigate={(page) => setCurrentPage(page)}
          onTriggerStorm={() => handleSelectScenario('storm')}
          onRunOptimization={() => handleRunOptimization('balanced')}
          onResetToNormal={handleReset}
        />
      )}
    </div>
  );
};

export default App;
