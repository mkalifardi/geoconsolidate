# Engineering verification results

## Initial verification — 2026-12-15

- Tested commit: 0e8d519c425d0c319236badf294bf78711242995
- Application Git blob: 520d11e13d888ff7956ab8806243315abf88b188
- [GitHub Actions run 49461403036](https://github.com/mkalifardi/geoconsolidate/actions/runs/49461403036): completed successfully.
- Independent local Node.js 22.16.0 execution: 21 passed, 0 failed, using equivalent tests and source matching the application Git blob.
- Reproduce: `node --test tests/engineering.test.cjs` from repository root.

## Circular load benchmark

Uniform 100 kPa, radius 10 m, centreline. Relative tolerance 1%.

| Depth (m) | Analytical (kPa) | Computed (kPa) | Absolute relative error (%) |
|---:|---:|---:|---:|
| 2 | 99.245707 | 99.249434 | 0.003755 |
| 5 | 91.055728 | 91.092491 | 0.040374 |
| 10 | 64.644661 | 64.735461 | 0.140461 |
| 15 | 42.396518 | 42.487538 | 0.214688 |
| 20 | 28.445825 | 28.519306 | 0.258322 |
| 30 | 14.618503 | 14.662338 | 0.299859 |

Maximum error 0.299859%; all six depths pass. The masked midpoint grid produces small positive errors in this case. This is not proof of convergence or accuracy at arbitrary depths and off-centre locations.

## Other cases passed
NC and OC compression including yield transition; strip loading; vertical consolidation including early time; combined consolidation; square and triangular quantities; synthetic Asaoka regression; zero load; simplified Hansbo response; partial penetration; monotonic bounded ramp settlement; disabled PVD.

## Scope and remaining work
Tests execute actual inline JavaScript in a Node VM with minimal DOM stubs. Browser end-to-end interactions are not verified. Remaining tasks include mesh and time-step convergence, near-surface and off-centre stresses, rectangular loads, embankment volumes, independent finite-n Barron comparisons, additional invalid-input checks, and independent field validation. The 1% stress tolerance is a proposed numerical benchmark threshold, not an engineering acceptance criterion. The application remains experimental and is not certified for construction decisions.
