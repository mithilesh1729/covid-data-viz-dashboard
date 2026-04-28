# COVID-19 Data Visualization Dashboard

An interactive, full-stack COVID-19 analytics dashboard built with **FastAPI** (Python) and **React** (Vite), featuring 5 key visualization types powered by real-world data from the Our World in Data (OWID) dataset.

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+** with pip
- **Node.js 18+** with npm

### 1. Start the Backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

> The first API request will load the 94MB dataset (~402K rows, 243 countries) into memory. This takes ~10 seconds.

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 📊 Visualizations

| # | Type | Library | Description |
|---|------|---------|-------------|
| 1 | **Trend Line Chart** | Recharts | Raw daily cases (faded) + 7-day rolling average (bold). Includes date brush for zooming. |
| 2 | **Choropleth Map** | D3.js | World heatmap colored by **cases per 100K population** (not raw totals). Interactive tooltips. |
| 3 | **Histogram** | Recharts | Frequency distribution of rates (cases/deaths per million) across 225+ countries. |
| 4 | **Box Plot** | Custom SVG | Q1/median/Q3/whiskers/outliers grouped by continent. Shows IQR and 1.5×IQR fences. |
| 5 | **Confidence Band** | Recharts | Mean ± 95% CI (t-distribution) of new cases per million across countries in a continent. |

---

## 🏗 Architecture

```
Frontend (React + Vite)        Backend (FastAPI)
   :5173                           :8000
┌──────────────┐   JSON API    ┌──────────────────┐
│ Recharts     │◄─────────────►│ /api/trends      │
│ D3.js        │               │ /api/distributions│
│ Axios        │               │ /api/geo          │
│ TopoJSON     │               │ /api/confidence   │
└──────────────┘               └─────────┬────────┘
                                         │
                               ┌─────────▼────────┐
                               │ OWID COVID CSV    │
                               │ (402K rows)       │
                               └──────────────────┘
```

---

## 🎨 Design

- **Dark mode** with glassmorphism card panels
- **Gradient accents** (cyan → purple)
- **Inter** font (Google Fonts)
- **Responsive** — collapses to single-column on mobile
- **Micro-animations** — fade-in on mount, hover lifts, pulse indicators

---

## 📁 Project Structure

```
DV_Project/
├── backend/
│   ├── main.py                  # FastAPI app + CORS
│   ├── services/data_service.py # Data loading & cleaning
│   ├── routes/                  # API endpoints
│   │   ├── trends.py
│   │   ├── distributions.py
│   │   ├── geo.py
│   │   └── confidence.py
│   ├── data/owid-covid-data.csv # 94MB OWID dataset
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main dashboard layout
│   │   ├── index.css            # Design system
│   │   ├── api/client.js        # Axios API wrapper
│   │   ├── hooks/useCovidData.js
│   │   ├── utils/formatters.js
│   │   └── components/          # All visualization components
│   └── public/world-110m.json   # TopoJSON world map
│
└── README.md
```

---

## 📝 Data Source

**Our World in Data (OWID)** COVID-19 dataset  
- 402,910 rows × 67 columns  
- 243 countries/regions  
- Date range: Jan 2020 – Jun 2024  
- Source: https://github.com/owid/covid-19-data
