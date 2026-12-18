"""GeoConsolidate analytical engine, matching the public beta web model.

SI conventions: m, kPa, kN/m³, m²/year, days, and settlement in mm.
The band drain width and thickness are in mm. This is a screening model,
not a substitute for geotechnical design, independent review or field validation.
"""
from __future__ import annotations

import math
from collections.abc import Mapping
from typing import Any


def defaults() -> dict[str, Any]:
    """Return a fresh synthetic model compatible with the browser JSON format."""
    return {
        "project": "Synthetic demonstration", "gwl": 3, "gw": 9.81,
        "shape": "embankment", "length": 100, "width": 50, "radius": 25,
        "height": 2.5, "blanket": .5, "gamma": 18, "gammab": 18,
        "slope": 2, "q": 45, "service": 30, "x": 0, "y": 0,
        "ramp": 40, "hold": 120, "pattern": "triangular", "spacing": 1.3,
        "depth": 20, "bw": 100, "bt": 4, "smear": 2, "kr": 5, "enabled": "yes",
        "layers": [
            dict(name="Existing fill", type="Fill", h=2, g=19, e=.6, cc=.05, cr=.01, ocr=1, cv=10, ch=10, dr="double", comp=False),
            dict(name="Upper clay", type="Clay", h=6, g=17, e=1.3, cc=.45, cr=.07, ocr=1.2, cv=1.2, ch=6, dr="double", comp=True),
            dict(name="Sand seam", type="Sand", h=4, g=19, e=.65, cc=.05, cr=.01, ocr=1, cv=20, ch=20, dr="double", comp=False),
            dict(name="Soft clay", type="Clay", h=14, g=16.5, e=1.65, cc=.65, cr=.09, ocr=1, cv=1, ch=7, dr="single", comp=True),
            dict(name="Lower clay", type="Silt", h=6, g=18, e=1, cc=.3, cr=.05, ocr=1.4, cv=.8, ch=4, dr="single", comp=True),
        ],
    }


def _number(value: Any, label: str, minimum: float | None = None,
            *, strict: bool = False) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f"{label} must be a finite number")
    if minimum is not None and (value <= minimum if strict else value < minimum):
        op = ">" if strict else ">="
        raise ValueError(f"{label} must be {op} {minimum}")
    return value


def pvd_geometry(a: Mapping[str, Any]) -> tuple[float, float, float]:
    """Return influence diameter, band-drain equivalent diameter, resistance F."""
    if a["pattern"] not in {"square", "triangular"}:
        raise ValueError("pattern must be square or triangular")
    de = (1.128 if a["pattern"] == "square" else 1.05) * _number(a["spacing"], "spacing", 0, strict=True)
    dw = 2 * (_number(a["bw"], "bw", 0, strict=True) + _number(a["bt"], "bt", 0, strict=True)) / 1000 / math.pi
    smear = _number(a["smear"], "smear", 1)
    kr = _number(a["kr"], "kr", 1)
    if de <= dw * smear:
        raise ValueError("Smear diameter must be smaller than influence diameter")
    F = math.log(de / dw / smear) + kr * math.log(smear) - .75
    if F <= 0:
        raise ValueError("Radial resistance F must be positive")
    return de, dw, F


def validate(a: Mapping[str, Any]) -> None:
    """Validate numerical and schema constraints, not physical site suitability."""
    if a["shape"] not in {"embankment", "rectangle", "square", "circle", "strip"}:
        raise ValueError("Unsupported load shape")
    if a["enabled"] not in {"yes", "no"}:
        raise ValueError("enabled must be yes or no")
    for key in ("length", "width", "radius", "gamma", "gammab", "gw", "slope"):
        _number(a[key], key, 0, strict=True)
    for key in ("height", "blanket", "q", "service", "gwl", "ramp", "hold", "depth"):
        _number(a[key], key, 0)
    for key in ("x", "y"):
        _number(a[key], key)
    pvd_geometry(a)
    if not isinstance(a["layers"], list) or not 1 <= len(a["layers"]) <= 40:
        raise ValueError("Provide 1 to 40 soil layers")
    for i, layer in enumerate(a["layers"], 1):
        if not isinstance(layer, Mapping):
            raise ValueError(f"Layer {i} must be an object")
        for key in ("h", "g", "cv", "ch"):
            _number(layer.get(key), f"Layer {i} {key}", 0, strict=True)
        for key in ("e", "cc", "cr"):
            _number(layer.get(key), f"Layer {i} {key}", 0)
        _number(layer.get("ocr"), f"Layer {i} OCR", 1)
        if layer["cr"] > layer["cc"]:
            raise ValueError(f"Layer {i}: Cr cannot exceed Cc")
        if layer.get("dr") not in {"single", "double"} or not isinstance(layer.get("comp"), bool):
            raise ValueError(f"Layer {i}: specify drainage single/double and boolean comp")
        if not isinstance(layer.get("name"), str):
            raise ValueError(f"Layer {i}: name must be a string")


def dims(a: Mapping[str, Any]) -> tuple[float, float]:
    if a["shape"] == "circle":
        return 2 * a["radius"], 2 * a["radius"]
    return (a["width"] if a["shape"] == "square" else a["length"]), a["width"]


def footprint(a: Mapping[str, Any], x: float | None = None, y: float | None = None) -> bool:
    x = a["x"] if x is None else x
    y = a["y"] if y is None else y
    L, W = dims(a)
    if a["shape"] == "circle":
        return x*x + y*y <= a["radius"]**2
    if a["shape"] == "strip":
        return abs(y) <= W/2
    return abs(x) <= L/2 and abs(y) <= W/2


def pressure(a: Mapping[str, Any], x: float, y: float) -> float:
    if not footprint(a, x, y):
        return 0.0
    if a["shape"] != "embankment":
        return a["q"]
    L, W = dims(a)
    h = max(0, min(a["height"], min(L/2-abs(x), W/2-abs(y))/a["slope"]))
    return a["blanket"]*a["gammab"] + a["gamma"]*h


def grid(a: Mapping[str, Any], mesh: int = 64) -> list[tuple[float, float, float, float]]:
    """Midpoint quadrature cells (x, y, area, pressure); mesh=64 matches web."""
    if not isinstance(mesh, int) or isinstance(mesh, bool) or not 8 <= mesh <= 512:
        raise ValueError("mesh must be an integer between 8 and 512")
    if a["shape"] == "strip":
        return []
    L, W = dims(a)
    ny = max(math.ceil(20*mesh/64), min(mesh, math.floor(mesh*W/L + .5)))
    dx, dy = L/mesh, W/ny
    cells = []
    for i in range(mesh):
        x = -L/2 + (i+.5)*dx
        for j in range(ny):
            y = -W/2 + (j+.5)*dy
            if footprint(a, x, y):
                cells.append((x, y, dx*dy, pressure(a, x, y)))
    return cells


def stress(a: Mapping[str, Any], cells: list[tuple[float, float, float, float]],
           z: float, service: bool = False) -> float:
    """Integrated Boussinesq vertical stress increment at model x,y,z (kPa)."""
    _number(z, "depth z", 0, strict=True)
    p = a["service"] if service else a["q"]
    if a["shape"] == "strip":
        b = a["width"]/2
        def f(v: float) -> float:
            return math.atan(v/z) + v*z/(v*v+z*z)
        return p/math.pi*(f(b-a["y"])-f(-b-a["y"]))
    return max(0.0, sum(
        (p if service else q)*area*3*z**3
        / (2*math.pi*((a["x"]-x)**2+(a["y"]-y)**2+z*z)**2.5)
        for x, y, area, q in cells
    ))


def settle(layer: Mapping[str, Any], H: float, s: float, d: float) -> float:
    """Primary compression in mm, including transition across yield stress."""
    _number(H, "layer thickness", 0, strict=True)
    _number(s, "initial effective stress", 0, strict=True)
    _number(d, "stress increment", 0)
    if not layer["comp"] or d == 0:
        return 0.0
    pc, sf = s*layer["ocr"], s+d
    return 1000*H/(1+layer["e"])*(
        layer["cr"]*math.log10(min(sf, pc)/s)
        + layer["cc"]*max(0, math.log10(sf/pc))
    )


def uv(T: float) -> float:
    """Average vertical consolidation ratio for dimensionless time factor Tv."""
    _number(T, "Tv", 0)
    if T < .05:
        return min(1.0, 2*math.sqrt(T/math.pi))
    return max(0.0, min(1.0, 1-sum(
        8/(math.pi**2*n*n)*math.exp(-n*n*math.pi**2*T/4)
        for n in range(1, 30, 2)
    )))


def response(row: Mapping[str, Any], t: float) -> float:
    """Combined vertical/radial consolidation after a load increment (days)."""
    _number(t, "elapsed time")
    if t <= 0:
        return 0.0
    v = uv(row["cv"]*t/365/row["hdr"]**2)
    rad = -math.expm1(-8*row["ch"]*t/365/row["de"]**2/row["F"]) if row["treated"] else 0.0
    return 1-(1-v)*(1-rad)


def at(row: Mapping[str, Any], t: float, ramp: float) -> float:
    return sum(inc*response(row, t-ramp*(i+.5)/20)
               for i, inc in enumerate(row["inc"]))


def analyze(model: Mapping[str, Any] | None = None, *, mesh: int = 64) -> dict[str, Any]:
    """Analyze a browser-format model; omitted top-level keys use synthetic defaults.

    The returned keys mirror the web engine, except undefined values are None and
    the potentially large quadrature-cell list is omitted.
    """
    if model is not None and not isinstance(model, Mapping):
        raise ValueError("model must be an object")
    a = defaults()
    if model is not None:
        a.update(model)
    validate(a)
    de, dw, F = pvd_geometry(a)
    cells = grid(a, mesh)
    z, total = 0.0, 0.0
    rows = []
    for layer in a["layers"]:
        cuts = sorted({z, z+layer["h"], *(v for v in (a["gwl"], a["depth"]) if z < v < z+layer["h"])})
        for top, bottom in zip(cuts, cuts[1:]):
            H = bottom-top
            if H < 1e-8:
                total += layer["g"]*H
                continue
            mid = top+H/2
            s = total+layer["g"]*H/2-a["gw"]*max(0, mid-a["gwl"])
            if s <= 0:
                raise ValueError("Non-positive effective stress: check unit weights and groundwater")
            dp, ds = stress(a, cells, mid), stress(a, cells, mid, True)
            row = dict(name=layer["name"], top=top, H=H, mid=mid, s=s, dp=dp, ds=ds,
                       service=settle(layer, H, s, ds), ultimate=settle(layer, H, s, dp),
                       treated=a["enabled"] == "yes" and mid < a["depth"] and footprint(a),
                       hdr=layer["h"]/(2 if layer["dr"] == "double" else 1),
                       cv=layer["cv"], ch=layer["ch"], de=de, F=F,
                       inc=[settle(layer, H, s, dp*i/20)-settle(layer, H, s, dp*(i-1)/20)
                            for i in range(1, 21)])
            row["end"] = at(row, a["ramp"]+a["hold"], a["ramp"])
            rows.append(row)
            total += layer["g"]*H
        z += layer["h"]
    ultimate = sum(row["ultimate"] for row in rows)
    end = sum(row["end"] for row in rows)
    L, W = dims(a)
    area = math.pi*a["radius"]**2 if a["shape"] == "circle" else None if a["shape"] == "strip" else L*W
    count = (0 if a["enabled"] == "no" else None if area is None else
             math.ceil(area/(a["spacing"]**2*(1 if a["pattern"] == "square" else math.sqrt(3)/2))))
    return dict(rows=rows, ultimate=ultimate, end=end, service=sum(r["service"] for r in rows),
                U=end/ultimate if ultimate > 0 else None, remain=ultimate-end,
                count=count, length=None if count is None else count*a["depth"], area=area,
                peak=pressure(a, 0, 0) if a["shape"] == "embankment" else a["q"],
                z=z, load=None if area is None else sum(c[2]*c[3] for c in cells),
                mesh=mesh, ramp=a["ramp"], hold=a["hold"], de=de, dw=dw, F=F)


def curve(result: Mapping[str, Any], days: list[float] | None = None) -> list[tuple[float, float]]:
    """Settlement versus elapsed time, with unchanged preload (day, mm)."""
    ramp = result["ramp"]
    if days is None:
        horizon = max(365, (ramp+result["hold"])*1.5)
        days = [horizon*i/80 for i in range(81)]
    for t in days:
        _number(t, "time", 0)
    return [(t, sum(at(r, t, ramp) for r in result["rows"])) for t in days]
