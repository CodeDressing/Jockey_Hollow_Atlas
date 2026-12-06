// JHA-CAMPAIGN-010 · JN1-F24 only
(() => {
  const specimen = window.ATLAS_DATA.find(record => record.code === "JN1-F24");
  const images = [
  {
    "original": "assets/jn1-f24/microscopy/SPM-001.png",
    "sequence": 1,
    "filename": "JN1-F24 SPM (1).png",
    "companion": 2,
    "view": "unannotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-002.png",
    "sequence": 2,
    "filename": "JN1-F24 SPM (2).png",
    "companion": 1,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-003.png",
    "sequence": 3,
    "filename": "JN1-F24 SPM (3).png",
    "companion": null,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-004.png",
    "sequence": 4,
    "filename": "JN1-F24 SPM (4).png",
    "companion": 5,
    "view": "unannotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-005.png",
    "sequence": 5,
    "filename": "JN1-F24 SPM (5).png",
    "companion": 4,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-006.png",
    "sequence": 6,
    "filename": "JN1-F24 SPM (6).png",
    "companion": 7,
    "view": "unannotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-007.png",
    "sequence": 7,
    "filename": "JN1-F24 SPM (7).png",
    "companion": 6,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-008.png",
    "sequence": 8,
    "filename": "JN1-F24 SPM (8).png",
    "companion": 9,
    "view": "unannotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-009.png",
    "sequence": 9,
    "filename": "JN1-F24 SPM (9).png",
    "companion": 8,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-010.png",
    "sequence": 10,
    "filename": "JN1-F24 SPM (10).png",
    "companion": 11,
    "view": "unannotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-011.png",
    "sequence": 11,
    "filename": "JN1-F24 SPM (11).png",
    "companion": 10,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-012.png",
    "sequence": 12,
    "filename": "JN1-F24 SPM (12).png",
    "companion": 13,
    "view": "unannotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-013.png",
    "sequence": 13,
    "filename": "JN1-F24 SPM (13).png",
    "companion": 12,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-014.png",
    "sequence": 14,
    "filename": "JN1-F24 SPM (14).png",
    "companion": 15,
    "view": "unannotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-015.png",
    "sequence": 15,
    "filename": "JN1-F24 SPM (15).png",
    "companion": 14,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-016.png",
    "sequence": 16,
    "filename": "JN1-F24 SPM (16).png",
    "companion": null,
    "view": "annotated"
  },
  {
    "original": "assets/jn1-f24/microscopy/SPM-017.png",
    "sequence": 17,
    "filename": "JN1-F24 SPM (17).png",
    "companion": null,
    "view": "unannotated"
  }
];
  specimen.microscopy = {
  "title": "Spore print microscopy · December 6, 2026 · R.S.",
  "equipment": {
    "microscope": "Motic BA310 reported as the usual laboratory system",
    "camera": "Moticam 2300 reported as the usual camera",
    "objective": "Session-specific objective unverified",
    "calibration_status": "Software reports µm. The calibration profile for these captures is unverified.",
    "preparation": "Spore-print microscopy",
    "mount_medium": "Water wet mount under a coverslip, as recorded by R.S. Immersion oil was used."
  },
  "summary": [
    {
      "label": "Observed morphology",
      "value": "The fields show brown to dark brown, predominantly globose to subglobose bodies, singly, in pairs and in aggregates. Some have amber interiors or small marginal projections. Crowded fields contain granular material and filament-like structures."
    },
    {
      "label": "Descriptive sizes (displayed scale)",
      "value": "33 body-spanning lines in five sparse fields, one line per visible object within each field. Range 5.92–10.47 µm, mean 7.82, median 7.93, sample SD 1.04 µm. Counts in 1 µm intervals (lower bound inclusive): 5–<6: 2, 6–<7: 4, 7–<8: 13, 8–<9: 10, 9–<10: 3, 10–<11: 1."
    }
  ],
  "measurement_note": "64 software lines across nine annotated captures. Statistics omit crowded fields, two edge-cut bodies and one clipped label. Seven unannotated companions repeat their annotated fields. Total unique bodies across all images is undetermined.",
  "measurements": [
    {
      "id": "JN1-F24-SPM-002-L1",
      "image_sequence": 2,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-002.png",
      "displayed_value": "7.48",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-002-L2",
      "image_sequence": 2,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-002.png",
      "displayed_value": "7.54",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-002-L3",
      "image_sequence": 2,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-002.png",
      "displayed_value": "8.77",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-002-L4",
      "image_sequence": 2,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-002.png",
      "displayed_value": "8.64",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-003-L1",
      "image_sequence": 3,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-003.png",
      "displayed_value": "10.47",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-003-L2",
      "image_sequence": 3,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-003.png",
      "displayed_value": "9.55",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-003-L3",
      "image_sequence": 3,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-003.png",
      "displayed_value": null,
      "unit": "µm",
      "axis": "unresolved",
      "status": "review",
      "note": "Label ends at the right edge. Visible prefix 8.2… µm (unit inferred from adjacent labels)."
    },
    {
      "id": "JN1-F24-SPM-003-L4",
      "image_sequence": 3,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-003.png",
      "displayed_value": "8.56",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-003-L5",
      "image_sequence": 3,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-003.png",
      "displayed_value": "8.16",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-005-L1",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "6.63",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Object intersects the frame boundary."
    },
    {
      "id": "JN1-F24-SPM-005-L2",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "5.98",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-005-L3",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "6.41",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-005-L4",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "6.56",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-005-L5",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "7.97",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-005-L6",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "8.32",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-005-L7",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "8.38",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-005-L8",
      "image_sequence": 5,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-005.png",
      "displayed_value": "7.43",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L1",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "7.93",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L2",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "7.11",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L3",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "8.63",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L4",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "6.75",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L5",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "8.37",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L6",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "9.35",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L7",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "7.93",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L8",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "8.06",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L9",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "7.00",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-007-L10",
      "image_sequence": 7,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-007.png",
      "displayed_value": "7.56",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Object intersects the frame boundary."
    },
    {
      "id": "JN1-F24-SPM-009-L1",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "7.53",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L2",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "8.07",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L3",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "9.33",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L4",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "7.09",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L5",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "6.74",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L6",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "7.69",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L7",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "5.92",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L8",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "7.14",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-009-L9",
      "image_sequence": 9,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-009.png",
      "displayed_value": "7.31",
      "unit": "µm",
      "axis": "body_span",
      "status": "accepted",
      "note": "Body-spanning line in a sparse field. Direction follows the drawn line."
    },
    {
      "id": "JN1-F24-SPM-011-L1",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "8.23",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-011-L2",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "7.48",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-011-L3",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "8.13",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-011-L4",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "7.26",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-011-L5",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "6.79",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-011-L6",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "7.24",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-011-L7",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "6.81",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-011-L8",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "2.25",
      "unit": "µm",
      "axis": "feature",
      "status": "review",
      "note": "Local short feature. Its anatomical identity and endpoints require review."
    },
    {
      "id": "JN1-F24-SPM-011-L9",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "1.87",
      "unit": "µm",
      "axis": "feature",
      "status": "review",
      "note": "Local short feature. Its anatomical identity and endpoints require review."
    },
    {
      "id": "JN1-F24-SPM-011-L10",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "2.17",
      "unit": "µm",
      "axis": "feature",
      "status": "review",
      "note": "Local short feature. Its anatomical identity and endpoints require review."
    },
    {
      "id": "JN1-F24-SPM-011-L11",
      "image_sequence": 11,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-011.png",
      "displayed_value": "2.27",
      "unit": "µm",
      "axis": "feature",
      "status": "review",
      "note": "Local short feature. Its anatomical identity and endpoints require review."
    },
    {
      "id": "JN1-F24-SPM-013-L1",
      "image_sequence": 13,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-013.png",
      "displayed_value": "7.61",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-013-L2",
      "image_sequence": 13,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-013.png",
      "displayed_value": "7.39",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-013-L3",
      "image_sequence": 13,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-013.png",
      "displayed_value": "7.84",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-013-L4",
      "image_sequence": 13,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-013.png",
      "displayed_value": "8.45",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-013-L5",
      "image_sequence": 13,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-013.png",
      "displayed_value": "9.65",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L1",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "7.14",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L2",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "5.56",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L3",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "6.55",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L4",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "7.76",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L5",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "7.67",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L6",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "7.43",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L7",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "7.25",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L8",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "7.11",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-015-L9",
      "image_sequence": 15,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-015.png",
      "displayed_value": "7.29",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-016-L1",
      "image_sequence": 16,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-016.png",
      "displayed_value": "6.72",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-016-L2",
      "image_sequence": 16,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-016.png",
      "displayed_value": "7.62",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    },
    {
      "id": "JN1-F24-SPM-016-L3",
      "image_sequence": 16,
      "label": "Length",
      "source_url": "assets/jn1-f24/microscopy/SPM-016.png",
      "displayed_value": "5.71",
      "unit": "µm",
      "axis": "body_span",
      "status": "excluded",
      "note": "Crowded material or overlapping focal fields. Individual identity across frames is uncertain."
    }
  ],
  "review_notes": [
    "Wall ornamentation, the nature of marginal projections and species identity remain unresolved. No paired anatomical axes have been established."
  ],
  "provenance": [
    {
      "url": "research/jn1_f24_20261206.json",
      "label": "Original image manifest and SHA-256 checksums"
    },
    {
      "url": "research/jn1_f24_20261206.csv",
      "label": "Download the full measurement ledger"
    }
  ]
};

  for (const image of images) {
    const companion = image.companion ? ' Matching field in image ' + image.companion + '.' : '';
    window.DRIVE_PHOTOS.push({
      collection: 'JN1', family: 'JN', specimen: specimen.code, category: 'Microscopy',
      filename: image.filename, original: image.original, thumb: image.original,
      caption: 'R.S. · December 6, 2026 · Image ' + image.sequence + ', ' + image.view + '.' + companion
    });
    if (image.companion) specimen.microscopy.provenance.push({
      url: image.original, label: 'Compare field ' + Math.min(image.sequence, image.companion) + ' · ' + image.view + ' (image ' + image.sequence + ')'
    });
  }
  for (const row of specimen.completeness) {
    if (row[0] === 'Microscopy imagery') row[1] = '17 original-resolution images';
    if (row[0] === 'Measurements') row[1] = '64 image-linked lines, session calibration unverified';
  }
  specimen.microscopy.review_notes.push('R.S. recorded 32 diameters and four provisional wall thicknesses in the broader session. The 33 image-selected spans use a separate inclusion rule. An original line key is needed to reconcile the counts and assign the four short features.');
  const summary = specimen.summary;
  summary['December 6 laboratory observation'] = 'R.S. described a black radial print and located globose spores in the original water mount.';
  for (const key of ['Spores','Microscopy record','Source completeness note']) {
    summary['Historical print record · ' + key] = summary[key];
  }
  summary['Spores'] = specimen.microscopy.summary[0].value;
  summary['Microscopy record'] = 'R.S. supplied 17 December 6 images with 64 software measurement annotations.';
  summary['Source completeness note'] = 'Session calibration and active objective remain to be verified. Field morphology and taxonomic determination remain open.';
  specimen.status = 'Spore print and December 6 microscopy documented. Identification unresolved.';
  specimen.formalMorphology['Microscopy'] = summary['Spores'];
  specimen.formalMorphology['Spore print / macroscopic deposit'] = 'Dark circular deposit with a central gap on the historical print photograph.';
})();
