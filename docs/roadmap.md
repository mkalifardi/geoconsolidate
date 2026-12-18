# Roadmap

Current release: 0.4.6 Public Beta. Proposed future releases are subject to engineering review, dependencies and tester feedback. Verification takes priority over expanding scope.

[Development board](https://github.com/users/mkalifardi/projects/2) | [Engineering backlog](https://github.com/mkalifardi/geoconsolidate/issues)

| Version | Proposed scope | Issues |
|---|---|---|
| 0.5.0 | Numerical convergence, analytical benchmarks, independent spreadsheet and browser testing; conditional Hyperbolic Method enhancement | #1, #2, #3, #4, #5, #6, [#14](https://github.com/mkalifardi/geoconsolidate/issues/14) |
| 0.4.5 | Initial multiple-borehole and spatial observation workspace (browser); explicit profile assignments | #7 |
| 0.4.6 | Experimental correlated-layer IDW and local PVD coverage/settlement | #7 |
| 0.6.0 | Independent spatial validation, spatial PVD zoning review, Python batch spatial support, polygon and multiple loading footprints | #7, #8 |
| 0.7.0 | Actual multistage loading, secondary compression, unloading and rebound | #9, #10, #11 |
| 0.8.0 | Well resistance | #12 |
| 0.9.0 | Independent field monitoring validation | #13 |
| 1.0.0 | Independently reviewed, documented analytical research platform | Subject to validation and release review |

Additional previously proposed research directions remain candidates rather than committed release scope: inverse calibration, piezometer and inclinometer monitoring, PVD spacing/depth/duration optimization, and uncertainty analysis. Review after the initial verification work; do not treat proposed functionality as implemented.

Numerical tolerances in issues are proposed software verification targets, not construction acceptance criteria. Field validation planning may start earlier than its target release.

## Community-driven enhancement: observational settlement prediction

Issue [#14](https://github.com/mkalifardi/geoconsolidate/issues/14) originated from LinkedIn beta feedback. Proposed P1; target v0.5.0 conditional on verification readiness. Implement conventional inverse-slope regression first and review Tan (1995) combined-flow correction separately; defer the modified method if source review, independent benchmarks or applicability checks are incomplete. Compare against Asaoka on common monitoring data and settlement datums. Existing numerical verification issues #1–#6 retain priority; field validation remains tracked in #13. No implementation or validation is claimed by this roadmap update.
