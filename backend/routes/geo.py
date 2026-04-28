"""
Geo API — per-country aggregated data for the choropleth map.
"""

from fastapi import APIRouter, Query
from services.data_service import latest_per_country, get_countries, get_continents

router = APIRouter(prefix="/api/geo", tags=["Geo"])


@router.get("")
def get_geo_data(
    date: str = Query(None, description="Snapshot date (YYYY-MM-DD). Defaults to latest."),
):
    """
    Return the latest (or date-specific) per-country snapshot
    with cases/deaths per 100k for the choropleth.
    """
    df = latest_per_country(date=date)

    cols = [
        "iso_code", "location", "continent",
        "total_cases", "total_deaths",
        "total_cases_per_100k", "total_deaths_per_100k",
        "total_cases_per_million", "total_deaths_per_million",
        "population", "date",
    ]
    cols = [c for c in cols if c in df.columns]
    out = df[cols].copy()
    out["date"] = out["date"].dt.strftime("%Y-%m-%d")

    return out.to_dict(orient="records")


@router.get("/summary")
def get_summary():
    """
    Global KPI summary: total cases, total deaths, countries tracked.
    """
    df = latest_per_country()
    return {
        "total_cases": int(df["total_cases"].sum()),
        "total_deaths": int(df["total_deaths"].sum()),
        "countries_tracked": int(df["iso_code"].nunique()),
        "total_population": int(df["population"].sum()),
    }


@router.get("/countries")
def list_countries():
    return get_countries()


@router.get("/continents")
def list_continents():
    return get_continents()
