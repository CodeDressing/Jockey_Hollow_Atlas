function acceptedSpans(lines) {
  return lines.filter(m => m.status === 'accepted' &&
      /^(width|length|body_span)$/.test(m.axis) && (m.unit || m.units) === 'µm' &&
      m.displayed_value != null && String(m.displayed_value).trim() &&
      Number.isFinite(Number(m.displayed_value)));
}

function spanDistributions(records) {
  const results = [];
  for (const s of records) {
    const lines = acceptedSpans(s.microscopy?.measurements || []);
    for (const axis of ['length','width','body_span']) {
      const values = lines.filter(m=>m.axis===axis).map(m=>Number(m.displayed_value)).sort((a,b)=>a-b);
      if (!values.length) continue;
      const quantile = p => {
        const rank = p*(values.length-1);
        const low = Math.floor(rank);
        return values[low]+(rank-low)*(values[Math.ceil(rank)]-values[low]);
      };
      results.push([s.code,axis,values.length,...[0,.25,.5,.75,1].map(quantile)]);
    }
  }
  return results;
}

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
    const accepted = acceptedSpans(lines);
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

if (typeof module !== 'undefined') module.exports={archiveInventory,coverageCSV,spanDistributions};
else {
  const rows = archiveInventory(data,fullDataSetState,scientificHold);
  for (const el of document.querySelectorAll('[data-stat]')) {
    const key = el.dataset.stat;
    const n = rows.filter(r => key === 'total' || r.coverage === key || r[key] === 1).length;
    el.textContent = el.hasAttribute('data-missing') ? rows.length-n : n;
  }
  const dialog = document.getElementById('researchCenter');
  // The technical signature has one local action and no data or access privileges.
  document.getElementById('signature').onclick = () => document.getElementById('technicalCredits').showModal();

  for (const trigger of document.querySelectorAll('[data-research]')) {
    trigger.onclick = () => {
      const target = document.getElementById(trigger.dataset.research);
      dialog.showModal();
      dialog.scrollTop=0;
      if (!target || !dialog.contains(target)) return;
      if (target.tagName==='DETAILS') target.open=true;
      (target.querySelector('summary') || target).focus({preventScroll:true});
      dialog.scrollTop = target.offsetTop-dialog.querySelector('form').offsetHeight-12;
    };
  }

  const axes={length:'Length',width:'Width',body_span:'Body span'};
  for (const [code,axis,n,...values] of spanDistributions(data)) {
    const row = document.getElementById('spanRows').insertRow();
    const link = document.createElement('a');
    link.href='#'+encodeURIComponent(code);
    link.textContent=code;
    link.onclick=event=>{
      event.preventDefault();
      dialog.close();
      enterSpecimens();
      family=collection=workflow=imageType='ALL';
      fillFilters();
      $('imageFilter').value=$('mImage').value='ALL';
      syncSearch(code);
      setCurrent(code);
    };
    row.insertCell().append(link);
    for (const v of [axes[axis],n,...values.map(x=>x.toFixed(2))]) row.insertCell().textContent=v;
  }

  function downloadCSV(name, table) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([coverageCSV(table)],{type:'text/csv;charset=utf-8'}));
    a.download = name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href), 30000);
  }
  document.getElementById('inventoryCSV').onclick = () => downloadCSV('Jockey-Hollow-public-coverage.csv',rows);
  document.getElementById('reviewCSV').onclick = () => downloadCSV('Jockey-Hollow-review.csv',
    rows.map(({code})=>({code,field:'',proposed_change:'',evidence:'',review_date:''})));
}
