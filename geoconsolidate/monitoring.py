"""Constant-load Asaoka and conventional hyperbolic observational fits.

Inputs are (elapsed day, cumulative settlement in mm), in ascending date order.
Fit quality is not acceptance evidence; users must confirm the loading window.
"""
from __future__ import annotations

from bisect import bisect_left
import csv
from io import StringIO
import math
from collections.abc import Sequence
from typing import Any

from .core import _number


def _points(points: Sequence[Sequence[float]]) -> list[tuple[float, float]]:
    result = []
    for point in points:
        if len(point) != 2:
            raise ValueError("Each observation must contain day and settlement")
        day, settlement = point
        _number(day, "observation day", 0)
        _number(settlement, "settlement")
        if result and day <= result[-1][0]:
            raise ValueError("Observation times must be strictly increasing and unique")
        result.append((day, settlement))
    return result


def parse_monitoring(csv_text: str) -> list[tuple[float, float]]:
    """Read two-column CSV (optional day,settlement_mm header)."""
    points = []
    for row in csv.reader(StringIO(csv_text)):
        if not row or not any(v.strip() for v in row):
            continue
        if not points and row[0].strip().lower() == "day":
            if len(row) != 2:
                raise ValueError("Monitoring CSV requires two columns")
            continue
        if len(row) != 2:
            raise ValueError("Monitoring CSV requires two columns")
        try:
            points.append(tuple(float(v.strip()) for v in row))
        except ValueError as exc:
            raise ValueError(f"Invalid monitoring row: {row}") from exc
    return _points(points)


def _window(points: Sequence[Sequence[float]], start: float | None,
            end: float | None) -> tuple[list[tuple[float, float]], float, float]:
    p = _points(points)
    if len(p) < 2:
        raise ValueError("At least two observations are required")
    start = p[0][0] if start is None else _number(start, "window start", 0)
    end = p[-1][0] if end is None else _number(end, "window end", 0)
    if start < p[0][0] or end > p[-1][0] or end <= start:
        raise ValueError("Choose a window within the observations")
    return p, start, end


def _ols(pairs: Sequence[Sequence[float]]) -> tuple[float, float, float | None]:
    n = len(pairs)
    x = sum(p[0] for p in pairs)/n
    y = sum(p[1] for p in pairs)/n
    den = sum((p[0]-x)**2 for p in pairs)
    if den <= 1e-12:
        raise ValueError("Insufficient variation for regression")
    b = sum((p[0]-x)*(p[1]-y) for p in pairs)/den
    a = y-b*x
    sst = sum((p[1]-y)**2 for p in pairs)
    sse = sum((p[1]-a-b*p[0])**2 for p in pairs)
    return a, b, 1-sse/sst if sst > 0 else None


def fit_asaoka(points: Sequence[Sequence[float]], start: float | None = None,
               end: float | None = None, step: float = 7) -> dict[str, Any]:
    """Fit Sn = c + b Sn-1 using interpolated equal-interval observations."""
    r: dict[str, Any] = dict(valid=False, reason="", samples=[], pairs=[], step=step)
    try:
        p, start, end = _window(points, start, end)
        r.update(start=start, end=end)
        _number(step, "interval", 0, strict=True)
        if (end-start)/step > 10000:
            raise ValueError("Too many samples; increase the interval")
        times = [point[0] for point in p]
        for k in range(math.floor((end-start)/step+1e-9)+1):
            t = start+k*step
            j = bisect_left(times, t-1e-9)
            if j >= len(p):
                break
            v = p[0][1] if j == 0 else p[j-1][1]+(p[j][1]-p[j-1][1])*(t-p[j-1][0])/(p[j][0]-p[j-1][0])
            r["samples"].append((t, v))
        r["pairs"] = [(a[1], b[1]) for a, b in zip(r["samples"], r["samples"][1:])]
        if len(r["pairs"]) < 4:
            raise ValueError("At least four pairs (five samples) are required")
        c, b, r2 = _ols(r["pairs"])
        latest = [v for d, v in p if d <= end][-1]
        if not 0 <= b < 1:
            raise ValueError("Nonphysical fit: require 0 <= b < 1")
        ult = c/(1-b)
        if not math.isfinite(ult) or ult <= 0 or ult < latest:
            raise ValueError("Nonphysical fit: ultimate must be positive and not below latest settlement")
        r.update(valid=True, c=c, b=b, ult=ult, r2=r2, latest=latest,
                 U=latest/ult, remain=ult-latest)
    except (ValueError, TypeError) as exc:
        r["reason"] = str(exc)
    return r


def fit_hyperbolic(points: Sequence[Sequence[float]], start: float | None = None,
                   end: float | None = None, day: float = 0,
                   datum: float = 0) -> dict[str, Any]:
    """Fit t/s = a + b*t relative to a user-selected time/settlement datum."""
    r: dict[str, Any] = dict(valid=False, reason="", pairs=[], excluded=0, day=day, datum=datum)
    try:
        p, start, end = _window(points, start, end)
        r.update(start=start, end=end)
        _number(day, "reference day", 0)
        _number(datum, "reference settlement", 0)
        if day > start:
            raise ValueError("Reference day must not be later than the start")
        observed = [(d, S) for d, S in p if start <= d <= end]
        for d, S in observed:
            t, s = d-day, S-datum
            if t <= 0 or s <= 0:
                r["excluded"] += 1
                continue
            r["pairs"].append((t, t/s, S, d))
        if len(r["pairs"]) < 4:
            raise ValueError("At least four positive transformed readings are required")
        a, b, r2 = _ols(r["pairs"])
        if a <= 0 or b <= 0:
            raise ValueError("Nonphysical fit: require positive a and b")
        ult = datum+1/b
        latest = observed[-1][1]
        if not math.isfinite(ult) or ult <= 0 or ult < max(S for _, S in observed):
            raise ValueError("Nonphysical fit: ultimate must not be below any observed settlement")
        errors = [S-(datum+t/(a+b*t)) for t, _, S, _ in r["pairs"]]
        r.update(valid=True, a=a, b=b, ult=ult, latest=latest, r2=r2,
                 U=latest/ult, incrementU=(latest-datum)/(ult-datum), remain=ult-latest,
                 mae=sum(abs(e) for e in errors)/len(errors),
                 rmse=math.sqrt(sum(e*e for e in errors)/len(errors)))
    except (ValueError, TypeError) as exc:
        r["reason"] = str(exc)
    return r
