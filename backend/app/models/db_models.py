from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class Microgrid(Base):
    __tablename__ = "microgrids"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(String(255), nullable=True)
    location = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    assets = relationship("Asset", back_populates="microgrid", cascade="all, delete-orphan")
    optimization_runs = relationship("OptimizationRun", back_populates="microgrid")
    alerts = relationship("Alert", back_populates="microgrid")

class Asset(Base):
    __tablename__ = "assets"

    id = Column(String(50), primary_key=True, index=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    asset_type = Column(String(50), nullable=False)  # solar, wind, battery, diesel, load
    name = Column(String(100), nullable=False)
    capacity_kw = Column(Float, nullable=False)
    efficiency = Column(Float, default=1.0)
    parameters = Column(JSON, default=dict)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    microgrid = relationship("Microgrid", back_populates="assets")

class WeatherObservation(Base):
    __tablename__ = "weather_observations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    timestamp = Column(DateTime, nullable=False, index=True)
    solar_irradiance_wm2 = Column(Float, default=0.0)
    temperature_c = Column(Float, default=25.0)
    cloud_cover_percent = Column(Float, default=0.0)
    wind_speed_ms = Column(Float, default=0.0)
    precipitation_mm = Column(Float, default=0.0)
    storm_intensity = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utc_now)

class DemandObservation(Base):
    __tablename__ = "demand_observations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    timestamp = Column(DateTime, nullable=False, index=True)
    total_demand_kw = Column(Float, nullable=False)
    critical_demand_kw = Column(Float, nullable=False)
    important_demand_kw = Column(Float, nullable=False)
    flexible_demand_kw = Column(Float, nullable=False)
    created_at = Column(DateTime, default=utc_now)

class GenerationObservation(Base):
    __tablename__ = "generation_observations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    timestamp = Column(DateTime, nullable=False, index=True)
    solar_kw = Column(Float, default=0.0)
    wind_kw = Column(Float, default=0.0)
    diesel_kw = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utc_now)

class BatteryState(Base):
    __tablename__ = "battery_states"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    timestamp = Column(DateTime, nullable=False, index=True)
    soc = Column(Float, nullable=False)  # 0.0 to 1.0
    charge_power_kw = Column(Float, default=0.0)
    discharge_power_kw = Column(Float, default=0.0)
    temperature_c = Column(Float, default=25.0)
    health_soh = Column(Float, default=1.0)
    created_at = Column(DateTime, default=utc_now)

class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(String(50), primary_key=True, index=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    generated_at = Column(DateTime, default=utc_now, index=True)
    horizon_hours = Column(Integer, nullable=False)
    data = Column(JSON, nullable=False)  # Array of hourly points with confidence intervals

class OptimizationRun(Base):
    __tablename__ = "optimization_runs"

    id = Column(String(50), primary_key=True, index=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    created_at = Column(DateTime, default=utc_now, index=True)
    horizon_hours = Column(Integer, nullable=False)
    objective_mode = Column(String(50), default="balanced")  # cost, balanced, carbon, reliability
    status = Column(String(50), nullable=False)  # optimal, feasible, infeasible, failed
    solve_time_ms = Column(Float, default=0.0)
    total_cost_inr = Column(Float, default=0.0)
    total_co2_kg = Column(Float, default=0.0)
    diesel_liters = Column(Float, default=0.0)
    renewable_utilization = Column(Float, default=0.0)
    reliability_pct = Column(Float, default=100.0)
    unserved_energy_kwh = Column(Float, default=0.0)
    min_battery_soc = Column(Float, default=0.0)
    summary_metrics = Column(JSON, default=dict)

    microgrid = relationship("Microgrid", back_populates="optimization_runs")
    dispatches = relationship("DispatchSchedule", back_populates="optimization_run", cascade="all, delete-orphan")

class DispatchSchedule(Base):
    __tablename__ = "dispatch_schedules"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    optimization_run_id = Column(String(50), ForeignKey("optimization_runs.id"), nullable=False)
    hour_step = Column(Integer, nullable=False)
    timestamp = Column(DateTime, nullable=False)
    solar_kw = Column(Float, default=0.0)
    wind_kw = Column(Float, default=0.0)
    battery_charge_kw = Column(Float, default=0.0)
    battery_discharge_kw = Column(Float, default=0.0)
    battery_soc = Column(Float, default=0.0)
    diesel_kw = Column(Float, default=0.0)
    demand_kw = Column(Float, default=0.0)
    unserved_kw = Column(Float, default=0.0)
    cost_step_inr = Column(Float, default=0.0)
    co2_step_kg = Column(Float, default=0.0)

    optimization_run = relationship("OptimizationRun", back_populates="dispatches")

class Scenario(Base):
    __tablename__ = "scenarios"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    solar_multiplier = Column(Float, default=1.0)
    wind_multiplier = Column(Float, default=1.0)
    demand_multiplier = Column(Float, default=1.0)
    fuel_price_multiplier = Column(Float, default=1.0)
    initial_soc_override = Column(Float, nullable=True)
    active = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

class ScenarioRun(Base):
    __tablename__ = "scenario_runs"

    id = Column(String(50), primary_key=True, index=True)
    scenario_id = Column(String(50), ForeignKey("scenarios.id"), nullable=False)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    timestamp = Column(DateTime, default=utc_now)
    baseline_metrics = Column(JSON, default=dict)
    reactive_metrics = Column(JSON, default=dict)
    optimized_metrics = Column(JSON, default=dict)
    delta_metrics = Column(JSON, default=dict)

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String(50), primary_key=True, index=True)
    microgrid_id = Column(String(50), ForeignKey("microgrids.id"), nullable=False)
    timestamp = Column(DateTime, default=utc_now, index=True)
    severity = Column(String(20), nullable=False)  # info, warning, critical, success
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    recommended_action = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)

    microgrid = relationship("Microgrid", back_populates="alerts")

class SystemEvent(Base):
    __tablename__ = "system_events"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime, default=utc_now, index=True)
    event_type = Column(String(50), nullable=False)  # OPTIMIZATION, WEATHER_CHANGE, SCENARIO_TRIGGERED, DISPATCH_UPDATE
    details = Column(JSON, default=dict)
