# Analytical benchmark cases
Proposed test suite (not yet executed as automated tests). Use SI units and record actual results.

| ID | Inputs | Expected | Suggested tolerance |
|---|---|---|---|
| B01 | NC, H=10 m, e0=1, Cc=0.4, initial stress=100 kPa, increment=100 kPa | S=602.05999 mm | 0.01 mm |
| B02 | Same, OCR=2, Cr=0.05 | S=75.25750 mm | 0.01 mm |
| B03 | Circle R=10 m, q=100 kPa, centre, z=10 m | Δσ=64.64466 kPa | 1% (mesh convergence required) |
| B04 | Infinite strip W=20 m, q=100 kPa, centre, z=10 m | Δσ=81.83099 kPa | 0.01 kPa |
| B05 | Tv=0.848 | Uv≈90% | 0.1 percentage point |
| B06 | Uv=0.5, Ur=0.8 | combined U=0.9 | 1e-8 |
| B07 | square s=1 m, area=100 m², depth=20 m | 100 drains, 2000 m | exact |
| B08 | triangular s=1 m, area=100 m² | 116 drains | exact |
| B09 | Asaoka sequence Sn=100+0.8Sn−1, S0=0 | ultimate=500 mm | 0.01 mm |
| B10 | zero pressure | zero settlement, U undefined | exact |

For B01–02 test the settlement function directly, rather than assuming a finite load produces a uniform stress increment. For B03 use the closed form q[1−(1+(R/z)²)^(-3/2)]. Additional tests: monotonic settlement under constant load, no radial response below PVD tip, invalid smear geometry, and JSON round trip.
