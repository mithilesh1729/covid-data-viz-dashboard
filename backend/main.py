"""
COVID-19 Data Visualization Dashboard — FastAPI Backend

Run with:
    cd backend
    uvicorn main:app --reload --port 8000
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from services.data_service import load_data
from routes.trends import router as trends_router
from routes.distributions import router as distributions_router
from routes.geo import router as geo_router
from routes.confidence import router as confidence_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load dataset into memory on startup."""
    load_data()
    yield


app = FastAPI(
    title="COVID-19 Dashboard API",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ──────────────────────────────────────────────────────────────────
app.include_router(trends_router)
app.include_router(distributions_router)
app.include_router(geo_router)
app.include_router(confidence_router)


@app.get("/")
def root():
    return {"message": "COVID-19 Dashboard API is running"}
