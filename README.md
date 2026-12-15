# GeoConsolidate
**Ground Improvement Design Studio** — an open-source, browser-based analytical screening tool for preloading and prefabricated vertical drains (PVD).

[Launch application](https://mkalifardi.github.io/geoconsolidate/) | [Calculation methods](docs/calculation-methods.md) | [User guide](docs/user-guide.md) | [Verification](docs/verification-and-validation.md)

## Features
- Editable layered soil profile, groundwater and compressibility parameters.
- Rectangular, square, circular, infinite strip and sloping embankment loads; shape-specific inputs, dimensioned plan and section views, and drawing scale controls.
- Boussinesq stress distribution, primary NC/OC settlement and staged ramp consolidation.
- Triangular/square PVD geometry, smear resistance, partial penetration and sensitivity analysis.
- Monitoring CSV paste, interactive Asaoka regression, forecast and interval sensitivity, JSON model import/export, results CSV and printable report.

## Getting started
Open index.html locally in a modern browser. No build process, external libraries, backend or API keys are required. To publish, enable Settings > Pages > Deploy from a branch > main / (root). All shipped inputs are synthetic.

## Technical documentation
- [Theory and equations](docs/calculation-methods.md)
- [Assumptions and limitations](docs/assumptions-and-limitations.md)
- [Verification and validation](docs/verification-and-validation.md)
- [Numerical verification results](docs/verification-results.md)
- [References](docs/references.md)
- [Architecture](docs/software-architecture.md)
- [Roadmap](docs/roadmap.md)
- [Benchmark cases](tests/benchmark-cases.md)

## Engineering status
Version 0.4.0 — initial numerical verification completed (21 benchmark tests passed). Field validation and convergence studies remain pending. Not a certified design tool. Do not use it as the sole basis for construction, surcharge removal, stability or acceptance decisions. Independent geotechnical review is required. No confidential site records should be committed to this public repository.

Contributions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under MIT.
