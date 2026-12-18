# Architecture
Current application: single static HTML file with embedded CSS, JavaScript and SVG. Browser state stores model inputs; geometry and stress functions feed settlement and consolidation functions; sensitivity reuses the same analysis engine; monitoring fits Asaoka independently. No server or external dependencies.

The experimental Python companion lives in `geoconsolidate/`: `core.py` handles the analytical model; `monitoring.py` handles observational regressions; `__main__.py` provides an offline CLI. It accepts the browser's model JSON and does not replace or serve the static HTML application. Python and JavaScript are checked against the same benchmarks and automated cross-engine comparisons. See [Python guide](python-guide.md).

Future modular architecture:
- src/core: stress, settlement, consolidation, PVD.
- src/analysis: sensitivity, monitoring, optimization.
- src/visualization: stratigraphy, geometry, charts.
- tests: pure numerical functions and browser integration.
- examples: synthetic versioned JSON fixtures.

Keep calculations deterministic and independent of presentation. Add versioned input schema and regression tests before refactoring.
