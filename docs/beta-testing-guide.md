# Public beta testing guide — v0.4.2

[Open GeoConsolidate](https://mkalifardi.github.io/geoconsolidate/) · [Google Form](https://docs.google.com/forms/d/e/1FAIpQLSd5Ks-ivQy-ykoz2Nkq74qACBIatBjNIwyQ0GKEnK9FL1Winw/viewform) · [GitHub Issues](https://github.com/mkalifardi/geoconsolidate/issues/new/choose)

GeoConsolidate is a preliminary PVD and preloading analysis tool. Test with synthetic or authorized inputs only. Independent engineering review is required for real design decisions.

## Suggested tests
| Module | Try | Check |
|---|---|---|
| Soil | Add layers, change groundwater and OCR | Depth boundaries, effective stress, units |
| Loading | Switch all five shapes and vary dimensions | Relevant inputs, plan/section labels, stress trends |
| PVD | Switch pattern, spacing, depth or disable drains | Quantities, treated depth, consolidation trends |
| Settlement | Compare simple NC/OC cases | Settlement against independent calculations |
| Sensitivity | Sweep one design variable | Trends, invalid inputs, consistency |
| Monitoring | Load synthetic example; vary start/end and interval | Selected samples, pairs, fit and forecast |
| Files | Export and reopen synthetic JSON, export CSV | Reproducibility and units |

For calculation checks, use [benchmark cases](../tests/benchmark-cases.md) and [calculation methods](calculation-methods.md).

## Submit a report
1. Record the version, browser, operating system and module.
2. Search existing issues; comment on a matching issue instead of duplicating it.
3. Choose the appropriate structured issue form.
4. Include expected and actual results, steps, units and a minimal reproducible example.
5. Remove confidential and personal information from all attachments. Exported JSON may contain project names and monitoring data.
6. Submit through GitHub with an account, or use the Google Form without a GitHub account. Anonymized technical feedback is published only with permission.

Feedback is reviewed as time permits; no response time or implementation commitment is guaranteed.

## Before testing
Allow 10–20 minutes. Start with the synthetic example, record the version displayed in the header, and export a copy of the model before changing inputs. Change one variable at a time and document the expected trend. For monitoring, select a constant-preload period; compare the selected samples and regression fit rather than judging only the forecast. Never use beta output alone to authorize construction or surcharge removal.

## Feedback without GitHub
Use the [public beta feedback form](https://docs.google.com/forms/d/e/1FAIpQLSd5Ks-ivQy-ykoz2Nkq74qACBIatBjNIwyQ0GKEnK9FL1Winw/viewform). Responses go to a private feedback register. Contact details are optional; consent is required before anonymized technical feedback is published on GitHub. Do not submit confidential project information.
