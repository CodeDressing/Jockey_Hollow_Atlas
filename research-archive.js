// Public coverage only. Never copy notes, locations, names or source paths into this download.
function archiveInventory(records, classify, onHold) {
  const auxiliary = new Set(['BN1-DRIVE-ARCHIVE','JN1-MOVIES','BEHIND-THE-SCENES']);
  const seen = new Set();
  const rows = [];
  for (const s of records) {
    const id = s.code.trim().toUpperCase();
    if (auxiliary.has(id)) continue;
    if (!id || seen.has(id)) throw Error('Review duplicate or missing accession');
    seen.add(id);
    const photos = s.images || [];
    const has = re => Number(photos.some(im => re.test(im.category)));
    const lines = s.microscopy?.measurements || [];
    const accepted = lines.filter(m => m.status === 'accepted' &&
      /^(width|length|body_span)$/.test(m.axis) && (m.unit || m.units) === 'µm' &&
      m.displayed_value != null && String(m.displayed_value).trim() &&
      Number.isFinite(Number(m.displayed_value)));
    // No current row has a formal sign-off. Do not promote legacy gallery badges.
    const verified = s.scientificReview?.complete === true && !!s.scientificReview?.reference && !onHold(s);
    const identified = s.identification?.status === 'confirmed' && !!s.identification?.reference;
    rows.push({
      code:s.code,
      coverage:({FULL:'curated',PARTIAL:'partial',OTHER:'limited'})[classify(s)],
      complete_verified:Number(verified),
      field_image:has(/wild \/ field|rutgers field specimen/i),
      microscopy_image:has(/^Microscopy(?:$| \/)/i),
      print_or_prep_image:has(/^Spore print \/ preparation$/i),
      accepted_spore_span:Number(accepted.length > 0),
      identification_confirmed:Number(identified),
      hold:Number(onHold(s) || /\bhold\b/i.test(s.status || ''))
    });
  }
  return rows;
}

function coverageCSV(rows) {
  const keys = Object.keys(rows[0]);
  const escape = v => '"' + String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""') + '"';
  return [keys,...rows.map(r => keys.map(k => r[k]))].map(row => row.map(escape).join(',')).join('\r\n')+'\r\n';
}

if (typeof module !== 'undefined') module.exports={archiveInventory,coverageCSV};
else {
  const rows = archiveInventory(data,fullDataSetState,scientificHold);
  for (const el of document.querySelectorAll('[data-stat]')) {
    const key = el.dataset.stat;
    const n = rows.filter(r => key === 'total' || r.coverage === key || r[key] === 1).length;
    el.textContent = el.hasAttribute('data-missing') ? rows.length-n : n;
  }
  const dialog = document.getElementById('researchCenter');
  document.getElementById('openResearch').onclick = () => dialog.showModal();
  document.getElementById('inventoryCSV').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([coverageCSV(rows)],{type:'text/csv;charset=utf-8'}));
    a.download = 'Jockey-Hollow-public-coverage.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href), 30000);
  };
}
