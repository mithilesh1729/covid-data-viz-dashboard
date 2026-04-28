"""
Trends API — time-series data with 7-day rolling averages.
"""

from fastapi import APIRouter, Query
from services.data_service import filter_df

router = APIRouter(prefix="/api/trends", tags=["Trends"])


@router.get("")
def get_trends(
    country: str = Query("USA", description="ISO Alpha-3 code"),
    start: str = Query(None, description="Start date (YYYY-MM-DD)"),
    end: str = Query(None, description="End date (YYYY-MM-DD)"),
):
    """
    Return daily new_cases, new_deaths and their 7-day rolling averages
    for a single country.
    """
    df = filter_df(iso_code=country, start_date=start, end_date=end)

    if df.empty:
        return {"country": country, "data": []}

    location = df["location"].iloc[0]

    records = df[
        ["date", "new_cases", "new_deaths",
         "new_cases_7day_avg", "new_deaths_7day_avg"]
    ].copy()
    records["date"] = records["date"].dt.strftime("%Y-%m-%d")

    return {
        "country": location,
        "iso_code": country,
        "data": records.to_dict(orient="records"),
    }
