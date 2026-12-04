# MycoSim Upgrade Campaign - 2026-10-18

## Architecture: one consolidated laboratory
Retain the tabbed MycoSim workspace, one shared glossary, and distinct scientific models only when anatomy or scale warrants them. Do not duplicate renderers without resource profiling. Preserve Phase 9-12 and original specimen records.

## Sprint 1 - Automatic reliability: COMMITTED, CI outcome unverified
- Dependency-free Node contract tests protect modules, scientific caveats, glossary, and release HOLD rules.
- GitHub Actions runs contract checks before the Chromium/Playwright suite.
- Browser regression covers Phase 9-12, Phase 13, mobile layout, keyboard navigation and module deduplication.
- Traces and screenshots are configured for failing browser tests.

## Sprint 2 - Unified 3D orchestration: PLANNED
- Add shared lifecycle, camera and cleanup interfaces while keeping distinct scientifically meaningful meshes.
- Profile scene-switch latency, geometry allocations, and GPU memory before renderer consolidation.
- Gate on no lost controls and passing prior regressions.

## Sprint 3 - Evidence-aware scientific learning: PLANNED
- Link terminology, pronunciation, definitions, readback, and evidence metadata to one registry.
- Record DOI/PMID, preparation, model type, and evidence grade in source reviews.
- Treat oral exposure and Dectin-1 binding as an unresolved bridge; do not equate whole powder with PSK/PSP.

## Sprint 4 - Specimen realism and microscopy: PLANNED
- Age-resolved morphology, underside and substrate views, magnified cell/anatomy layers.
- Flag observed vs inferred vs schematic features.
- Require anatomical review and performance thresholds, no edible identification certification.

## Sprint 5 - Research integrity and cross-atlas exchange: PLANNED
- Versioned export/import schema with provenance, evidence levels and checksums.
- User-controlled transfers; no automatic personal-data uploads or implied remote sync.
- Contract compatibility, data integrity and privacy acceptance tests.

## Release decision
Prior user-run browser smoke results: Phase 9 21/21, Phase 10 20/20, Phase 11 17/17; Phase 12 local schema verified (no remote sync). This is historical baseline, NOT a new CI result. Phase 13 scientific, visual, screen reader, endurance and production acceptance remain conditional.
## Sprint 7 — Gill attachment at the stipe

| Event | Record |
| --- | --- |
| Order received | MYCOSIM-20261204-GILLS, December 4, 2026. The MycoSim campaign 6 release report precedes this sprint. |
| Intake | CodeDressing/Jockey_Hollow_Atlas, main, `7587d737e2dd63fb382ecf9313b23758307229f4`. |
| Implementation | The existing agaricoid renderer changes the full-length lamellae in place. The four-part exercise uses the same engine, with a radial section, two stages of seceding, hidden-label recall and local-only photograph interpretations. |
| Reference | E.C. Vellinga, illustrated glossary, printed p. 57, figure 30, details 18–29. The preceding figure 29 illustrates the pileus. |
| Photographs | The activity reuses JN1-F31 dorsal and near-stipe photographs credited to the Rutgers Research Team — Jockey Hollow Park. The published accession records uncertainty about the attachment. |
| Implementation commit | `d6b75ef059b9c0ba68c34129c2e981ffb54fe0d7` |
| Render release | `dep-dc9kgsmc6qcc73e8nn00` went live December 4 at 6:11 p.m. Eastern. |
| Live verification | Chromium completed Trace, Compare, Recall and Apply at 1220 × 820 with a keyboard and at 390 × 844 with touch emulation. Both runs passed the obscured-photo exercise, error replay and a separate explicit reset. Desktop recall also accepted both supported terms for the rounded-notch example. |

[Open the released practice](https://jockey-hollow-atlas.onrender.com/sandbox.html#gill-practice)

**Camera check.** From an off-center, panned and zoomed view, the normal attachment selector cycled through all eight choices twice per viewport. One pass used the external view and the other retained sectioning. All 32 switches preserved camera position, orientation, orbit target, zoom, projection and specimen transform within 10⁻⁷. The measured landmark displacement across each run was 0 CSS pixels. In all nine matched underside captures a 7 × 7 pixel patch at (233, 654) was identical. All nine matched sections likewise retained the patch at (237, 691). Coordinates are relative to the 860 × 820 desktop canvas.

**Evidence.** Eighteen unhighlighted production frames cover both views for every term and both stages of seceding. Nine published resources, including both Rutgers images, matched their Git bytes. All 22 MycoSim contracts passed. The public comparison below uses identical crops for the two examples.

![Free and adnexed gills seen from the same underside and section cameras](mycosim-gill-attachment-comparison.webp)

**Outstanding checks.** [Repository-wide run 47444569234](https://github.com/CodeDressing/Jockey_Hollow_Atlas/actions/runs/47444569234) stopped in the shared reader test at `tests/atlas-reader.cjs:180`. The test selects `natural:af_heart`, which the baseline reader menu does not offer. That failure precedes the workflow’s integrated simulation step. The gill-specific production tests ran independently. Touch verification used Chromium emulation. Physical-device testing remains open.
