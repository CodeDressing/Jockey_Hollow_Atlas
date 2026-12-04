// Preserve the microscope software's numerical labels without inferring a biological axis.
(() => {
  for (const code of ['JN1-F1', 'JN1-F9', 'AN2-F8']) {
    const record = window.ATLAS_DATA.find(specimen => specimen.code === code);
    const measurements = [];
    for (const image of record.images.filter(photo => photo.category === 'Microscopy')) {
      const sequence = Number(image.filename.match(/\((\d+)\)\.png$/i)?.[1]);
      if (!sequence) continue;
      for (const match of image.caption.matchAll(/\b(L\d+)=(\d+\.\d+)\b/g)) {
        const [, label, value] = match;
        measurements.push({
          id: 'I' + String(sequence).padStart(2, '0') + '-' + label,
          image_sequence: sequence, label, displayed_value: value, value_um: Number(value),
          units: 'µm', axis: 'unresolved', status: 'review',
          included_in_paired_statistics: false, source_url: encodeURI(image.original),
          note: 'Transcribed line annotation. Object identity and measured axis require review of the original field.'
        });
      }
    }
    record.microscopy.measurements = measurements;
    record.microscopy.measurement_note = measurements.length + ' readable image-linked line annotations in µm. Several labels can refer to one object or to different structures. Independent spore counts, paired lengths and widths, and Q remain unresolved.';
    if (code === 'JN1-F9') {
      record.microscopy.title = 'JN1-F9 spore-print microscopy';
      record.microscopy.summary.push({label:'Measured fields', value:'SPM 1 and 2, 3 and 4, and 5 and 6 show corresponding fields or crops. SPM 7 documents a fourth field. Thirteen line spans measure 2.02–7.16 µm. The researcher provisionally described an almond-shaped profile and apparently smooth walls.'});
      record.summary['Preparation'] = 'Ryan Schüren reported a small light-brown foil deposit and a coverslip water mount examined with the Motic BA310, Moticam 2300 and Motic EF-N Plan 100× oil objective.';
    }
    if (code === 'JN1-F1') {
      record.summary['Microscopy record'] = 'Ryan Schüren described a sparse preparation with about five suspected spores, predominantly globose to subglobose. Three microscope exports are linked. Eight readable line annotations are documented on SPM 3.';
      record.formalMorphology.Microscopy = record.summary['Microscopy record'];
    }
    if (code === 'AN2-F8') {
      for (const photo of record.images) {
        if (photo.category === 'Microscopic Spore Print — preparation') photo.category = 'Lab preparation / microscopy setup';
      }
    }
    record.completeness = record.completeness.map(([k,v]) => [k,k === 'Measurements' ? 'Partial — legible image spans, axes unresolved' : v]);
  }
})();

// Four numbered fields in the historical BN5-F8(B) microscopy plate were catalogued as macro views.
(() => {
  const specimen = window.ATLAS_DATA.find(record => record.code === 'BN5-F8(B)');
  for (const photo of specimen.images) {
    const plate = /^BN5-F8\(B\)V([1-4])\.png$/.exec(photo.filename);
    if (!plate) continue;
    photo.category = 'Microscopy';
    photo.caption = 'BN5-F8(B) microscopy plate ' + plate[1] + '. Original measurement annotations. Rutgers visual specimen atlas, microscopy / spore measurements.';
  }
})();
