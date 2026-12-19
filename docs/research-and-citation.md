# Research use and citation

GeoConsolidate is available for use in academic research, teaching, independent verification and engineering screening under the [MIT License](../LICENSE). You may use, modify and redistribute the software under that license, including its copyright and permission notice where required. Citation is requested as scholarly attribution, not an additional licensing condition.

## Suggested citation (version 0.4.6, Public Beta)

**APA style**

Kalifardi, M. (2026). *GeoConsolidate: Ground Improvement & Consolidation Analysis* (Version v0.4.6) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25406290

**IEEE style**

M. Kalifardi, *GeoConsolidate: Ground Improvement & Consolidation Analysis*, ver. 0.4.6, 2026, Zenodo. doi: 10.5281/zenodo.25406290.

**BibTeX**

```bibtex
@misc{kalifardi2026geoconsolidate,
  author       = {Kalifardi, Muhammad},
  title        = {{GeoConsolidate}: Ground Improvement \& Consolidation Analysis},
  year         = {2026},
  howpublished = {Computer software, version 0.4.6 (Public Beta)},
  doi          = {10.5281/zenodo.25406290},
  url          = {https://doi.org/10.5281/zenodo.25406290},
  publisher    = {Zenodo},
  note         = {MIT License}
}
```

**In-text citation:** (Kalifardi, 2026).

Machine-readable citation metadata: [CITATION.cff](../CITATION.cff). GitHub provides citation export through its repository citation control. Adapt these examples to the journal's required style and to the actual software version used. The project recognizes contributions through its repository history. The verified Zenodo archive was published on 19 December 2026.

## Persistent identifiers

| Identifier | DOI | Use |
|---|---|---|
| Version v0.4.6 | [10.5281/zenodo.25406290](https://doi.org/10.5281/zenodo.25406290) | Cite the exact archived release in research. |
| Concept (all versions) | [10.5281/zenodo.25406289](https://doi.org/10.5281/zenodo.25406289) | Refer to the evolving project across releases. |

Archived source: [GitHub tag v0.4.6](https://github.com/mkalifardi/geoconsolidate/tree/v0.4.6), commit [`8b2c8f6cf995abb80be52f9436b5ed32628e3c90`](https://github.com/mkalifardi/geoconsolidate/commit/8b2c8f6cf995abb80be52f9436b5ed32628e3c90). The DOI identifies that immutable archive, not changes made to the main branch afterward. For each future release, use its own version DOI; update or remove the prior version DOI from `CITATION.cff` before packaging a new release, then add the new verified DOI after archiving.

The subtitle was previously *PVD & Preloading Design*. Earlier citations remain valid for the corresponding software snapshot; the software name, repository URL and version history are unchanged.

## Reporting the software in a paper

For reproducibility, record the following in the methods section, data availability statement or supplementary material:

- GeoConsolidate version and exact Git commit SHA, with a link to that commit. The public beta can change without a version increment.
- Execution date and browser or Python engine, as applicable.
- Input model JSON, authorized monitoring data, selected loading stage, analysis windows, fitting settings, and units.
- The consolidation and observational methods actually used, their underlying theoretical references, and relevant assumptions.
- Independent checks against analytical solutions, published cases or measured field data, including discrepancies and sensitivity.

Example methods statement (adapt to the work actually performed):

> Settlement and consolidation estimates were evaluated using GeoConsolidate (Kalifardi, 2026), version 0.4.6 [insert exact commit SHA]. The adopted model parameters, assumptions and analysis settings are reported in the supplementary material. The predictions were compared with [describe the independent benchmark or measurements and results].

Citing GeoConsolidate does not replace citations to the original theoretical methods or to the sources of the data. See [references](references.md), [calculation methods](calculation-methods.md), [assumptions and limitations](assumptions-and-limitations.md), [verification and validation](verification-and-validation.md), and the [Bontang observational benchmark](validation/bontang-2012.md) for an example of transparent comparison against published results.

## Research collaboration

Independent benchmark cases, replication studies and technical feedback are welcome via [GitHub issues](https://github.com/mkalifardi/geoconsolidate/issues/new/choose) or the [feedback form](https://docs.google.com/forms/d/e/1FAIpQLSd5Ks-ivQy-ykoz2Nkq74qACBIatBjNIwyQ0GKEnK9FL1Winw/viewform). Share only information for which you have permission. Public beta software is not certified for design or construction acceptance; independent geotechnical review remains essential.
