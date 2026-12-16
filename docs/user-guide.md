# User guide
1. Open index.html or the GitHub Pages site.
2. Enter load shape, footprint dimensions, observation point, fill height, slope and unit weights or uniform pressure. Coordinates are relative to footprint centre. Only fields relevant to the selected load shape are displayed; circular loads use uniform pressure, not fill height. Plan view shows the footprint, dimensions, observation point and A–A cut. Use a fixed drawing scale to compare dimensions without automatic zoom. The section uses equal scales by default; select separate scales for readability. Section A–A is transverse through the footprint centre, not through an off-centre observation point.
3. Define groundwater and soil layers in order from surface down. Enter total unit weight, e0, Cc, Cr, OCR, Cv, Ch and drainage type. Mark incompressible layers explicitly.
4. Enable PVD and choose triangular/square pattern, spacing, depth, drain dimensions and smear parameters.
5. Enter ramp and holding duration. Review geometry, stress profile, settlement curve and layer results. Remaining settlement refers to continued preload.
6. Run sensitivity sweeps; compare scenarios without treating a single parameter sweep as uncertainty quantification.
7. For monitoring, paste two numeric columns (elapsed day, positive downward settlement mm), select a constant-load start/end and equal interval. The selected samples, regression pairs, fit line, forecast and interval sensitivity update when controls change. Apply monitoring after editing the raw readings. A synthetic example demonstrates sensitivity to window selection. Confirm the time origin and screen changing loads; forecast is conditional on constant preload.
8. Export model JSON and results CSV; retain inputs, version and independent calculation notes with any analysis. Print a report if required.

## Conventional hyperbolic monitoring (v0.4.3)
Load the hyperbolic synthetic example to obtain a 500 mm ultimate estimate. Enter the reference day and cumulative settlement independently of the common regression window; use a constant-load period. Click Apply monitoring. Review the transformed plot, excluded readings, fit status and comparison with Asaoka. JSON export preserves the reference and forecast setting. Do not treat the observed/ultimate ratio as verified consolidation or use it alone to approve unloading. Modified Tan analysis remains pending.
