# Bontang 2012 field case: observational-method replay

**Status: preliminary verification against digitized published graphs; not full field validation.** Tested GeoConsolidate v0.4.6, calculation code at e52deecd4937b93088a8e1f4dd975d0ab9f67cf1.

Source: H. Nawir, D. Apoji, R. Fatimatuzahro and M. D. Pamudji (2012), *Prediksi Penurunan Tanah Menggunakan Prosedur Observasi Asaoka: Studi Kasus Timbunan di Bontang, Kalimantan Timur*, Jurnal Teknik Sipil, Vol. 19 No. 2, pp. 133–148. Figures 10–11 (p. 144), Tables 5–6 (pp. 145–146). Original field time series not tabulated.

## Data and reproducibility
- [SP-8 digitized readings](../../examples/validation/bontang-2012-sp-8.csv): 23 plotted markers, days 45–68, 3.5 m final fill. Digitized to nearest mm.
- [SP-18 digitized readings](../../examples/validation/bontang-2012-sp-18.csv): 11 plotted markers, days 52–67, 3.0 m final fill; 10 points in final-stage fit (53–67). Digitized to nearest 0.1 mm; this rounding is not instrument precision.
- Coordinates read manually from the published graphs rendered at 180 dpi, calibrated using plotted day and settlement ticks; observations converted from negative downward settlement to positive cumulative settlement. Nominal days rounded to plotted day. No fabricated daily observations. Asaoka internally interpolates missing days at 1-day spacing, while the hyperbolic method uses the observed markers and the first final-stage reading as reference.
- Paste each CSV into the Monitoring input. SP-8: Asaoka start 45, end 68, interval 1 day; hyperbolic start 45, end 68, datum day 45 / 460 mm. SP-18: Asaoka start 53, end 67, interval 1 day; hyperbolic start 53, end 67, datum day 53 / 151.1 mm. Apply monitoring.

## Results (cumulative settlement, mm)
| Metric | SP-8 | SP-18 |
|---|---:|---:|
| Published Terzaghi | 1030 | 565 |
| Published FEM | 712 | 415 |
| Published Asaoka | 658 | 172 |
| Published Asaoka beta | 0.91686 | 0.85652 |
| GeoConsolidate Asaoka | 652.57 | 202.56 |
| GeoConsolidate beta | 0.913692 | 0.965147 |
| Asaoka difference vs publication | -0.83% | +17.77% |
| GeoConsolidate hyperbolic | 705.41 | 219.22 |
| Hyperbolic transformed R² | 0.9506 | 0.7190 |
| Hyperbolic settlement RMSE (mm) | 5.99 | 0.55 |

Hyperbolic predictions have no published direct benchmark in this paper. Asaoka R² values (0.9927 and 0.9935) describe the regression, not reliability of the extrapolated ultimate. SP-8 Asaoka changes to 691.93 mm if the first point is excluded (start 46). SP-18 start 52 (previous loading plateau, diagnostic only) gives 171.19 mm, below the last digitized reading (171.3 mm); GeoConsolidate correctly rejects it. Starting at day 57 gives beta > 1 and is also rejected. Do not select a start just to match the published number.

## Interpretation
SP-8 provides a useful preliminary reproduction; SP-18 is not reproduced to comparable accuracy. Irregular measurements, interpolation, graph reading uncertainty and stage/window selection may contribute. The paper gives published settlements and PVD spacing 1.0–1.2 m, soil profiles and selected parameters, but does not present a complete local input set for the GeoConsolidate spatial/PVD model (including drain geometry, validated consolidation coefficients, loading history and surveyed borehole/observation coordinates). The published Terzaghi and FEM values are reference values, not GeoConsolidate forward-model outputs. No validation of spatial interpolation or analytical PVD settlement, t90 or acceptance decisions is claimed.

Two automated replay tests check reproducibility and rejection of nonphysical fits. Run `node --test tests/engineering.test.cjs`. These tests freeze the digitized dataset and settings; they do not assert that predictions equal the published field estimates. Obtain the original monitoring data and load history before treating this as a field-validation benchmark. No calculation-engine changes.
