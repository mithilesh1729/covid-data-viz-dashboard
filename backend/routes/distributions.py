"""
Distributions API — histogram bins and box-plot statistics.
"""

import numpy as np
from fastapi import APIRouter, Query
from services.data_service import load_data, latest_per_country

router = APIRouter(prefix="/api/distributions", tags=["Distributions"])


# ── Histogram ───────────────────────────────────────────────────────────────

@router.get("/histogram")
def get_histogram(
    metric: str = Query(
        "total_cases_per_million",
        description="Column name to build the histogram from",
    ),
    bins: int = Query(30, ge=5, le=100),
):
    """
    Compute histogram bins for the latest per-country snapshot of ``metric``.
    """
    df = latest_per_country()

    if metric not in df.columns:
        return {"error": f"Unknown metric: {metric}"}

    values = df[metric].dropna()
    values = values[values > 0]  # drop zeros for cleaner distribution

    counts, edges = np.histogram(values, bins=bins)

    histogram_data = []
    for i in range(len(counts)):
        histogram_data.append({
            "bin_start": round(float(edges[i]), 2),
            "bin_end": round(float(edges[i + 1]), 2),
            "count": int(counts[i]),
            "label": f"{edges[i]:,.0f}–{edges[i+1]:,.0f}",
        })

    return {
        "metric": metric,
        "total_countries": int(len(values)),
        "data": histogram_data,
    }


# ── Box Plot ────────────────────────────────────────────────────────────────

@router.get("/boxplot")
def get_boxplot(
    metric: str = Query(
        "total_cases_per_million",
        description="Column to compute box-plot stats for",
    ),
    group_by: str = Query("continent", description="Grouping column"),
):
    """
    Return box-plot statistics (Q1, median, Q3, whiskers, outliers)
    grouped by ``group_by``.
    """
    df = latest_per_country()

    if metric not in df.columns or group_by not in df.columns:
        return {"error": "Unknown metric or group_by column"}

    df = df.dropna(subset=[group_by, metric])

    result = []
    for name, group in df.groupby(group_by):
        vals = group[metric].dropna().values
        if len(vals) < 4:
            continue

        q1, median, q3 = np.percentile(vals, [25, 50, 75])
        iqr = q3 - q1
        lower_fence = q1 - 1.5 * iqr
        upper_fence = q3 + 1.5 * iqr

        whisker_low = float(vals[vals >= lower_fence].min()) if any(vals >= lower_fence) else float(q1)
        whisker_high = float(vals[vals <= upper_fence].max()) if any(vals <= upper_fence) else float(q3)

        outliers = vals[(vals < lower_fence) | (vals > upper_fence)]

        result.append({
            "group": name,
            "q1": round(float(q1), 2),
            "median": round(float(median), 2),
            "q3": round(float(q3), 2),
            "whisker_low": round(whisker_low, 2),
            "whisker_high": round(whisker_high, 2),
            "outliers": [round(float(o), 2) for o in outliers],
            "count": int(len(vals)),
        })

    return {"metric": metric, "group_by": group_by, "data": result}
