"""
Confidence Interval API — mean ± 95% CI across countries in a continent.
"""

import numpy as np
from scipy import stats
from fastapi import APIRouter, Query
from services.data_service import filter_df

router = APIRouter(prefix="/api/confidence", tags=["Confidence"])


@router.get("")
def get_confidence_bands(
    continent: str = Query("Asia", description="Continent name"),
    metric: str = Query("new_cases_per_million", description="Metric column"),
    start: str = Query(None),
    end: str = Query(None),
):
    """
    For every date, compute the mean and 95% confidence interval of ``metric``
    across all countries in the given continent.
    """
    df = filter_df(continent=continent, start_date=start, end_date=end)

    if df.empty:
        return {"continent": continent, "metric": metric, "data": []}

    # Group by date across all countries in the continent
    grouped = df.groupby("date")[metric]

    records = []
    for date, group in grouped:
        values = group.dropna().values
        if len(values) < 3:
            continue

        mean = float(np.mean(values))
        sem = float(stats.sem(values))
        n = len(values)

        # 95% CI using t-distribution
        if sem > 0:
            ci = stats.t.interval(0.95, df=n - 1, loc=mean, scale=sem)
            ci_lower = max(0, float(ci[0]))
            ci_upper = float(ci[1])
        else:
            ci_lower = mean
            ci_upper = mean

        records.append({
            "date": date.strftime("%Y-%m-%d"),
            "mean": round(mean, 2),
            "ci_lower": round(ci_lower, 2),
            "ci_upper": round(ci_upper, 2),
            "n_countries": n,
        })

    return {
        "continent": continent,
        "metric": metric,
        "data": records,
    }
