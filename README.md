# GeoConsolidate

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25406289.svg)](https://doi.org/10.5281/zenodo.25406289)
**Ground Improvement & Consolidation Analysis** — an open-source, browser-based analytical screening tool for ground improvement, soil consolidation, PVD and preloading, spatial stratigraphy, and settlement monitoring.

[Launch application](https://mkalifardi.github.io/geoconsolidate/) | [Calculation methods](docs/calculation-methods.md) | [User guide](docs/user-guide.md) | [Verification](docs/verification-and-validation.md)

## Public beta — feedback welcome
Try the application using synthetic or authorized data. Report bugs, calculation discrepancies, usability issues, feature requests or independent benchmark cases through [structured GitHub issue forms](https://github.com/mkalifardi/geoconsolidate/issues/new/choose). For feedback without a GitHub account, use the [beta feedback form](https://docs.google.com/forms/d/e/1FAIpQLSd5Ks-ivQy-ykoz2Nkq74qACBIatBjNIwyQ0GKEnK9FL1Winw/viewform). A GitHub account is required only to submit public GitHub issues. Issues and attachments are public; do not include confidential or personal information.

[Beta testing guide](docs/beta-testing-guide.md) | [Feedback policy](docs/feedback-policy.md) | [Release notes](docs/releases/v0.4.6.md) | [Automated verification](https://github.com/mkalifardi/geoconsolidate/actions/workflows/verification.yml)

[Screenshot workflow](https://github.com/mkalifardi/geoconsolidate/actions/workflows/screenshots.yml) | [Feedback intake and project setup](docs/community-workflow.md) | [Development board](https://github.com/users/mkalifardi/projects/2) | [Engineering backlog](https://github.com/mkalifardi/geoconsolidate/issues)

## Features
- Editable layered soil profile, groundwater and compressibility parameters.
- Rectangular, square, circular, infinite strip and sloping embankment loads; shape-specific inputs, dimensioned plan and section views, drawing scale controls, and spatial Section A–A with interpreted soil, groundwater and nominal PVD penetration.
- Boussinesq stress distribution, primary NC/OC settlement and staged ramp consolidation.
- Triangular/square PVD geometry, smear resistance, partial penetration and sensitivity analysis.
- Multiple borehole profiles, coordinate-linked observation points, independent monitoring histories, shared load/PVD settings, interactive site plan, editable location rows, projected multi-borehole stratigraphy and spatial comparison CSV.
- Optional correlated-layer inverse distance weighting (IDW) and interpreted transects; source weights, exterior estimates and local compressible thickness within/outside PVD penetration are identified. Legacy assigned-profile mode remains available.
- Monitoring CSV paste, interactive Asaoka and conventional hyperbolic regression, forecasts and interval sensitivity, JSON model import/export, results CSV and printable report.

## Getting started
Open index.html locally in a modern browser. No build process, external libraries, backend or API keys are required. To publish, enable Settings > Pages > Deploy from a branch > main / (root). All shipped inputs are synthetic.

## Python engine (experimental)

Run the same analytical calculations and monitoring regressions locally using Python 3.10+; no third-party Python packages are required. Existing GitHub Pages functionality remains unchanged.

```bash
python -m geoconsolidate example -o model.json
python -m geoconsolidate analyze model.json --curve -o results.json
python -m unittest discover -s tests -p 'test_python*.py'
```

See the [Python guide](docs/python-guide.md) for API usage, browser JSON compatibility, monitoring CSV, units and verification limitations.

## Research use and citation

GeoConsolidate is available under the MIT License for academic research, teaching, independent verification and engineering screening. If you use the software in a publication, please cite it and report the exact version and Git commit used.

**Suggested citation (APA):** Kalifardi, M. (2026). *GeoConsolidate: Ground Improvement & Consolidation Analysis* (Version v0.4.6) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25406290

**In-text citation:** (Kalifardi, 2026).

**Archived version:** [v0.4.6 (10.5281/zenodo.25406290)](https://doi.org/10.5281/zenodo.25406290) | [All versions (10.5281/zenodo.25406289)](https://doi.org/10.5281/zenodo.25406289) | [Source snapshot](https://github.com/mkalifardi/geoconsolidate/tree/v0.4.6). Cite the version actually used in research, not an unarchived development commit.

[Research-use and citation guide](docs/research-and-citation.md) | [Citation metadata (CITATION.cff)](CITATION.cff) | [Bontang case study benchmark](docs/validation/bontang-2012.md)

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
Version 0.4.6 (Public Beta) — experimental spatial soil correlation and point-specific PVD analysis; 58 JavaScript verification tests passing locally. Field validation and convergence studies remain pending. Not a certified design tool. Do not use it as the sole basis for construction, surcharge removal, stability or acceptance decisions. Independent geotechnical review is required. No confidential site records should be committed to this public repository.

Contributions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under MIT.
