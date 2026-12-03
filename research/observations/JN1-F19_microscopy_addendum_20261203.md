# JN1-F19 — Spore-print microscopy integration addendum

- Intake/review date: 2026-12-03, America/New_York.
- Execution order: JHA-JN1-F19-001.
- Evidence: 16 researcher-supplied original PNGs, visually reviewed measurement overlays and the researcher's instrument configuration.
- Identification: unresolved; no species assignment is made by this addendum.
- Canonical evidence ledger: [microscopy-intake.json](../jn1-f19/microscopy-intake.json).

## Relationship to the existing record

This additive intake extends the existing JN1-F19 runtime accession. It does not create a second accession or replace the master dataset. The prior archived preparation photograph `JN1-19SP.JPG` and the Rutgers macro measurements remain intact: cap diameter 12.1 cm; stem top and middle diameters 2 cm; stem base diameter 1.4 cm; stem height 11.5 cm.

The [2026-12-02 preliminary laboratory note](JN1-F19_spore_print_microscopy_20261202.md) is preserved unchanged. Its statement that no microscopy images had been supplied describes that earlier intake. The present addendum documents the subsequently supplied originals. The earlier plan to prepare a water mount with a coverslip does not establish the completed mount medium for these captures.

## Original images and provenance

All original filenames, `JN1-F19 SPM (1).png` through `JN1-F19 SPM (16).png`, are retained under `assets/jn1-f19/microscopy/`. Their combined size is 29,657,108 bytes. All 16 have distinct SHA-256 hashes, none matched an existing repository image at intake, and each was byte-identical to its counterpart in the recovered integration ZIP. The ledger records each hash, byte count, pixel dimensions and derived preview.

Accession association comes from the researcher's supplied filenames and execution order. The files contain no embedded accession or calibration metadata. Capture dates are unknown. The ZIP supplied original bytes; its preliminary annotation inventory was corrected by reviewing the actual images.

Gallery previews are deterministic WebP conversions, resized proportionally within 640 × 640 pixels using Lanczos resampling, quality 90 and method 6 (Pillow 13.0.0). The 16 previews total 1,383,940 bytes. They are for browsing; all measurement review refers to the unchanged original PNGs. Preview paths, hashes, dimensions and conversion parameters remain linked to their sources in the ledger.

Render's existing CDN can recompress image responses. A response with different bytes is a display derivative; the original repository files and their SHA-256 hashes remain the archival reference. Live validation checks exact source-text bytes and, if the CDN recompresses a PNG or preview, also requires identical decoded image pixels. No Cloudflare configuration is changed for this intake.

Nine images contain visible measurement overlays: **1, 4, 5, 6, 10, 11, 13, 14 and 15**. Seven are unannotated: **2, 3, 7, 8, 9, 12 and 16**.

Distinct files are not necessarily independent fields. Images 1/15/16 contain the same translated groups; 3/4 and 12/13 are unannotated/annotated counterparts; 10/11 repeat the same field with added annotations. Dense fields 4/5/6 and 12/13/14 may overlap beyond the secure matches. A total unique measured-spore count cannot be recovered reliably from the annotations alone.

## Microscopy configuration and calibration

| Property | Recorded value |
|---|---|
| Microscope | Motic BA310 |
| Camera | Moticam 2300 |
| Objective | Motic EF-N Plan 100× oil immersion |
| Objective magnification | 100× |
| Camera/display/digital magnification | Not supplied; not inferred from the objective |
| Preparation | Spore print microscopy |
| Mount medium | Completion not confirmed for these images |
| Measurement units | Micrometers (µm) |
| Calibration | User-reported 100× calibration; independent scale validation pending |

All 16 PNG metadata dictionaries are empty. No independently verifiable scale bar or µm-per-pixel metadata was found. Values below are transcribed software measurements, conditional on the reported calibration; they are not newly measured from pixels.

## Measurement review method

Every visible annotation is retained with source image, visible label (or null if obscured), exact decimal string, units, approximate original-image locator, supported axis and disposition. Locators help find the evidence and are not calibrated endpoints. The software uses the word “Length” for both longitudinal and transverse spans; axis assignment follows the visible segment and spore outline.

No missing digits were inferred. A readable number with ambiguous endpoints or object assignment is retained for review, not silently admitted to statistics. Short edge/internal spans are retained as excluded evidence; they do not establish reliable wall thickness. Pairing requires a recognizable individual, matching neighbors and internal features across views, plus explicit dimensions on that individual. Adjacent labels alone do not establish a pair.

The ledger contains **185 visible annotations**, of which **179 have fully readable numerical values**:

| Disposition | Count | Statistical treatment |
|---|---:|---|
| Accepted readable whole-spore spans | 134 | Annotation ranges; only four source spans form the two confirmed pairs |
| Human review required | 30 | Excluded from ranges and paired statistics; six numerical values are incomplete |
| Short/partial segments excluded | 18 | Excluded from whole-spore and wall-thickness statistics |
| Exact repeated annotations | 3 | Image 11 L1–L3 duplicate image 10 L1–L3; excluded from accepted ranges and means |

“Accepted” describes legibility and a visually supportable whole-spore axis, conditional on calibration. It does not mean 134 independent spores or a validated population sample.

## Confirmed length–width pairs

The two matched individuals occur in images 1 and 15. Original image links are provided in the Atlas table and ledger.

| Spore | Length source | Length (µm) | Width source | Width (µm) | Q = L/W |
|---|---|---:|---|---:|---:|
| JN1-F19-SPM-P01 | Image 1, L2 | 10.54 | Image 15, L2 | 3.52 | 2.99431818 |
| JN1-F19-SPM-P02 | Image 1, L9 | 9.88 | Image 15, L13 | 3.54 | 2.79096045 |

For this **paired subset, n = 2**: length range **9.88–10.54 µm**, width range **3.52–3.54 µm**, mean length × mean width **10.21 × 3.53 µm**, Q range **2.79096045–2.99431818**, arithmetic mean Q **2.89263932**. Mean Q is the mean of individual L/W ratios. These are descriptive values for two confirmed individuals, not a representative population estimate.

The broader accepted annotation pool has length **7.30–11.56 µm across 35 annotations** and width **2.17–4.71 µm across 99 annotations**. Repeated views and remeasurements remain in this pool; these ranges must not be presented as independent-spore ranges with n = 134. No mean is calculated for this pool. Total unique measured spores is **not established**.

## Morphology and unresolved observations

Spores appear elongated ellipsoid to oblong, sometimes narrowly ellipsoid, with mild asymmetry or curvature in some orientations. Many contain refractive internal bodies and granular contents. Surfaces appear generally smooth at the supplied resolution; fine ornamentation cannot be resolved or excluded. Dense overlapping spores, particulate/tissue material and striated debris occur in several fields.

The yellow-green image cast and refractive halos prevent confident assignment of intrinsic pigmentation. Debris color does not establish spore-print color. Strong peripheral outlines do not independently establish biological wall thickness, and no numerical wall thickness is published. No taxonomic identification is assigned from morphological similarity.

## Reproducibility and release boundaries

The JSON ledger is the canonical source for this microscopy addition. The existing Atlas enrichment module is generated from it with:

```bash
python3 scripts/build_jn1_f19_microscopy.py
python3 scripts/build_jn1_f19_microscopy.py --check
node scripts/verify_jn1_f19_microscopy.cjs
node scripts/verify_atlas_images.cjs --decode
node tests/jn1-f19-microscopy.cjs
node scripts/verify_jn1_f19_microscopy.cjs --url https://jockey-hollow-atlas.onrender.com --report /tmp/jn1-f19-live-delivery.json
```

The generator validates image hashes, preserves decimal strings and computes Q and descriptive means from explicit source references. The focused validation checks all 477 unrelated runtime records against the pre-integration baseline and preserves the existing JN1-F19 macro and archived preparation evidence. The interface uses the established specimen component, Microscopy gallery filter and English-source fallback under the optional German interface.

The requested production destination is the existing Render static site, linked to `main`. Its empty build command and publish directory `.` require no compilation; static validation and live deployment verification are separate checks. This note records the scientific intake and integration methods, not an advance claim of successful deployment. The final release receipt records the actual commit, Render deployment and live verification results. Cloudflare/DNS configuration is outside this change and remains untouched.
