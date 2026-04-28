"""
Data Service — loads, cleans, and provides query functions for the OWID COVID-19 dataset.
"""

import os
import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Module-level cache
# ---------------------------------------------------------------------------
_df: pd.DataFrame | None = None


def _csv_path() -> str:
    """Return the absolute path to the bundled CSV file."""
    return os.path.join(os.path.dirname(__file__), "..", "data", "owid-covid-data.csv")


def load_data() -> pd.DataFrame:
    """
    Load and clean the OWID COVID-19 CSV.
    Called once at startup; result is cached in ``_df``.
    """
    global _df
    if _df is not None:
        return _df

    path = _csv_path()
    print(f"[data_service] Loading CSV from {path} ...")

    df = pd.read_csv(path, parse_dates=["date"], low_memory=False)

    # ------------------------------------------------------------------
    # 1. Drop aggregate / non-country rows
    # ------------------------------------------------------------------
    aggregates = {
        "OWID_WRL", "OWID_HIC", "OWID_LIC", "OWID_LMC", "OWID_UMC",
        "OWID_EUN", "OWID_AFR", "OWID_ASI", "OWID_EUR", "OWID_NAM",
        "OWID_OCE", "OWID_SAM",
    }
    df = df[~df["iso_code"].isin(aggregates)].copy()
    df = df.dropna(subset=["iso_code"])

    # ------------------------------------------------------------------
    # 2. Fill critical numeric columns with 0
    # ------------------------------------------------------------------
    fill_cols = [
        "new_cases", "new_deaths", "total_cases", "total_deaths",
        "new_cases_per_million", "new_deaths_per_million",
        "total_cases_per_million", "total_deaths_per_million",
        "population",
    ]
    for col in fill_cols:
        if col in df.columns:
            df[col] = df[col].fillna(0)

    # ------------------------------------------------------------------
    # 3. Derived columns
    # ------------------------------------------------------------------
    df = df.sort_values(["iso_code", "date"])

    # 7-day rolling average (per country)
    df["new_cases_7day_avg"] = (
        df.groupby("iso_code")["new_cases"]
        .transform(lambda s: s.rolling(7, min_periods=1).mean())
    )
    df["new_deaths_7day_avg"] = (
        df.groupby("iso_code")["new_deaths"]
        .transform(lambda s: s.rolling(7, min_periods=1).mean())
    )

    # Per-100k convenience columns
    df["total_cases_per_100k"] = df["total_cases_per_million"] / 10
    df["total_deaths_per_100k"] = df["total_deaths_per_million"] / 10
    df["new_cases_per_100k"] = df["new_cases_per_million"] / 10

    _df = df
    print(f"[data_service] Loaded {len(_df):,} rows, "
          f"{_df['iso_code'].nunique()} countries/regions.")
    return _df


# ---------------------------------------------------------------------------
# Query helpers
# ---------------------------------------------------------------------------

def get_countries() -> list[dict]:
    """Return a list of {iso_code, location} sorted by location."""
    df = load_data()
    countries = (
        df[["iso_code", "location"]]
        .drop_duplicates()
        .sort_values("location")
    )
    return countries.to_dict(orient="records")


def get_continents() -> list[str]:
    """Return unique non-null continent names."""
    df = load_data()
    return sorted(df["continent"].dropna().unique().tolist())


def filter_df(
    iso_code: str | None = None,
    continent: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
) -> pd.DataFrame:
    """Return a filtered copy of the master DataFrame."""
    df = load_data()
    if iso_code:
        df = df[df["iso_code"] == iso_code]
    if continent:
        df = df[df["continent"] == continent]
    if start_date:
        df = df[df["date"] >= pd.Timestamp(start_date)]
    if end_date:
        df = df[df["date"] <= pd.Timestamp(end_date)]
    return df


def latest_per_country(date: str | None = None) -> pd.DataFrame:
    """
    For each country, return the row with the latest date
    (or the row closest to ``date`` if given).
    """
    df = load_data()
    if date:
        df = df[df["date"] <= pd.Timestamp(date)]
    return df.sort_values("date").groupby("iso_code").tail(1)
