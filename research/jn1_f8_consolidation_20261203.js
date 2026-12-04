// JHA-JN1-F8-001. Extend the photo record consolidated in PR 99 with the submitted microscopy.
(() => {
  const record = window.ATLAS_DATA.find(item => item.code === "JN1-F8");
  const microscopy = "Seven spore-print microscopy exports document four fields. Three fields include both clean and measured views. Ryan Schüren reported abundant, closely packed, predominantly ellipsoidal spores with fairly even ends, smooth, thin-appearing walls and occasional slight curvature.";
  record.status = "Field, collected-specimen, laboratory, spore-print and microscopy evidence documented. Species identification remains unresolved.";
  record.sourceLine += " Ryan Schüren recorded the spore descriptions in his Atlas and laboratory notes and supplied seven accession-labelled microscopy images. He supplied and assigned seven collection JPEGs from the IMG_5753–IMG_5760 sequence to this accession. See the JN1-F8 sections of the 422-record active master and the Fungal Specimen Identification Atlas (reference PDF, pp. 521–522).";
  record.summary["Context / flesh"] = record.formalMorphology["Context / flesh"];
  record.summary.Spores = "Ryan Schüren describes abundant, closely packed, predominantly ellipsoidal spores with fairly even ends, smooth, thin-appearing walls and occasional slight curvature. The four photographed fields and three annotated views are available below.";
  record.summary.Color = "Schüren’s historical Atlas record describes a broad salmon-pink to pinkish-brown print with a dense, fine radial pattern. On December 3, 2026, he described an auburn-brown, cap-shaped deposit. Whether these observations refer to the same preparation is unresolved.";
  record.formalMorphology["Spore print / macroscopic deposit"] = record.summary.Color;
  record.summary["Microscopy record"] = microscopy;
  record.summary["Microscopy setup (reported)"] = "Motic BA310, Moticam 2300 and Motic EF-N Plan 100× oil-immersion objective. Schüren reports calibration at the 100× objective. The measured exports display readings in µm. A calibration reference and pixel scale are unavailable.";
  record.formalMorphology.Microscopy = microscopy;
  record.formalMorphology["Evidence / provenance"] = record.sourceLine;
  Object.assign(record.summary, {
    "Growth / description": "A cap and stipe are visible together beside decaying wood in four woodland views. Three collected-specimen views show the pore surface, stipe and base over accession-labelled foil. Two laboratory photographs also show cut material.",
    "Cap / Pileus": "The broad, low-convex cap appears muted rose-brown to brown. Its outline is uneven, with a raised portion on one side and localized damage along the margin. Darker patches are visible in the laboratory cap views.",
    "Hymenophore": "The underside has closely spaced, small pores. The pale tan to pinkish-brown pore surface has irregular darker marks. Their cause is unresolved.",
    "Stem / Stipe": "The stipe appears purplish brown with longitudinal markings. A paler area and adhering debris are visible near the base. A cut surface is visible in the laboratory views.",
    "Veil": "Spiderweb strands cross the field photographs. Veil characters remain unresolved.",
    "Base / Substrate": "In situ, the fruit body stands beside decaying wood among leaf litter and woody debris. Material adheres to the collected base. Its precise attachment and host are unresolved.",
    "Capture / collection date": "Camera and JPEG timestamps span August 18, 2026, 12:32:29–12:33:59, with no verified time zone. The collection date has not been independently recovered.",
    "Size": "Fruit-body dimensions have not been recovered. No physical scale is visible in the collection photographs. The microscope overlays contain 21 longitudinal spans of 8.63–12.19 µm and 56 transverse spans of 2.39–4.36 µm. These are separate annotation groups. Independent spore count and paired length-to-width ratios remain unresolved.",
    "Source completeness note": "The seven collection views match seven archived camera captures. The gallery also includes the historical print, two laboratory views and seven microscopy exports. Individual collection photographers are unrecorded. The microscopy ledger preserves 98 callouts, including 97 numeric readings."
  });
  Object.assign(record.formalMorphology, {
    "Habit / basidiome form": record.summary["Growth / description"],
    "Dimensions": record.summary["Size"],
    "Pileus — form / profile": record.summary["Cap / Pileus"],
    "Pileus — surface / ornamentation": record.summary["Cap / Pileus"],
    "Hymenophore": record.summary["Hymenophore"],
    "Stipe": record.summary["Stem / Stipe"],
    "Veil structures": record.summary["Veil"],
    "Ecology / substrate": record.summary["Base / Substrate"],
    "Macroscopic color": "Rose-brown to brown cap, pale tan to pinkish-brown pores and purplish-brown stipe.",
    "Pileus — margin": "Uneven edge visible in the field and specimen views."
  });
  record.completeness = record.completeness.map(([field, value]) => {
    if (field === "Microscopy imagery") return [field, "Yes"];
    if (field === "Measurements") return [field, "97 numeric microscopy callouts. Fruit-body dimensions not recovered."];
    if (field === "Wild / field imagery") return [field, "Yes"];
    return [field, value];
  });
  const sourceImages = [
  {
    "category": "Microscopy",
    "filename": "JN1-F8 SPM (1).png",
    "caption": "JN1-F8 spore-print microscopy, field A. Clean source field; matching annotated export is image 5. Ryan Schüren, Motic EF-N Plan 100× oil objective (reported).",
    "original": "assets/jn1-f8/microscopy/JN1-F8%20SPM%20(1).png",
    "thumb": "assets/jn1-f8/microscopy/thumbs/jn1-f8-spm-01.webp",
    "preferThumbnail": true
  },
  {
    "category": "Microscopy",
    "filename": "JN1-F8 SPM (2).png",
    "caption": "JN1-F8 spore-print microscopy, field B. Clean source field; matching annotated export is image 6. Ryan Schüren, Motic EF-N Plan 100× oil objective (reported).",
    "original": "assets/jn1-f8/microscopy/JN1-F8%20SPM%20(2).png",
    "thumb": "assets/jn1-f8/microscopy/thumbs/jn1-f8-spm-02.webp",
    "preferThumbnail": true
  },
  {
    "category": "Microscopy",
    "filename": "JN1-F8 SPM (3).png",
    "caption": "JN1-F8 spore-print microscopy, field C. Clean source field; matching annotated export is image 7. Ryan Schüren, Motic EF-N Plan 100× oil objective (reported).",
    "original": "assets/jn1-f8/microscopy/JN1-F8%20SPM%20(3).png",
    "thumb": "assets/jn1-f8/microscopy/thumbs/jn1-f8-spm-03.webp",
    "preferThumbnail": true
  },
  {
    "category": "Microscopy",
    "filename": "JN1-F8 SPM (4).png",
    "caption": "JN1-F8 spore-print microscopy, field D. Clean source field; no annotated counterpart supplied. Ryan Schüren, Motic EF-N Plan 100× oil objective (reported).",
    "original": "assets/jn1-f8/microscopy/JN1-F8%20SPM%20(4).png",
    "thumb": "assets/jn1-f8/microscopy/thumbs/jn1-f8-spm-04.webp",
    "preferThumbnail": true
  },
  {
    "category": "Microscopy",
    "filename": "JN1-F8 SPM (5).png",
    "caption": "JN1-F8 spore-print microscopy, field A. Original annotated export; same field as source image 1. Ryan Schüren, Motic EF-N Plan 100× oil objective (reported).",
    "original": "assets/jn1-f8/microscopy/JN1-F8%20SPM%20(5).png",
    "thumb": "assets/jn1-f8/microscopy/thumbs/jn1-f8-spm-05.webp",
    "preferThumbnail": true
  },
  {
    "category": "Microscopy",
    "filename": "JN1-F8 SPM (6).png",
    "caption": "JN1-F8 spore-print microscopy, field B. Original annotated export; same field as source image 2. Ryan Schüren, Motic EF-N Plan 100× oil objective (reported).",
    "original": "assets/jn1-f8/microscopy/JN1-F8%20SPM%20(6).png",
    "thumb": "assets/jn1-f8/microscopy/thumbs/jn1-f8-spm-06.webp",
    "preferThumbnail": true
  },
  {
    "category": "Microscopy",
    "filename": "JN1-F8 SPM (7).png",
    "caption": "JN1-F8 spore-print microscopy, field C. Original annotated export; same field as source image 3. Ryan Schüren, Motic EF-N Plan 100× oil objective (reported).",
    "original": "assets/jn1-f8/microscopy/JN1-F8%20SPM%20(7).png",
    "thumb": "assets/jn1-f8/microscopy/thumbs/jn1-f8-spm-07.webp",
    "preferThumbnail": true
  }
];
  const collectionViews = [
    ["IMG_5753.jpg", "Wild / field context", "Wider field view showing the cap, margin, and partially visible stipe beside decaying wood, with leaf litter and environmental spiderweb strands."],
    ["IMG_5754.jpg", "Wild / field context", "Oblique field view of the cap and margin beside decaying wood, with surrounding leaf litter, twigs, and environmental spiderweb strands."],
    ["IMG_5755.jpg", "Wild / field context", "Low-angle field view of the poroid underside, cap margin, and stipe; environmental spiderweb strands cross the foreground."],
    ["IMG_5756.jpg", "Wild / field context", "Higher oblique field view of the cap surface and outline beside decaying wood; surrounding woody debris and leaf litter remain visible."],
    ["IMG_5757.jpg", "Source macro / specimen", "Alternate collected-specimen view over labeled foil, showing the poroid underside and stipe; the handwritten JN1 / F8 label is legible."],
    ["IMG_5758.jpg", "Source macro / specimen", "Collected specimen held over labeled foil, showing the poroid underside, stipe, and material adhering near its base; JN1 / F8 is legible."],
    ["IMG_5760.jpg", "Source macro / specimen", "Close view of the collected specimen’s poroid underside and upper stipe, held over foil with the handwritten JN1 / F8 label visible."]
  ];
  for (const [filename, category, view] of collectionViews) {
    const original = "assets/jn1-f8/collection/" + filename;
    record.images.push({filename, category, original, thumb: original, caption: view + " Supplied by Ryan Schüren. Photographer unrecorded."});
  }
  record.images.push(...sourceImages);
  record.microscopy = {
  "title": "JN1-F8 spore-print microscopy",
  "equipment": {
    "microscope": "Motic BA310",
    "camera": "Moticam 2300",
    "objective": "Motic EF-N Plan 100× oil immersion",
    "magnification_objective_x": 100,
    "display_magnification": null,
    "calibration_status": "Owner reports calibration at the 100× objective. Micrometre values are transcribed from the original overlays. A calibration reference and pixel scale were not supplied.",
    "preparation": "Spore print; mount method and stain unrecorded.",
    "mount_medium": null
  },
  "summary": [
    {
      "label": "Photographic evidence",
      "value": "Seven original PNG exports cover four fields. Three fields have both a clean and a measured view. The fourth has a clean view only. Numerous elongated, ellipsoidal profiles are visible, often closely packed and overlapping."
    },
    {
      "label": "Researcher observation",
      "value": "December 3 notes describe fairly even ends, smooth walls, occasional slight curvature and thin-appearing walls. Wall thickness was not established numerically."
    },
    {
      "label": "Interpretable length spans",
      "value": "21 spans; 8.63–12.19 µm. Median 10.33 µm. Researcher-reported calibration."
    },
    {
      "label": "Interpretable width spans",
      "value": "56 spans; 2.39–4.36 µm. Median 3.19 µm. Researcher-reported calibration."
    }
  ],
  "measurement_note": "98 visible callouts; 97 complete numerical readouts. Counts refer to annotations. Only spans with interpretable axes enter the descriptive summaries.",
  "paired_spores": [],
  "accepted_span_statistics_um": {
    "length": {
      "annotations": 21,
      "min": 8.63,
      "max": 12.19,
      "mean": 10.346,
      "median": 10.33
    },
    "width": {
      "annotations": 56,
      "min": 2.39,
      "max": 4.36,
      "mean": 3.183,
      "median": 3.19
    }
  },
  "review_notes": [
    "No same-spore length and width pair was independently verified. Q and an independent spore count remain unreported.",
    "Overlapping or clipped callouts remain flagged. An index gap does not supply a missing measurement.",
    "Clean and annotated matches were identified from matching spore arrangements. They represent repeated views of a field."
  ],
  "provenance": [
    {
      "label": "Accession source and measurement manifest",
      "url": "research/jn1-f8/photo-manifest.json"
    }
  ]
};
  const overlayRows = [
    [5, "L1", "3.60", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L2", "3.39", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L3", "10.33", "length", "accepted", "Longitudinal span visible on a spore."],
    [5, "L4", "2.76", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [5, "L5", "9.46", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [5, "L6", "2.53", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L7", "9.20", "length", "accepted", "Longitudinal span visible on a spore."],
    [5, "L8", "2.39", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L9", "4.00", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L10", "10.61", "length", "accepted", "Longitudinal span visible on a spore."],
    [5, "L11", "2.51", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [5, "L12", "2.39", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L13", "9.76", "length", "accepted", "Longitudinal span visible on a spore."],
    [5, "L14", "9.98", "length", "accepted", "Longitudinal span visible on a spore."],
    [5, "L15", "2.81", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L16", "9.24", "length", "accepted", "Longitudinal span visible on a spore."],
    [5, "L17", "3.33", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L19", "0.59", "feature", "review", "Short span, 0.59 µm. The image does not establish a wall-thickness measurement."],
    [5, "L20", "3.49", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L21", "2.92", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L22", "3.29", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L23", "10.39", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [5, "L24", "2.63", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L25", "3.64", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [5, "L26", "2.97", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L27", "2.59", "width", "accepted", "Transverse span visible on a spore."],
    [5, "L28", "2.86", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L1", "3.43", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L2", "9.92", "length", "accepted", "Longitudinal span visible on a spore."],
    [6, "L3", "2.99", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L4", "11.31", "length", "accepted", "Longitudinal span visible on a spore."],
    [6, "L5", "3.40", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L6", "2.88", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L7", "10.53", "length", "accepted", "Longitudinal span visible on a spore."],
    [6, "L8", "3.01", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L9", "3.79", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L10", "3.29", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L11", "3.52", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L12", "3.21", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L13", "9.55", "length", "accepted", "Longitudinal span visible on a spore."],
    [6, "L14", "3.26", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L15", "2.99", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L16", "3.21", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L17", "8.70", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L18", "2.55", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L19", "3.70", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L20", "3.23", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L21", "3.77", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L22", "2.98", "unresolved", "review", "Foreground callout partly covers this label. Readout legible; anatomical assignment unresolved."],
    [6, "L23", "11.01", "length", "accepted", "Longitudinal span visible on a spore."],
    [6, "L24", "2.81", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L25", "2.78", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L26", "10.79", "length", "accepted", "Longitudinal span visible on a spore."],
    [6, "L27", "3.67", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L28", "3.19", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L29", "2.81", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L30", "4.36", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L31", "3.02", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L32", "2.76", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L33", "2.99", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L34", "3.29", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L35", "3.02", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L36", "2.92", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L37", "3.18", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L38", "2.66", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L39", "3.17", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L40", "3.46", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [6, "L41", "3.44", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L42", "3.19", "width", "accepted", "Transverse span visible on a spore."],
    [6, "L43", "2.51", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [7, "L1", "11.13", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L2", "3.67", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L3", "8.63", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L4", "2.41", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L5", "10.36", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L6", "11.44", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "…7 (partly occluded)", "2.76", "unresolved", "review", "Foreground callout partly covers this label. Readout legible; anatomical assignment unresolved."],
    [7, "L8", "4.12", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L9", "3.80", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L10", "10.01", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [7, "L11", "3.39", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L12", "12.19", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L13", null, "unresolved", "review", "Label extends past the right edge. Only the prefix “10” is visible; the value is unresolved."],
    [7, "L14", "3.32", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [7, "L15", "11.25", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L16", "10.12", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L17", "3.03", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L18", "3.07", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L19", "8.35", "unresolved", "review", "Readout transcribed; endpoints or anatomical assignment require review."],
    [7, "L20", "2.51", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L21", "2.80", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L22", "10.19", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L23", "9.73", "length", "accepted", "Longitudinal span visible on a spore."],
    [7, "L24", "2.96", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L25", "3.09", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L26", "3.65", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L27", "3.58", "width", "accepted", "Transverse span visible on a spore."],
    [7, "L28", "3.71", "width", "accepted", "Transverse span visible on a spore."]
  ];
  record.microscopy.measurements = overlayRows.map(([sequence, label, value, axis, status, note]) => ({
    id: label.startsWith("…") ? "F7-partial-7" : "F" + sequence + "-" + label,
    image_sequence: sequence, label, displayed_value: value, axis, status, note, units: "µm",
    source_url: sourceImages[sequence - 1].original
  }));
})();
