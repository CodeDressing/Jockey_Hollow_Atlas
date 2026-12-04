// Regenerate the public evidence index from the same accession records used by the Atlas.
const fs = require('node:fs');
const path = require('node:path');
const {gallery} = require('./verify_atlas_images.cjs');

function selectEntries(object, expression) {
  return Object.entries(object || {}).filter(([name, value]) => expression.test(name) && typeof value === 'string');
}
function affirmative(value) {
  const sentences = value.split(/(?<=[.!?])\s+/);
  return sentences.some(sentence => {
    if (/^(not |no |unknown|unresolved|undocumented|not available|not supplied|original .*not |requires |one laboratory spore|the print photographs document laboratory preparation)/i.test(sentence)) return false;
    if (/cannot be|not (?:visible|provided|supplied|documented|established|recorded|shown|infer)|remain[s]? (?:unknown|unresolved|undocumented)|requires separate|not .*?from|may not yet|not enough|needs? (?:direct|separate)/i.test(sentence)) return false;
    return sentence.trim().length > 8;
  });
}
function textStatus(entries) {
  return entries.some(([,value]) => affirmative(value)) ? 'recorded' : entries.length ? 'limited_or_unresolved' : 'unreviewed';
}
function summarize(s, coverage) {
  const photos = s.images || [];
  const count = test => photos.filter(test).length;
  const category = expression => count(im => expression.test(im.category));
  const microscopy = category(/^Microscopy(?:$| \/)/i);
  const summary = s.summary || {};
  const microEntries = selectEntries(summary, /microscop|spore shape|spore abundance|spore wall/i);
  const rows = s.microscopy?.measurements || [];
  const provisional = s.microscopy?.provisional_measurements || [];
  const calibratedText = selectEntries(summary, /spore measur|microscop|calibrat|annotation|quantitative|measurement/i)
    .some(([,value]) => /\d[\d.\s–-]*(?:µm|μm|um\b|micromet)/i.test(value));
  const macro = selectEntries(summary, /cap \/ pileus|pileus|hymenophore|stem \/ stipe|macromorphology|field morphology|collected.specimen morphology/i);
  const field = category(/wild \/ field|rutgers field specimen/i);
  const sp = category(/^Spore print \/ preparation$/i);
  const quantitative = provisional.length ? 'provisional_individuals' : rows.length ? 'image_linked_annotations' :
    microscopy && calibratedText ? 'quantitative_text_with_micrographs' : microscopy ? 'frames_require_review' : 'unreviewed';
  const taxonomy = selectEntries({...s.formalMorphology,...summary}, /identification status|taxonom|identification assessment/i);
  const namedObservation = selectEntries(summary, /researcher observation|laboratory observation|researcher note|laboratory account|observer/i);
  return {
    accession:s.code, public_classification:coverage.badge, scientific_hold:coverage.hold,
    fields:{
      original_researcher_description:namedObservation.length ? 'attributed_entry' : 'authorship_requires_source_review',
      collection_metadata:s.site || s.collection ? 'accession_and_collection_recorded' : 'unreviewed',
      habitat_substrate:textStatus(selectEntries({...s.formalMorphology,...summary},/ecology|habitat|base \/ substrate|field context/i)),
      macroscopic_morphology:textStatus(macro),
      rutgers_field_photography:field ? 'gallery_linked_check_individual_credits' : 'no_classified_gallery_image',
      macroscopic_spore_print:sp ? 'print_or_attempt_photographed' : 'no_classified_gallery_image',
      spore_print_microscopy:microscopy ? 'microscopy_linked_check_preparation' : 'no_classified_micrograph',
      calibrated_spore_measurements:quantitative,
      microscopic_morphology:s.microscopy?.summary?.length ? 'recorded_with_qualifications' : textStatus(microEntries),
      taxonomic_assessment:taxonomy.length ? 'assessment_or_explicit_uncertainty_recorded' : 'unreviewed',
      provenance:s.sourceLine || photos.some(im=>im.caption) ? 'record_or_image_source_note' : 'unreviewed'
    },
    photographs:{public_gallery:photos.length,field_or_field_collected:field,print_or_attempt:sp,microscopy,
      non_spore_micrographs:category(/^Microscopy \/ non-spore/i),preparation_setup:category(/setup|microscopic spore print.*preparation/i),
      archival_associations:(s.archivedPhotos || []).length},
    measurements:{workbook_records:(s.measurements || []).length,overlay_rows:rows.length,
      numeric_overlay_rows:rows.filter(r=>r.displayed_value!=null && Number.isFinite(Number(r.displayed_value))).length,
      provisional_individuals:provisional.length}
  };
}
const destination = path.join(__dirname,'../research/reconciliation/scientific-evidence-index.json');
function generate() {
  const {records, coverageByCode} = gallery();
  const nonSpecimens = new Set(['BN1-DRIVE-ARCHIVE','JN1-MOVIES','BEHIND-THE-SCENES']);
  const specimens = records.filter(s=>!nonSpecimens.has(s.code));
  if (new Set(specimens.map(s=>s.code.toUpperCase())).size !== specimens.length) throw Error('Duplicate specimen accession');
  const entries = specimens.map(s=>summarize(s,coverageByCode[s.code]));
  return '{\n"schema_version":1,\n"source":"Merged public Atlas accession records and gallery. Coverage states describe the public record and retain its original qualifications. The private research ledger records scientific decisions.",\n"accessions":[\n'+entries.map(e=>JSON.stringify(e)).join(',\n')+'\n]}\n';
}
if (require.main === module) {
  const content = generate();
  if (process.argv.includes('--check')) {
    if (content !== fs.readFileSync(destination,'utf8')) throw Error('Regenerate the public scientific evidence index');
  } else fs.writeFileSync(destination,content);
}
module.exports = {generate};
