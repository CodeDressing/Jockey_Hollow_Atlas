// JHA-JN1-F8-001. The source ledger and capture relationships are in jn1-f8/photo-consolidation.json.
(() => {
  const specimen = window.ATLAS_DATA.find(record => record.code === 'JN1-F8');
  const summary = specimen.summary;
  specimen.status = 'Laboratory views and spore print documented · microscopy reported';
  specimen.sourceLine = 'JN1-F8SP.JPG is the print photograph embedded in the 422-record Rutgers Atlas. JN1-F8.JPG and JN1-F8V2.JPG are two label-verified photographs from the JN1 laboratory archive. Ryan Schüren supplied the December 3, 2026 microscopy observations.';

  summary['Growth / description'] = 'Two laboratory views show a brown-capped fruit body and cut material beside the JN1-F8 label. The cap is turned over in the second view.';
  summary.Size = 'The photographs have no calibrated scale. Fruit-body dimensions are unresolved.';
  summary.Color = 'In the historical print photograph the deposit appears salmon-pink to pinkish brown. Ryan Schüren described the print as auburn-brown in his December 3 laboratory notes.';
  summary['Cap / Pileus'] = 'The upper cap surface is brown with darker, uneven patches.';
  summary.Hymenophore = 'The underside appears pale tan with scattered darker marks. Its surface structure is unresolved at this scale.';
  summary.Spores = 'The macroscopic print shows a broad, finely radial deposit. Schüren described a cap-like geometric pattern.';
  summary['Stem / Stipe'] = 'The photographed stipe material has purplish-brown longitudinal markings and a paler basal area. A cut surface is visible.';
  summary.Veil = 'Veil characters remain unresolved.';
  summary['Base / Substrate'] = 'Adhering debris is visible at the base. The collection substrate and habitat are undocumented.';
  summary['Microscopy record'] = 'Schüren described abundant, closely packed, mostly ellipsoidal spores with similar ends, smooth, thin-appearing walls and occasional slight curvature. The source micrographs are outstanding.';
  summary['Microscopy setup (reported)'] = 'Motic BA310 with Moticam 2300 and Motic EF-N Plan 100× oil-immersion objective. Schüren reports calibration at the 100× objective and readouts in µm. No calibration file or readable measurement overlay accompanies this record.';
  summary['Source completeness note'] = 'The gallery contains two laboratory views and one macroscopic spore print. A field photograph, microscope frames and image-linked spore measurements remain outstanding. Identification is unresolved.';

  Object.assign(specimen.formalMorphology, {
    'Habit / basidiome form': summary['Growth / description'],
    'Dimensions': summary.Size,
    'Macroscopic color': summary.Color,
    'Pileus — form / profile': 'Laboratory upper and underside views are available.',
    'Pileus — surface / ornamentation': summary['Cap / Pileus'],
    'Pileus — margin': 'The exposed margin is visible in the underside view.',
    'Hymenophore': summary.Hymenophore,
    'Stipe': summary['Stem / Stipe'],
    'Context / flesh': 'A pale cut surface is visible in both laboratory views.',
    'Veil structures': summary.Veil,
    'Spore print / macroscopic deposit': summary.Spores,
    'Microscopy': summary['Microscopy record'],
    'Ecology / substrate': summary['Base / Substrate'],
    'Evidence / provenance': specimen.sourceLine
  });
  const microscopyRow = specimen.completeness.find(([label]) => label === 'Microscopy imagery');
  microscopyRow[1] = 'Awaiting images';
  const print = specimen.images.find(image => image.filename === 'JN1-F8SP.JPG');
  print.caption = 'JN1-F8 macroscopic spore print on foil. A broad, pinkish-brown radial deposit is visible beside the handwritten accession label. Source: Rutgers visual specimen atlas.';
  print.preferThumbnail = true;
})();
