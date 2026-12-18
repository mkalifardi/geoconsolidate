# Verification and validation
Status: preliminary prototype; no formal engineering validation completed.

Verification checks numerical implementation against analytical solutions. Validation assesses the suitability of the physical model for measured field behaviour. Do not conflate them.

## Release gate
- Execute the cases in tests/benchmark-cases.md; record expected and observed values, tolerance, browser and commit hash.
- Check units, invalid inputs, zero loads, OCR transitions, PVD enable/disable and partial penetration.
- Perform finite-area quadrature convergence against analytical circular and rectangular load solutions. Add automated tests before changing numerical methods.
- Compare staged loading against a hand calculation; examine time-step convergence.
- Validate against independent published or authorized field data, keeping calibration and validation observations separate.
- Obtain independent geotechnical review before design use.

No passed test results are claimed by this document. Browser end-to-end and field validation remain open.

## Spatial profile estimation (0.4.6)
Six added regression checks exercise exact measured-profile equivalence, midpoint weighting and local PVD calculation, convex hull classification, exterior opt-in and bounded values, incompatible/duplicate source blocking, and spatial JSON/active-result parity. These are synthetic implementation checks only. Independent stratigraphic correlation, leave-one-out spatial validation and field PVD performance verification are pending.
