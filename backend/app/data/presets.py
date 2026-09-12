from typing import Dict, List
from app.schemas.api_schemas import AssetConfig, MicrogridPreset, ScenarioDetails

PRESETS: Dict[str, MicrogridPreset] = {
    "rajpur_balanced": MicrogridPreset(
        id="rajpur_balanced",
        name="Rajpur Off-Grid Community",
        description="Balanced hybrid solar-wind microgrid powering 450 rural households, health sub-center, primary school, and water purification station.",
        location="Madhya Pradesh, India",
        assets=AssetConfig(
            solar_capacity_kw=500.0,
            wind_capacity_kw=250.0,
            battery_capacity_kwh=1200.0,
            battery_max_charge_kw=400.0,
            battery_max_discharge_kw=400.0,
            battery_min_soc=0.15,
            battery_max_soc=0.95,
            battery_reserve_soc=0.25,
            diesel_capacity_kw=300.0,
            diesel_min_load_kw=60.0,
            diesel_fuel_price_per_liter=92.50,
            diesel_emissions_factor=2.68,
            diesel_kwh_per_liter=3.3,
            community_demand_scale=1.0
        ),
        community_size_households=450,
        critical_facilities=[
            "Rajpur Primary Health Center & Cold Chain",
            "Solar Borewell & RO Filtration Plant",
            "Emergency Cellular & VHF Tower"
        ]
    ),
    "sundarbans_solar": MicrogridPreset(
        id="sundarbans_solar",
        name="Sundarbans Eco Community",
        description="Island cluster in coastal mangrove delta heavily reliant on solar PV and large battery storage with minimal wind resources.",
        location="West Bengal, India",
        assets=AssetConfig(
            solar_capacity_kw=800.0,
            wind_capacity_kw=80.0,
            battery_capacity_kwh=2200.0,
            battery_max_charge_kw=600.0,
            battery_max_discharge_kw=600.0,
            battery_min_soc=0.15,
            battery_max_soc=0.95,
            battery_reserve_soc=0.30,
            diesel_capacity_kw=250.0,
            diesel_min_load_kw=50.0,
            diesel_fuel_price_per_liter=98.00,
            diesel_emissions_factor=2.68,
            diesel_kwh_per_liter=3.2,
            community_demand_scale=1.1
        ),
        community_size_households=600,
        critical_facilities=[
            "Delta Maternity Clinic & Serum Storage",
            "Cyclone Shelter Emergency Bus",
            "River Navigation Beacon System"
        ]
    ),
    "ladakh_wind": MicrogridPreset(
        id="ladakh_wind",
        name="Ladakh Highland Microgrid",
        description="High-altitude Himalayan settlement with intense high-velocity mountain wind streams and elevated heating loads.",
        location="Ladakh UT, India",
        assets=AssetConfig(
            solar_capacity_kw=350.0,
            wind_capacity_kw=650.0,
            battery_capacity_kwh=1500.0,
            battery_max_charge_kw=450.0,
            battery_max_discharge_kw=450.0,
            battery_min_soc=0.20,
            battery_max_soc=0.95,
            battery_reserve_soc=0.35,
            diesel_capacity_kw=350.0,
            diesel_min_load_kw=70.0,
            diesel_fuel_price_per_liter=115.00,  # Elevated logistics cost
            diesel_emissions_factor=2.68,
            diesel_kwh_per_liter=3.1,
            community_demand_scale=1.15
        ),
        community_size_households=380,
        critical_facilities=[
            "High Altitude Defense & Border Health Camp",
            "District Telecom Satellite Transceiver",
            "Geothermal Circulation Heaters"
        ]
    ),
    "island_fuel_constrained": MicrogridPreset(
        id="island_fuel_constrained",
        name="Andaman Isolated Outpost",
        description="Remote island with maritime supply friction; diesel is extremely expensive and strictly rationed for emergencies.",
        location="Andaman & Nicobar, India",
        assets=AssetConfig(
            solar_capacity_kw=600.0,
            wind_capacity_kw=300.0,
            battery_capacity_kwh=1800.0,
            battery_max_charge_kw=500.0,
            battery_max_discharge_kw=500.0,
            battery_min_soc=0.15,
            battery_max_soc=0.95,
            battery_reserve_soc=0.30,
            diesel_capacity_kw=200.0,
            diesel_min_load_kw=40.0,
            diesel_fuel_price_per_liter=145.00,  # High barge delivery tariff
            diesel_emissions_factor=2.68,
            diesel_kwh_per_liter=3.4,
            community_demand_scale=0.9
        ),
        community_size_households=320,
        critical_facilities=[
            "Island Desalination Plant",
            "Fisheries Cold Chain & Coastguard Radio",
            "Cottage Hospital Intensive Care"
        ]
    ),
    "agro_cluster": MicrogridPreset(
        id="agro_cluster",
        name="Industrial Ag Eco-Cluster",
        description="Agricultural cooperative featuring solar cold storage, heavy daytime grain milling, and flexible night-time irrigation pumping.",
        location="Punjab, India",
        assets=AssetConfig(
            solar_capacity_kw=750.0,
            wind_capacity_kw=200.0,
            battery_capacity_kwh=1600.0,
            battery_max_charge_kw=500.0,
            battery_max_discharge_kw=500.0,
            battery_min_soc=0.15,
            battery_max_soc=0.95,
            battery_reserve_soc=0.20,
            diesel_capacity_kw=400.0,
            diesel_min_load_kw=80.0,
            diesel_fuel_price_per_liter=91.00,
            diesel_emissions_factor=2.68,
            diesel_kwh_per_liter=3.3,
            community_demand_scale=1.35
        ),
        community_size_households=550,
        critical_facilities=[
            "Farmer Produce Deep Freeze Hub",
            "Agri-Biotech Testing Laboratory",
            "Central Community Lifeline Microgrid Hub"
        ]
    )
}

SCENARIOS: Dict[str, ScenarioDetails] = {
    "normal": ScenarioDetails(
        id="normal",
        name="Normal Operating Day",
        badge="BASELINE",
        description="Standard seasonal conditions with standard diurnal solar radiation, moderate wind variation, and expected domestic/commercial demand cycles.",
        solar_modifier_pct=0.0,
        wind_modifier_pct=0.0,
        demand_modifier_pct=0.0,
        fuel_price_modifier_pct=0.0,
        initial_soc_override=None,
        icon="Sun"
    ),
    "cloudy": ScenarioDetails(
        id="cloudy",
        name="Cloudy Weather",
        badge="SOLAR DEFICIT",
        description="Persistent dense overcast cloud cover dampening solar irradiance by 55%, increasing dependence on wind and early battery discharge.",
        solar_modifier_pct=-55.0,
        wind_modifier_pct=5.0,
        demand_modifier_pct=2.0,
        fuel_price_modifier_pct=0.0,
        initial_soc_override=None,
        icon="Cloud"
    ),
    "storm": ScenarioDetails(
        id="storm",
        name="Monsoon Storm Event",
        badge="FLAGSHIP TEST",
        description="Severe tropical storm front: solar slashed by 70%, turbulent cut-out risks lowering wind by 40%, and community domestic demand surging 12%.",
        solar_modifier_pct=-70.0,
        wind_modifier_pct=-40.0,
        demand_modifier_pct=12.0,
        fuel_price_modifier_pct=0.0,
        initial_soc_override=None,
        icon="CloudLightning"
    ),
    "demand_spike": ScenarioDetails(
        id="demand_spike",
        name="Community Demand Spike",
        badge="STRESS TEST",
        description="Simultaneous heatwave and local festive gathering elevating refrigeration, cooling, and water pumping demand by 30% above forecast.",
        solar_modifier_pct=5.0,
        wind_modifier_pct=0.0,
        demand_modifier_pct=30.0,
        fuel_price_modifier_pct=0.0,
        initial_soc_override=None,
        icon="TrendingUp"
    ),
    "high_fuel_cost": ScenarioDetails(
        id="high_fuel_cost",
        name="Fuel Supply Shock",
        badge="ECONOMIC STRESS",
        description="Logistical disruption doubles diesel fuel price to +100% (₹185/L), forcing the optimizer to maximize battery cycling and renewable capture.",
        solar_modifier_pct=0.0,
        wind_modifier_pct=0.0,
        demand_modifier_pct=0.0,
        fuel_price_modifier_pct=100.0,
        initial_soc_override=None,
        icon="Fuel"
    ),
    "low_battery": ScenarioDetails(
        id="low_battery",
        name="Low Battery Initialization",
        badge="RESERVE RISK",
        description="Microgrid starts cycle with battery depleted down to 18% SOC (below safe reserve), requiring urgent strategic pre-charging.",
        solar_modifier_pct=0.0,
        wind_modifier_pct=0.0,
        demand_modifier_pct=0.0,
        fuel_price_modifier_pct=0.0,
        initial_soc_override=0.18,
        icon="BatteryWarning"
    ),
    "low_wind": ScenarioDetails(
        id="low_wind",
        name="Wind Stagnation (Doldrums)",
        badge="RESOURCE CALM",
        description="Atmospheric calm stalls wind generation by -75% throughout the evening peak, testing battery reserve capacity.",
        solar_modifier_pct=5.0,
        wind_modifier_pct=-75.0,
        demand_modifier_pct=0.0,
        fuel_price_modifier_pct=0.0,
        initial_soc_override=None,
        icon="Wind"
    ),
    "solar_failure": ScenarioDetails(
        id="solar_failure",
        name="Solar Inverter Trip",
        badge="ASSET OUTAGE",
        description="Inverter tripping event causes an unplanned 80% loss in solar farm export capacity during peak afternoon generation hours.",
        solar_modifier_pct=-80.0,
        wind_modifier_pct=0.0,
        demand_modifier_pct=0.0,
        fuel_price_modifier_pct=0.0,
        initial_soc_override=None,
        icon="AlertTriangle"
    )
}
