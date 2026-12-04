// JHA-JN1-F31-001. The historical fruit-body dimensions remain in MEASUREMENT_DATA.
(() => {
  const researcher = "Ryan Schüren";
  const captions = [
    "Scattered granular aggregates and two adjacent outlined structures near the lower edge.",
    "A heterogeneous field with clusters of small particles between larger fragments.",
    "Dense brown material, granular clusters and elongated material near the edge of the field."
  ];
  const imageEvidence = [
    {
      "width": 1086,
      "height": 811,
      "sha256": "b28fcd3201e018055ba56211150d6dc11e69b2cd9e55b64c128f64f2c5bbd035",
      "preview_sha256": "d455e7b05c6d4cf3b0ddb691aa613c1045ebf9c4aaff9bf3faeb4e660be02ba0"
    },
    {
      "width": 1086,
      "height": 797,
      "sha256": "e4d3e2fb1947d0acf4d5331bbf2a44ab9a05c009c745e3078913c56bca80269f",
      "preview_sha256": "61ead2255385ee507fbd16146d049e084b9c040b01e00210f86746954654d938"
    },
    {
      "width": 1085,
      "height": 809,
      "sha256": "13c7800cacbaec3a02172fb65aefde6898c49f24298307ff077d0244120453d3",
      "preview_sha256": "5b85fc26f6c96dc064dceb7f81b5666f0547b061b2868eff986fa65969e27133"
    }
  ];
  const images = imageEvidence.map((file, index) => {
    const filename = `JN1-F31 SPM (${index + 1}).png`;
    return {
      filename,
      category: "Microscopy",
      original: "assets/jn1-f31/microscopy/" + encodeURIComponent(filename),
      thumb: `assets/jn1-f31/microscopy/thumbs/jn1-f31-spm-0${index + 1}.webp`,
      preferThumbnail: true,
      caption: `SPM ${index + 1}. ${captions[index]} Micrograph by ${researcher}.`,
      ...file
    };
  });
  const fieldImages = [
  {
    "filename": "IMG_5933(2).jpg",
    "original": "assets/jn1-f31/field/IMG_5933(2).jpg",
    "thumb": "assets/jn1-f31/field/thumbs/img_5933.webp",
    "sha256": "3c814f6847865fd8ac569ffa6e92158d173163f6a3868ec8db654034fc736996",
    "caption": "Ventral view on labeled foil. Radial pale lamellae and basal debris are visible. Rutgers Research Team — Jockey Hollow Park.",
    "category": "Rutgers field specimen documentation",
    "preferThumbnail": true
  },
  {
    "filename": "IMG_5934(2).jpg",
    "original": "assets/jn1-f31/field/IMG_5934(2).jpg",
    "thumb": "assets/jn1-f31/field/thumbs/img_5934.webp",
    "sha256": "ade3d27a88c24aa8b22c76070608bb978484ea9c8afeb2b26935e0d09d829e25",
    "caption": "Dorsal view. Brown cap with radial texture, an irregular margin and localized pale areas. Rutgers Research Team — Jockey Hollow Park.",
    "category": "Rutgers field specimen documentation",
    "preferThumbnail": true
  },
  {
    "filename": "IMG_5935(2).jpg",
    "original": "assets/jn1-f31/field/IMG_5935(2).jpg",
    "thumb": "assets/jn1-f31/field/thumbs/img_5935.webp",
    "sha256": "0f076131c804eaed66362e66e0d2ce8fcb2dbccbf25841ff7b729268705b20f0",
    "caption": "Lateral view of the broad cap profile, pale lamellae and stipe above labeled foil. Rutgers Research Team — Jockey Hollow Park.",
    "category": "Rutgers field specimen documentation",
    "preferThumbnail": true
  },
  {
    "filename": "IMG_5936(2).jpg",
    "original": "assets/jn1-f31/field/IMG_5936(2).jpg",
    "thumb": "assets/jn1-f31/field/thumbs/img_5936.webp",
    "sha256": "cbcb82b1c6b7d0f81beb389311715184cd35c4b21c9a094434a0968205333d7a",
    "caption": "Lateral view of the stipe, lamellae and debris adhering near the base. Rutgers Research Team — Jockey Hollow Park.",
    "category": "Rutgers field specimen documentation",
    "preferThumbnail": true
  },
  {
    "filename": "IMG_5937(1).jpg",
    "original": "assets/jn1-f31/field/IMG_5937(1).jpg",
    "thumb": "assets/jn1-f31/field/thumbs/img_5937.webp",
    "sha256": "0b65239b13f2f9d2a54e8353b29dc7ec03ff67c1e90e76f5a4898d5f16e7246e",
    "caption": "Close view of the lamellae near the stipe. The attachment type remains uncertain. Rutgers Research Team — Jockey Hollow Park.",
    "category": "Rutgers field specimen documentation",
    "preferThumbnail": true
  },
  {
    "filename": "IMG_5938(2).jpg",
    "original": "assets/jn1-f31/field/IMG_5938(2).jpg",
    "thumb": "assets/jn1-f31/field/thumbs/img_5938.webp",
    "sha256": "a3e8bf4969b54d79ec877ce3f3b9e22ea8d8b599ee0afe0b454ad71d1d9e0d73",
    "caption": "Close view of cream to pale ivory lamellae, with shorter lamellae interspersed. Rutgers Research Team — Jockey Hollow Park.",
    "category": "Rutgers field specimen documentation",
    "preferThumbnail": true
  }
];
  const source = "Rutgers_Mycology_Measurements_Master.xlsx, Rutgers Measurements, A85:G85. The sample ID is recorded as “JN1 F31”.";
  const provisional = [
    {suspected_spore: 1, length_um: 9.58, width_um: null, width_candidates_um: [2.76, 7.76], q: null},
    {suspected_spore: 2, length_um: 10.74, width_um: 3.90, q: 2.75}
  ];
  const [first, second] = provisional;
  const registry = window.SPECIMEN_ENRICHMENTS ||= {};
  registry["JN1-F31"] = {
    status: "Partial data set. Six Rutgers field specimen photographs, historical fruit-body dimensions and three spore-print micrographs are available. Two suspected spores were measured provisionally. Identification remains unresolved.",
    sourceLine: `${source} ${researcher} supplied the microscopy photographs and laboratory account for JHA-JN1-F31-001, December 4, 2026.`,
    summary: {
      "Field examination": "Rutgers Research Team — Jockey Hollow Park, New Jersey. Six views show a collected specimen examined on foil. The collection date and original growth substrate remain unresolved.",
      "Photographic morphology": "The broad, approximately flattened pileus appears brown to grayish brown, with radial texture, damage at the margin and pale exposed areas. Cream to ivory lamellae radiate toward the margin, with apparent lamellulae. Attachment is uncertain. The pale, approximately cylindrical stipe appears longitudinally fibrillose, with soil and organic debris at its base. Odor, taste, consistency, bruising and chemical reactions remain undocumented.",
      "Cap / Pileus": "The historical workbook records a cap diameter of 8.5 cm.",
      "Stem / Stipe": "The stipe was 6.4 cm high. Its diameter was 0.9 cm at the top, 0.9 cm at the middle and 0.5 cm at the base.",
      "Spore print / macroscopic deposit": "Ryan Schüren observed an abundant brownish-tan deposit on the collection foil.",
      "Microscopy record": "Two water mounts yielded three photographs of mixed material. Individual spores were difficult to isolate.",
      "Measurement provenance": source
    },
    completeness: [
      ["Measurement data", "Yes"], ["Master dossier present", "No"],
      ["Microscopy imagery", "Yes"], ["Spore-print imagery", "No"],
      ["Wild / field imagery", "Yes — collected specimen"], ["Embedded/source imagery", "Yes"]
    ],
    images: [...fieldImages, ...images],
    microscopy: {
      title: "JN1-F31 spore-print microscopy",
      researcher,
      units: "µm",
      mount_count: 2,
      provisional_measurements: provisional,
      equipment: {
        microscope: "Motic BA310",
        camera: "Moticam 2300",
        objective: "Motic EF-N Plan 100×/1.25 Oil",
        magnification_objective_x: 100,
        calibration_status: "Researcher-reported calibration at the 100× objective. The three PNGs have no scale bar or numeric overlay.",
        mount_medium: "Water",
        preparation: "Two coverslip wet mounts of material from the collection foil."
      },
      summary: [
        {label: "Wet-mount observations", value: "Both preparations contained substantial heterogeneous material. Schüren noted granular aggregates, suspected pileus and hymenophore tissue, and possible extraneous plant matter. He located two suspected individual spores among the material."},
        {label: "Suspected spore 1", value: `Reported length ${first.length_um} µm. Width unresolved. The dictated alternatives were 2.76 and 7.76 µm. Q is undetermined.`},
        {label: "Suspected spore 2", value: `Reported length ${second.length_um} µm and width ${second.width_um.toFixed(2)} µm. Q = ${second.q.toFixed(2)} (length divided by width).`},
        {label: "Reported lengths", value: "Two suspected spores (n = 2). Mean length 10.16 µm. Observed interval 9.58–10.74 µm."}
      ],
      measurement_note: "The dimensions come from the researcher’s account. The three original fields preserve the microscopy session without identifying which individual objects were measured.",
      review_notes: [
        "The preparations and photographs document a technically successful session. The identity of the elongated structures and the tissue origins remain provisional.",
        "Recovering the first width requires an annotated original or the calibrated measurement log. The available images do not distinguish the two dictated values.",
        "The two suspected spores are insufficient to characterize species-level size or variation. The collection date, substrate and species identification remain unresolved in the reviewed sources."
      ],
      provenance: [
        {label: source},
        {label: "JHA-JN1-F31-001, December 4, 2026. Laboratory observations, instrument configuration and provisional readings supplied by Ryan Schüren."},
        ...images.map(image => ({url: image.original, label: image.filename + " · original PNG"}))
      ]
    }
  };
})();
