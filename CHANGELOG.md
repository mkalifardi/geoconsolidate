# Changelog

## Unreleased
- Add a dependency-free Python analytical and observational engine, browser JSON compatibility, CLI, optional quadrature refinement and automated numerical/web parity tests.
- No changes to browser engineering calculations. Python remains experimental pending independent verification and field validation.

## 0.4.4 — 2026-12-16
- Shared synthetic two-rate settlement example for both observational methods; independent fit windows and explicit datum; suppress invalid Asaoka fit and forecast, retain diagnostics.
- Exact method-specific synthetic datasets retained in automated tests.

## 0.4.3 — 2026-12-16 — Public Beta
- Added conventional hyperbolic settlement prediction with explicit reference datum, transformed regression plot, comparison table and synthetic example. Tan modified method remains pending (#14).
- Added numerical and browser regression checks; analytical design engine and Asaoka fit unchanged.

## Monitoring layout fixes
- Monitoring: full-width sampling interval sensitivity table, consistent result-table alignment, selected interval legend and responsive overflow checks. Calculation JavaScript unchanged.

## 0.4.2 — 2026-12-15 — Public Beta
- Added five structured feedback forms, category and triage labels, and a label provisioning workflow.
- Added application feedback links (Google Form and GitHub Issues), beta testing guide, feedback policy and contribution templates.
- No changes to the engineering calculation JavaScript. Existing automated verification remains the release check.

## 0.4.1 — 2026-12-15
- Updated the application subtitle and project description to reflect the current PVD and preloading scope. No calculation changes.

## 0.4.0 — 2026-12-15
- Shape-specific loading fields and PVD controls.
- Dimensioned plan and centreline section drawings, live geometry summaries, fit/fixed plan scales and section aspect controls.
- Added geometry UI and renderer tests. Analytical design engine unchanged.

## 0.3.0 — 2026-12-15
- Interactive Asaoka analysis with selectable start/end window, equal-interval sample overlay, regression plot, forecast and interval sensitivity.
- Added fit metrics, sample audit table, synthetic example and duplicate-date validation.
- Added regression tests for window selection and invalid fits. Design calculation engine unchanged.

## 0.2.0 — 2026-12-15
- Added 21 automated numerical benchmark tests and GitHub Actions verification.
- Published initial verification results and remaining validation scope.
- Condensed calculation notes, linked technical documentation and simplified the footer.
- No changes to numerical calculation functions in this release.

## 0.1.0 — 2026-12-15
Initial browser-only analytical prototype: layered soils, finite loads, PVD design, staged primary consolidation, sensitivity, basic Asaoka screening, model import/export and technical documentation. Formal verification and field validation pending.
