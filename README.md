# Microgrid Energy Mix Optimizer for Off-Grid Communities

> **An AI-powered predictive and optimization-driven operating system for virtual off-grid microgrids.**
> Closed-loop architecture: **OBSERVE → PREDICT → OPTIMIZE → DISPATCH → EXPLAIN → SIMULATE → RE-OPTIMIZE**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI_0.141-009688.svg)](https://fastapi.tiangolo.com)
[![SciPy HiGHS](https://img.shields.io/badge/Optimization-SciPy_HiGHS_MILP-00599C.svg)](https://scipy.org)
[![React](https://img.shields.io/badge/Frontend-React_18_Vite_TS-61DAFB.svg)](https://react.dev)
[![TailwindCSS](https://img.shields.io/badge/UI-Tailwind_Dark_Control_Center-38B2AC.svg)](https://tailwindcss.com)

---

## 1. Executive Summary

Off-grid communities—remote villages, island outposts, and agricultural clusters—frequently suffer from power blackouts, exorbitant diesel generator expenditure, and heavy carbon footprints. Standard reactive microgrid controllers operate greedily: they consume renewable energy when available and blindly drain battery storage, leading to sudden, expensive diesel starts when evening demand peaks.

**Microgrid Energy Mix Optimizer** is a production-ready, intelligent control platform that combines physics-informed weather forecasting, mixed-integer linear programming (MILP), and causal explainability into a unified dark control center.

### Core Product Promise
$$\text{Max Renewable Penetration} + \text{Min Operating Cost} + \text{Min CO}_2 \text{ Emissions} + \text{100% Critical Load Reliability}$$

---

## 2. System Architecture

```
                                  ┌────────────────────────────────────────┐
                                  │      Interactive Control Center UI     │
                                  │   (Vite + React + TS + Tailwind CSS)   │
                                  └───────────────────▲────────────────────┘
                                                      │ REST / JSON
                                  ┌───────────────────▼────────────────────┐
                                  │           FastAPI Backend              │
                                  └───────┬───────────┬───────────┬────────┘
                                          │           │           │
                   ┌──────────────────────┴┐          │           └──────────────────────┐
                   ▼                       ▼          ▼                                  ▼
         ┌───────────────────┐   ┌───────────────────┐ ┌───────────────────┐   ┌───────────────────┐
         │ Simulation Engine │   │ Forecasting Engine│ │Optimization Engine│   │Explainability Core│
         │ - Weather physics │   │ - Solar radiation │ │ - MILP formulation│   │ - Causal rule     │
         │ - Load profiles   │   │ - Wind power curve│ │ - SciPy HiGHS     │   │   attribution     │
         │ - Community assets│   │ - Demand forecast │ │ - Multi-objective │   │ - Diesel/CO2 saved│
         │ - Scenarios/Storm │   │ - Uncertainty band│ │ - Safety validator│   │ - Plain English   │
         └───────────────────┘   └───────────────────┘ └───────────────────┘   └───────────────────┘
```

---

## 3. Technology Stack

### Frontend
- **React 18** with **TypeScript**
- **Vite** for sub-second HMR and bundled production builds
- **Tailwind CSS** with custom control-center telemetry colors (`slate-950`, `cyan-400`, `emerald-400`, `amber-400`, `orange-500`)
- **Lucide Icons** for industrial UI clarity
- Custom animated SVG and canvas power flow visualizers

### Backend & Optimization
- **Python 3.13**
- **FastAPI** with **Pydantic v2** schemas and automatic Swagger UI
- **SciPy HiGHS MILP Solver**: Industrial-grade mixed-integer linear program solver running in < 25 milliseconds
- **NumPy & Pandas** for vectorized time-series processing
- **SQLAlchemy** ORM (SQLite default zero-setup + PostgreSQL ready)
- **Pytest** with comprehensive constraint verification test suites

---

## 4. How Forecasting Works

The forecasting service (`app.forecasting.forecast_service`) produces 24, 48, and 72-hour rolling horizon forecasts with **90% confidence bands**:

1. **Solar Photovoltaic Physics**:
   $$P_{\text{solar}}(t) = P_{\text{rated}} \times \left(\frac{G(t)}{1000}\right) \times [1 + \gamma (T_{\text{cell}}(t) - 25)] \times \eta_{\text{inv}}$$
   where $G(t)$ is attenuated by cloud cover and storm intensity, and $\gamma = -0.004/\text{°C}$ is the cell temperature derating coefficient. Night-time generation (19:00–05:00) is strictly 0.0 kW.

2. **Wind Turbine Aerodynamics**:
   $$P_{\text{wind}}(v) = \begin{cases} 0 & v < v_{\text{cut-in}} \text{ or } v \ge v_{\text{cut-out}} \\ P_{\text{rated}} \times \frac{v^3 - v_{\text{cut-in}}^3}{v_{\text{rated}}^3 - v_{\text{cut-in}}^3} & v_{\text{cut-in}} \le v < v_{\text{rated}} \\ P_{\text{rated}} & v_{\text{rated}} \le v < v_{\text{cut-out}} \end{cases}$$
   Cut-in is $3.0\text{ m/s}$, rated is $11.5\text{ m/s}$, and high-wind storm feathering cut-out is $24.0\text{ m/s}$.

3. **Community Demand Synthesis**:
   Diurnal curve with double peak (morning domestic 07:00–09:00 and evening residential 18:00–22:00), coupled with temperature fan/cooling loads and disaggregated into:
   - **Critical (28%)**: Primary health clinics, cold-chain vaccines, RO water filters (100% SLA)
   - **Important (48%)**: Homes, school, streetlights
   - **Flexible (24%)**: EV tuk-tuk depot, agricultural pumping (Demand Response shiftable)

---

## 5. Mathematical Optimization Formulation

The core dispatch problem is formulated as a Mixed-Integer Linear Program (MILP) solved using the HiGHS backend:

### Decision Variables for each hour $t \in [0, T-1]$:
- $P_{\text{solar}}[t] \ge 0$: Solar power dispatched (kW)
- $P_{\text{wind}}[t] \ge 0$: Wind power dispatched (kW)
- $P_{\text{ch}}[t] \ge 0$: Battery charging power (kW)
- $P_{\text{dis}}[t] \ge 0$: Battery discharging power (kW)
- $P_{\text{diesel}}[t] \ge 0$: Diesel generator generation (kW)
- $u_{\text{diesel}}[t] \in \{0, 1\}$: Binary generator commitment
- $\text{SOC}[t] \in [\text{SOC}_{\text{min}}, \text{SOC}_{\text{max}}]$: Battery state of charge
- $P_{\text{uns\_crit}}[t], P_{\text{uns\_flex}}[t] \ge 0$: Unserved energy slacks
- $s_{\text{res}}[t] \ge 0$: Battery reserve violation slack
- $P_{\text{shift}}[t]$: Flexible load shift under Demand Response

### Constraints:
1. **Power Balance**:
   $$P_{\text{solar}}[t] + P_{\text{wind}}[t] + P_{\text{dis}}[t] + P_{\text{diesel}}[t] + P_{\text{unserved}}[t] = P_{\text{demand}}[t] + P_{\text{shift}}[t] + P_{\text{ch}}[t]$$
2. **Renewable Physical Limits**:
   $$0 \le P_{\text{solar}}[t] \le P_{\text{solar\_avail}}[t], \quad 0 \le P_{\text{wind}}[t] \le P_{\text{wind\_avail}}[t]$$
3. **Battery Energy Dynamics**:
   $$\text{SOC}[t] = \text{SOC}[t-1] + \frac{\eta_{\text{ch}} P_{\text{ch}}[t] \Delta t}{E_{\text{cap}}} - \frac{P_{\text{dis}}[t] \Delta t}{\eta_{\text{dis}} E_{\text{cap}}}$$
4. **Diesel Operating Envelope**:
   $$P_{\text{diesel\_min}} \cdot u_{\text{diesel}}[t] \le P_{\text{diesel}}[t] \le P_{\text{diesel\_max}} \cdot u_{\text{diesel}}[t]$$
5. **Emergency Reserve Floor**:
   $$\text{SOC}[t] + s_{\text{res}}[t] \ge \text{SOC}_{\text{reserve}}$$
6. **Flexible Load Shift Balance**: $\sum_{t=0}^{T-1} P_{\text{shift}}[t] = 0$.

### Multi-Objective Function:
$$\min \sum_{t=0}^{T-1} \Big( C_{\text{fuel}} \cdot \text{Fuel}(P_{\text{diesel}}[t]) + \lambda_{\text{CO2}} \cdot \text{CO2}(P_{\text{diesel}}[t]) + M_{\text{crit}} P_{\text{uns\_crit}}[t] + M_{\text{res}} s_{\text{res}}[t] + C_{\text{deg}}(P_{\text{ch}} + P_{\text{dis}}) \Big)$$

---

## 6. Pre-Configured Off-Grid Communities

The platform comes with 5 real-world presets:
1. **Rajpur Off-Grid Community** (Balanced 500kW Solar, 250kW Wind, 1.2MWh Battery, 300kW Diesel).
2. **Sundarbans Eco Community** (Solar PV 800kW, 2.2MWh Battery, high humidity).
3. **Ladakh Highland Microgrid** (Wind-heavy 650kW, 350kW Solar, high altitude cold heating loads).
4. **Andaman Isolated Outpost** (Strict fuel rationing, diesel at ₹145/L, high battery cycling).
5. **Industrial Ag Eco-Cluster** (750kW Solar, flexible daytime grain milling and night pumping).

---

## 7. What-If Stress Scenarios

1. **Normal Day**: Baseline seasonal operation.
2. **Cloudy Weather**: Solar reduced by 55%.
3. **Monsoon Storm (Flagship Demo)**: Solar slashed by 70%, wind down 40%, demand up 12%.
4. **Demand Spike**: Community cooling & pumping load surges +30%.
5. **Fuel Shock**: Diesel price doubles to ₹185/L.
6. **Low Battery**: Starting SOC at critical 18%.
7. **Low Wind**: Wind doldrums (-75%).
8. **Solar Inverter Trip**: Sudden 80% loss in solar farm export.

---

## 8. Strategy Benchmarking

| Metric | Diesel-Heavy Baserun | Reactive Heuristic | AI Predictive Optimizer | Savings / Gain |
| :--- | :--- | :--- | :--- | :--- |
| **Operating Cost** | ₹34,200 | ₹14,850 | **₹9,420** | **▼ 36.6% savings** |
| **Diesel Fuel** | 350.0 L | 148.2 L | **64.0 L** | **▼ 84.2 L saved** |
| **CO2 Emissions** | 938 kg | 397 kg | **171 kg** | **▼ 56.9% cleaner** |
| **Renewable Utilization**| 48.2% | 88.5% | **94.8%** | **▲ 6.3% clean boost** |
| **Critical Load SLA** | 100% | 100% | **100%** | **Zero Blackouts** |

---

## 9. Quickstart Guide (Local Development)

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### One-Command Startup (Windows)
Double-click `start.bat` or run in PowerShell:
```powershell
.\start.ps1
```

### Manual Step-by-Step Setup

#### 1. Backend Setup
```bash
cd backend
python -m venv .venv

# Windows activation
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run test suite
python -m pytest tests -v

# Start FastAPI server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be live at: `http://localhost:8000/docs`

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Access the Control Center at: `http://localhost:5173`

---

## 10. Docker Deployment

Launch PostgreSQL, FastAPI, and Nginx in containerized isolation:
```bash
docker-compose up --build -d
```
- Frontend UI: `http://localhost:3000`
- Backend Swagger: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432`

---

## 11. Judge Demonstration Tour

Click the glowing **`⚡ JUDGE DEMO TOUR`** button in the top navigation bar to experience the guided 9-step walkthrough:

1. **Normal Baseline**: Observe 80% renewable share, battery charging, diesel OFF.
2. **Forecast Lookahead**: Inspect 72h forecast identifying upcoming renewable deficit.
3. **Trigger Storm**: Solar plunges 70%, wind drops 40%, domestic load surges.
4. **Real-Time Alerts**: Control center flags critical battery reserve alert.
5. **MILP Solve**: HiGHS solver recalculates 72h setpoints in 18 ms.
6. **Coordinated Dispatch**: Battery smoothly discharges down to reserve floor; diesel fires only at optimal envelope.
7. **Benchmark Ledger**: Review verified delta savings (84 L diesel saved, 220+ kg CO2 avoided).
8. **Causal Explainability**: Inspect plain-English reasoning generated directly from mathematical binding constraints.
9. **Digital Twin**: Click any turbine, inverter, or hospital load to inspect physical telemetry.

---

## 12. Verification & Safety Checks

The platform includes an automated constraint validation engine (`app.optimization.safety_validator`) that checks every single hourly dispatch before rendering:
- Power balance conservation: $\sum \text{Supply} = \sum \text{Demand}$
- Battery bounds: $0.15 \le \text{SOC} \le 0.95$
- Renewable upper bounds: Solar $\le$ Available, Wind $\le$ Available
- Diesel limits: $P_{\text{diesel}} \le P_{\text{diesel\_max}}$
- Zero critical load unserved guarantee: $P_{\text{uns\_crit}} = 0.0\text{ kW}$

To execute test verification:
```bash
cd backend
.venv\Scripts\python.exe -m pytest tests -v
```

---

## 13. License
MIT License. Developed for the Virtual Off-Grid Community Hackathon.
