// Field evidence supplied for JN1-F24 on December 8, 2026.
(() => {
  const specimen = window.ATLAS_DATA.find(record => record.code === 'JN1-F24');
  const fieldImages = [
    {
        "filename": "IMG_5876.jpg",
        "category": "Wild / field context",
        "caption": "In situ among woodland leaf litter and moss, the fruit body has a dark brown to nearly black, coarsely scaly cap and a dark, textured stipe. Rutgers field team.",
        "original": "assets/jn1-f24/field/IMG_5876.webp",
        "thumb": "assets/jn1-f24/field/IMG_5876.webp"
    },
    {
        "filename": "IMG_5878.jpg",
        "category": "Rutgers field specimen documentation",
        "caption": "The collected fruit body beside the handwritten JN1 F24 label retains moss and other substrate at the base of its stipe. Rutgers field team.",
        "original": "assets/jn1-f24/field/IMG_5878.webp",
        "thumb": "assets/jn1-f24/field/IMG_5878.webp"
    }
];
  specimen.images.unshift(...fieldImages);
  specimen.summary['Field interpretation'] = 'The rough, dark pileus suggests Strobilomyces (Old Man of the Woods) as a working hypothesis. Identification remains unresolved.';
  specimen.microscopy.review_notes.push('The researcher reports a 100× oil objective and 29 measured spores. The earlier session note records 32 diameters and four provisional wall measurements. Unique spores across overlapping images, including six reported captures beyond the 17 published here, have not been reconciled with individual annotation lines. The capture-specific calibration remains unverified.');
  specimen.microscopy.provenance.push({url: 'research/jn1_f24_field_20261208.json', label: 'Field photograph provenance and checksums'});
})();
