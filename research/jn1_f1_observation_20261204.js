// JHA-JN1-PARTIAL-001. The named laboratory account is independent of the historical print photo.
(() => {
  const specimen = window.ATLAS_DATA.find(record => record.code === "JN1-F1");
  specimen.status = "Spore-print attempt photographed. Later microscopy observations reported. Identification unresolved.";
  Object.assign(specimen.summary, {
    "Spores": "The historical photograph documents an inconclusive print attempt. The December 3 laboratory note describes a sparse preparation.",
    "Microscopy record": "Ryan Schüren reported seeing about five spores on December 3, 2026. No micrograph or measurement is linked to that report.",
    "Source completeness note": "One historical preparation photo and one dated observer account are available. Field and fruit-body photographs, micrographs and calibrated measurements remain outstanding."
  });
  Object.assign(specimen.formalMorphology, {
    "Spore print / macroscopic deposit": "The historical photograph documents an inconclusive print attempt. The December 3 laboratory note describes a sparse preparation.",
    "Microscopy": "Ryan Schüren reported seeing about five spores on December 3, 2026. No micrograph or measurement is linked to that report."
  });
  const print = specimen.images.find(photo => photo.filename === "JN1-F1SP.JPG");
  print.caption = "JN1-F1 historical spore-print attempt. The photograph shows a light surface with scattered debris and no clearly distinguishable deposit.";
  specimen.completeness = specimen.completeness.map(([label, value]) => [label, label === "Microscopy imagery" ? "No" : value]);
  const observation = "Ryan Schüren reported a sparse preparation and estimated that he saw about five spores, mostly globose to subglobose. He noted visible walls and a possibly crescent-like profile. He also reported abundant material he thought was plant debris.";
  specimen.sourceLine += " Ryan Schüren’s December 3, 2026 laboratory dictation records the later microscope observation.";
  specimen.formalMorphology["Evidence / provenance"] = specimen.sourceLine;
  specimen.microscopy = {
    title: "JN1-F1 microscopy observation",
    summary: [{label: "Ryan Schüren · December 3, 2026", value: observation}],
    measurement_note: "The estimated count refers to spores seen. No length, width, length-to-width ratio (Q), or wall thickness was measured in this record. No micrograph is hosted.",
    review_notes: ["Mount medium, microscope and objective for this accession remain unconfirmed. Identification remains unresolved."]
  };
})();
