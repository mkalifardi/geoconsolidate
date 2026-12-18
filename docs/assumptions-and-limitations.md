# Assumptions and limitations
- Homogeneous elastic half-space stress kernel; actual stratified stiffness, nonlinear stress transfer and groundwater changes are not simulated.
- Layer midpoint stress approximation and fixed finite-area mesh require independent convergence checks.
- One-dimensional primary compression with assigned OCR, Cr, Cc and void ratio; no creep, rebound, unloading, stress-history reconstruction or lateral displacement.
- Simplified radial drainage; no well resistance, drain folding, clogging or measured discharge capacity. Drainage boundaries must be justified.
- PVD footprint equals load footprint; service loading shares the same footprint. Partial penetration is modeled by splitting layers.
- Ramp history is idealized, not reconstructed from measured fill levels.
- Asaoka is a constant-load observational estimate; invalid regression is not evidence of completed consolidation.
- No bearing capacity, slope stability, seismic analysis or construction acceptance checks.
- Input validation does not establish physical suitability or compliance with any standard.
- Public examples must be synthetic or explicitly authorized for publication. Do not upload confidential borelogs or monitoring data.

- Optional spatial IDW assumes homologous layer sequences, a common ground datum, isotropic distance weighting and linearly averaged parameters. It is not a geologic correlation algorithm, uncertainty model, variable-stiffness stress solution or validated field prediction. Thin/pinching or unmatched layers, variable elevations and conflicting profiles require engineering review. Exterior IDW estimates are bounded weighted averages, flagged and opt-in; no geological continuity is proven by the drawing.
- Spatial PVD calculations resolve local layers but preserve a single user-defined spacing/depth and footprint for the site. Drain quantity remains the assumed uniform design; no site-wide optimization, depth zoning or construction acceptance is implied. Warn if drain tip extends below modeled depth.
