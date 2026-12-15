# Architecture
Current application: single static HTML file with embedded CSS, JavaScript and SVG. Browser state stores model inputs; geometry and stress functions feed settlement and consolidation functions; sensitivity reuses the same analysis engine; monitoring fits Asaoka independently. No server or external dependencies.

Future modular architecture:
- src/core: stress, settlement, consolidation, PVD.
- src/analysis: sensitivity, monitoring, optimization.
- src/visualization: stratigraphy, geometry, charts.
- tests: pure numerical functions and browser integration.
- examples: synthetic versioned JSON fixtures.

Keep calculations deterministic and independent of presentation. Add versioned input schema and regression tests before refactoring.
