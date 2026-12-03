#!/usr/bin/env python3
"""Build the existing Atlas enrichment from its canonical JN1-F19 evidence ledger.

No new measurements are made here. Values are visually transcribed original
annotations. Only explicitly matched, distinct paired spores enter means/Q.
Run with --check to verify originals, previews and the committed generated file.
"""
import argparse
import hashlib
import json
from decimal import Decimal
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'research/jn1-f19/microscopy-intake.json'
MODULE = ROOT / 'research/jn1_f19_microscopy_gallery_20261203.js'


def public_path(path):
    return quote(path, safe='/()')


def calculate(manifest):
    observations = manifest['measurements']
    by_id = {item['id']: item for item in observations}
    assert len(by_id) == len(observations), 'Duplicate measurement identifiers'
    pairs = []
    for source in manifest['paired_spores']:
        length = by_id[source['length_measurement_id']]
        width = by_id[source['width_measurement_id']]
        assert length['status'] == width['status'] == 'accepted'
        assert length['axis'] == 'length' and width['axis'] == 'width'
        assert length['spore_id'] == width['spore_id'] == source['spore_id']
        l = Decimal(length['displayed_value'])
        w = Decimal(width['displayed_value'])
        assert l > 0 and w > 0
        pairs.append({**source, 'length_um': float(l), 'width_um': float(w), 'q': float(l / w)})
    assert len({p['spore_id'] for p in pairs}) == len(pairs)
    counts = {status: sum(m['status'] == status for m in observations)
              for status in ('accepted', 'review', 'excluded', 'duplicate')}
    def axis_values(axis):
        return [Decimal(m['displayed_value']) for m in observations
                if m['status'] == 'accepted' and m['axis'] == axis]
    lengths, widths = axis_values('length'), axis_values('width')
    paired_l = [Decimal(by_id[p['length_measurement_id']]['displayed_value']) for p in pairs]
    paired_w = [Decimal(by_id[p['width_measurement_id']]['displayed_value']) for p in pairs]
    paired_q = [l / w for l, w in zip(paired_l, paired_w)]
    def range_of(values):
        return [float(min(values)), float(max(values))] if values else None
    def mean(values):
        return float(sum(values) / len(values)) if values else None
    stats = {
        'annotation_count': len(observations), 'disposition_counts': counts,
        'accepted_length_n': len(lengths), 'accepted_width_n': len(widths),
        'accepted_annotation_length_range_um': range_of(lengths),
        'accepted_annotation_width_range_um': range_of(widths),
        'paired_n': len(pairs), 'unique_measured_spores': None,
        'unique_spore_count_note': 'Two confirmed paired individuals; total distinct measured spores across overlapping fields is not established.',
        'length_range_um': range_of(paired_l), 'width_range_um': range_of(paired_w),
        'mean_length_um': mean(paired_l), 'mean_width_um': mean(paired_w),
        'q_range': range_of(paired_q), 'mean_q': mean(paired_q),
        'means_scope': 'Confirmed paired subset only; descriptive, not a representative population estimate.',
        'q_definition': 'Q = individual length / individual width. Mean Q = arithmetic mean of individual Q values.',
        'annotation_statistics_note': 'Annotation ranges include remeasurements; counts are annotations, not independent spores. No mean is computed for this pool.'
    }
    return pairs, stats


def verify_sources(manifest):
    hashes = set()
    for item in manifest['images']:
        assert item['filename'] == f"JN1-F19 SPM ({item['sequence']}).png"
        assert Path(item['path']).name == item['filename']
        for record in (item, item['derivative']):
            path = ROOT / record['path']
            contents = path.read_bytes()
            assert len(contents) == record['size_bytes'], f'Size mismatch: {path}'
            assert hashlib.sha256(contents).hexdigest() == record['sha256'], f'Hash mismatch: {path}'
        assert item['sha256'] not in hashes, 'Duplicate original bytes'
        hashes.add(item['sha256'])
    assert len(hashes) == 16
    sources = {image['sequence']: image for image in manifest['images']}
    for item in manifest['measurements']:
        assert item['source_url'] == public_path(sources[item['image_sequence']]['path'])
        assert item['units'] == 'µm'
        if item['displayed_value'] is None:
            assert item['value_um'] is None and item['status'] == 'review'
        else:
            assert Decimal(item['displayed_value']) == Decimal(str(item['value_um']))
        if item['status'] in ('excluded', 'duplicate', 'review'):
            assert not item['included_in_paired_statistics']


def generate(manifest):
    pairs, stats = calculate(manifest)
    def span(values):
        return f'{values[0]:.2f}–{values[1]:.2f}'
    summary = [
        {'label': 'Original image evidence', 'value': '16 original PNGs; nine contain measurement overlays and seven are unannotated. Different files include repeated or overlapping fields. Original filenames and SHA-256 hashes are retained.'},
        {'label': 'Shape and contents', 'value': manifest['morphology']['shape'] + ' ' + manifest['morphology']['contents']},
        {'label': 'Surface, pigmentation and wall', 'value': manifest['morphology']['surface'] + ' ' + manifest['morphology']['pigmentation'] + ' ' + manifest['morphology']['wall']},
        {'label': 'Confirmed paired spores', 'value': f"n = {stats['paired_n']} distinct spores with matched length and width. Total unique measured spores across all overlapping fields is not established."},
        {'label': 'Paired dimensions (n = 2)', 'value': f"Length {span(stats['length_range_um'])} µm; width {span(stats['width_range_um'])} µm. Mean length × mean width: {stats['mean_length_um']:.2f} × {stats['mean_width_um']:.2f} µm. Descriptive paired subset only."},
        {'label': 'Paired Q (n = 2)', 'value': f"Q range {stats['q_range'][0]:.4f}–{stats['q_range'][1]:.4f}; arithmetic mean Q {stats['mean_q']:.4f}. Q is dimensionless and calculated for each matched spore."},
        {'label': 'Readable whole-spore annotation ranges', 'value': f"Length {span(stats['accepted_annotation_length_range_um'])} µm ({stats['accepted_length_n']} annotations); width {span(stats['accepted_annotation_width_range_um'])} µm ({stats['accepted_width_n']} annotations). These counts include remeasurements and are not a unique-spore sample size; no population mean is inferred."},
        {'label': 'Overlay review', 'value': f"{stats['annotation_count']} visible annotations: {stats['disposition_counts']['accepted']} accepted as readable whole-spore spans, {stats['disposition_counts']['review']} requiring human review, {stats['disposition_counts']['excluded']} short/partial segments excluded, and {stats['disposition_counts']['duplicate']} repeated annotations excluded. Acceptance remains conditional on the reported calibration."}
    ]
    microscopy = {
        'title': 'Spore Print Microscopy (SPM)', 'equipment': manifest['equipment'],
        'summary': summary, 'measurement_note': manifest['measurement_note'],
        'stats': stats, 'measurements': manifest['measurements'], 'paired_spores': pairs,
        'provenance': manifest['provenance'], 'review_notes': manifest['review_notes']
    }
    images = [{
        'category': 'Microscopy', 'filename': item['filename'], 'caption': item['caption'],
        'original': public_path(item['path']), 'thumb': public_path(item['derivative']['path']),
        'preferThumbnail': True, 'source_relpath': item['path']
    } for item in manifest['images']]
    enrichment = {
        'status': 'Archive accession with spore-print microscopy evidence; master dossier not yet present. Identification remains unresolved.',
        'sourceLine': manifest['prior_record_context']['sourceLine'] + ' The 16 JN1-F19 microscopy originals were supplied under order JHA-JN1-F19-001; source linkage is by explicit accession and original filename.',
        'summary': {'Spore-print microscopy': '16 original images; two confirmed length–width pairs. See the microscopy record for the complete overlay ledger, conditional calibration and uncertainties.'},
        'images': images, 'microscopy': microscopy,
        'completeness': [['Spore-print microscopy images', '16 originals'], ['Calibration independently verified', 'No — user-reported 100×'], ['Species identification', 'Unresolved']]
    }
    serialized = json.dumps(enrichment, ensure_ascii=False, indent=2)
    return ('// Generated from research/jn1-f19/microscopy-intake.json.\n'
            '// Rebuild/check: python3 scripts/build_jn1_f19_microscopy.py [--check]\n'
            '// Original overlays are evidence; calibration remains user-reported.\n'
            '(function () {\n  window.SPECIMEN_ENRICHMENTS = window.SPECIMEN_ENRICHMENTS || {};\n'
            '  const prior = window.SPECIMEN_ENRICHMENTS["JN1-F19"] || {};\n'
            f'  const evidence = {serialized};\n'
            '  window.SPECIMEN_ENRICHMENTS["JN1-F19"] = {...prior, ...evidence,\n'
            '    summary: {...(prior.summary || {}), ...evidence.summary},\n'
            '    images: [...(prior.images || []), ...evidence.images],\n'
            '    completeness: [...(prior.completeness || []), ...evidence.completeness]};\n'
            '}());\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    manifest = json.loads(MANIFEST.read_text())
    verify_sources(manifest)
    generated = generate(manifest)
    if args.check:
        assert MODULE.read_text() == generated, 'Generated microscopy module is stale'
    else:
        MODULE.write_text(generated)
    _, stats = calculate(manifest)
    print(json.dumps({'status': 'PASS', 'originals': len(manifest['images']), 'statistics': stats}, ensure_ascii=False))


if __name__ == '__main__':
    main()
