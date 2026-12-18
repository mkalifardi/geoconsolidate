# GeoConsolidate Python engine (experimental)

The Python companion provides the public beta's core calculations for offline use,
batch analysis and reproducible research. It does not replace, connect to, or
change the GitHub Pages application. Python 3.10 or later is required. No third-party
Python packages are needed; Node.js is only needed to run cross-engine parity tests.

## Quick start

Clone or download the repository, open a terminal at its root, then run:

```bash
python -m geoconsolidate example -o model.json
python -m geoconsolidate analyze model.json --curve -o results.json
```

The example is synthetic. Alternatively, save a model from the web interface using
its JSON export, then use that file with the analyze command. Browser-only UI and
monitoring settings in the JSON are ignored by analytical calculations.
Edit named inputs in the JSON file to explore scenarios. An omitted top-level key
uses the synthetic example's default value; for real analysis provide and review
the complete configuration, including the full soil layer list.

Running `python -m geoconsolidate --help` lists the commands. Omit `-o` to print
JSON to the terminal. `--mesh 128` increases the default midpoint quadrature
resolution for a finite-area stress sensitivity check; convergence is not guaranteed.

## Python API

```python
from geoconsolidate import analyze, curve, defaults

model = defaults()
model.update(spacing=1.2, depth=18, ramp=40, hold=120)
result = analyze(model)
print("Ultimate settlement (mm):", result["ultimate"])
print("Settlement at ramp + hold (mm):", result["end"])
print("Settlement-weighted U (%):", 100 * result["U"] if result["U"] is not None else "undefined")
print("Estimated drains:", result["count"])
print("Estimated penetration (m):", result["length"])

# Evaluate at specified days since loading began.
print(curve(result, [0, 30, 60, 90, 120, 160, 365]))
```

Result keys follow the browser implementation:
- `rows`: layer/sublayer results, including `s` (initial effective stress),
  `dp` (preload stress increment), `ds` (service stress increment),
  `ultimate`, `end`, `service` settlement, `treated`, `hdr` and load increments.
- `ultimate`, `end`, `service`, `remain`: settlement in mm; remaining refers
  to unchanged preload, not residual settlement after removal.
- `U`: settlement-weighted consolidation ratio, 0–1, not percent;
  undefined for zero ultimate settlement.
- `count`, `length`, `area`: estimated drain count, total penetration (m),
  footprint area (m²); `load` is quadrature-integrated load in kN.
  Infinite-strip area, total load and active drain quantities are undefined.
- `de`, `dw`, `F`: influence diameter (m), equivalent drain diameter (m)
  and dimensionless resistance factor.

Undefined quantities are Python `None` / JSON `null`. The Python result omits
the web engine's full quadrature-cell list. The grid can be obtained using
`grid(model)`. Each layer uses its original thickness to define the drainage
path, even when split at groundwater or the drain tip.

## Monitoring

Use a two-column CSV in chronological order, with unique times and optional header.
For example, the following generates synthetic data for the Asaoka benchmark:

```python
from pathlib import Path
Path("monitoring.csv").write_text(
    "day,settlement_mm\n"
    + "\n".join(f"{i*7},{500*(1-0.8**i)}" for i in range(16)),
    encoding="utf-8",
)
```

```bash
python -m geoconsolidate asaoka monitoring.csv --start 0 --end 105 --step 7
python -m geoconsolidate hyperbolic monitoring.csv --start 0 --end 105 --day 0 --datum 0
```

Or call `fit_asaoka(points, start, end, step)` and
`fit_hyperbolic(points, start, end, day, datum)` with (day, cumulative
settlement in mm) pairs. Fits return `valid`, `reason`, `ult` (cumulative ultimate
in mm), `r2` and diagnostic data. A nonphysical fit returns `valid=False` and
does not report an accepted ultimate. The CLI returns exit status 2 for an
invalid fit or input. Both methods require a justified constant-load window;
the conventional hyperbolic method is **not** the modified Tan combined-flow method.

## Units and verification

Use m, kPa, kN/m³, m²/year (Cv and Ch), days, mm (settlements and band drain
dimensions), and dimensionless OCR, ratios and compression indices. For equations
and parameter interpretation, see [calculation methods](calculation-methods.md)
and [assumptions and limitations](assumptions-and-limitations.md).

```bash
python -m unittest discover -s tests -p 'test_python*.py' -v
node --test tests/engineering.test.cjs
```

Python tests cover NC/OC compression, analytical circular and strip stresses,
vertical and combined consolidation, radial resistance, quantities, drainage
and ramp cases, regression benchmarks, invalid inputs, CLI and JavaScript
parity for ten analytical scenarios. Numerical tolerances are software verification
criteria, not engineering acceptance criteria. The default Python demonstration
returns approximately 588.515 mm ultimate, 414.924 mm at day 160, and 70.504%
settlement-weighted consolidation. These are synthetic results, not a field case.

The companion is an analytical screening and research tool: independent mesh
convergence, engineering review and field validation remain required. It does
not evaluate stability, bearing capacity, groundwater changes, staged unloading,
post-removal residual settlement, creep or well resistance, and must not be the
sole basis for field acceptance or surcharge removal.

## Spatial JSON (browser 0.4.6)
The browser exports a versioned `spatial` object with all boreholes, observations and active ID, alongside the legacy top-level fields for the active observation. The Python CLI currently calculates the top-level active observation only, not all locations. For v0.4.6, the top-level snapshot contains the resolved active soil profile (assigned, measured, interpolated or exterior estimate). The Python engine does not independently perform spatial interpolation; use the browser to resolve a spatial profile first. The spatial object preserves the method and exterior option, but the Python CLI calculates the single snapshot only.
