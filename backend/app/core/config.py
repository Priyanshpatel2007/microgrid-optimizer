from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")

    PROJECT_NAME: str = "Microgrid Energy Mix Optimizer"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = "sqlite:///./microgrid.db"
    DEBUG: bool = True
    
    # Microgrid default parameters
    DEFAULT_PRESET_ID: str = "rajpur_balanced"
    DEFAULT_HORIZON_HOURS: int = 72
    TIME_STEP_HOURS: float = 1.0
    
    # Financial & Emissions Defaults
    DEFAULT_DIESEL_PRICE_PER_LITER: float = 92.50  # INR per liter
    DEFAULT_DIESEL_EMISSIONS_FACTOR: float = 2.68  # kg CO2 / liter diesel
    DEFAULT_DIESEL_EFFICIENCY_KWH_PER_LITER: float = 3.3  # kWh generated per liter of diesel

settings = Settings()
