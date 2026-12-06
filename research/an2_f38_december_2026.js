window.applyF38Session = function (record) {
  record.decemberSession = {
  "date": "2026-12-05",
  "observer": "R.S.",
  "diameters": [
    4.93,
    4.07,
    4.92,
    4.68,
    2.77,
    6.85,
    5.13,
    4.45,
    3.95,
    3.32,
    4.55,
    4.73,
    4.41,
    4.57,
    5.67,
    4.05,
    4.31,
    6.23,
    5.56
  ],
  "pairs": [
    {
      "id": "P01",
      "width": 5.03,
      "length": 5.61,
      "q": 1.115,
      "note": "Original reported axes"
    },
    {
      "id": "P02",
      "width": 5.61,
      "length": 3.71,
      "q": null,
      "note": "Axis assignment requires verification"
    },
    {
      "id": "P03",
      "width": 3.69,
      "length": 5.53,
      "q": 1.499,
      "note": "Paired measurement"
    },
    {
      "id": "P04",
      "width": 4.67,
      "length": 4.82,
      "q": 1.032,
      "note": "Nearly spherical"
    },
    {
      "id": "P05",
      "width": 3.39,
      "length": 8.49,
      "q": 2.504,
      "note": "Ellipsoid-appearing"
    },
    {
      "id": "P06",
      "width": 3.17,
      "length": 8.84,
      "q": 2.789,
      "note": "Ellipsoid-appearing"
    }
  ],
  "diameterStats": {
    "n": 19,
    "min": 2.77,
    "max": 6.85,
    "mean": 4.692,
    "median": 4.57,
    "sampleSD": 0.951,
    "bins": {
      "2\u2013<3": 1,
      "3\u2013<4": 2,
      "4\u2013<5": 11,
      "5\u2013<6": 3,
      "6\u2013<7": 2
    }
  }
};
  const summary = record.summary;
  const formal = record.formalMorphology;
  record.status = 'Partial dataset · December 5 measurements reported; annotated originals pending.';
  record.sourceLine = 'Rutgers / Jockey Hollow. Two in-situ and five post-collection field-series photographs are accession-linked, including labeled specimen views. The September microscopy series and December 5 report are separate examinations.';
  summary['Growth / description'] = summary['Growth / Description'];
  delete summary['Growth / Description'];
  summary['Record type'] = 'Partial scientific dataset with paired field and laboratory photographs.';
  summary['Source completeness note'] = 'Historical field, specimen, preparation and microscopy photographs are present. December 5 preparation and measurement photographs await accession-linked intake. P02 axes and session-specific calibration evidence remain open.';
  summary['December 5 · equipment and preparation'] = 'R.S. used a Motic BA310 with Moticam 2300 and EF-N Plan 100×/1.25 Oil objective. Immersion oil was applied externally to the coverslip. Mounting medium unconfirmed. Measurements reported in µm. Wall thickness was not measured.';
  summary['December 5 · print on foil'] = 'R.S. observed a distinctly radial, light brown deposit with yellowish mustard tones on aluminum foil. The color was difficult to reproduce photographically.';
  summary['December 5 · microscopic morphology'] = 'R.S. observed predominantly globose to subglobose structures with apparent granularity and occasionally slightly angular contours. Two distinctly elongated, ellipsoid-appearing structures occurred in fields also containing globose forms. Tissue fragments complicated isolation. Surface ornamentation and a common organism of origin remain unconfirmed.';
  summary['Historical interpretation'] = 'Earlier accounts describe the measured September objects both as spores and as minute refractile bodies of unresolved identity. The original readings and interpretations below refer to the historical series; they are not pooled with the December structures.';
  for (const key of ['Size','Spores','Microscopy record']) {
    summary['Historical · '+key] = summary[key];
    delete summary[key];
  }
  Object.assign(formal, {
    'Habit / basidiome form':summary['Growth / description'],
    'Dimensions':'Rutgers workbook row 63: pileus 2.9 cm across; stipe 4.8 cm tall and 0.1 cm across at top, middle and base.',
    'Macroscopic color':summary.Color,'Pileus — form / profile':summary['Cap / Pileus'],
    'Pileus — surface / ornamentation':'Smooth, glabrous and slightly lustrous in the historical photographs.',
    'Pileus — margin':'Even in the historical views.',Hymenophore:summary.Hymenophore,Stipe:summary['Stem / Stipe'],
    'Veil structures':summary.Veil+' '+summary['Volva / Universal veil'],
    'Ecology / substrate':summary['Base / Substrate'],'Evidence / provenance':record.sourceLine
  });
  record.completeness = record.completeness.map(([label,value]) =>
    [/^(Spore measurement|Spore mean|Spore sample|Confirmed spores|Spore objective|Successful microscopic)/.test(label) ? 'Historical · '+label : label,value]);
};
