import {attachments} from "./gill-profiles.js";
import {gillView} from "./gill-view.js";

const ids=Object.keys(attachments);
const pairs=[
  ["free_gills","adnexed","The space closes and a narrow contact appears."],
  ["adnexed","adnate","The contact broadens along the inner edge."],
  ["sinuate","emarginate","A sweeping curve becomes a sharper notch. Authors overlap in their use of these terms."],
  ["subdecurrent","decurrent","Follow the blade farther down the stipe in the second example."],
  ["free_gills","seceding","Only a sequence shows that an initially attached blade has pulled away."]
];
const anatomy={
  pileus:["Pileus","The cap supports the fertile tissue below it."],
  margin:["Margin","The outer edge of the cap marks the start of your inward trace."],
  stipe:["Stipe","The stalk provides the landmark against which you read contact."],
  hymenophore:["Lamellate hymenophore","The arrangement of gills beneath this cap carries the fertile surface."],
  lamella:["Lamella","Follow the highlighted full-length blade toward the stipe."],
  lamellula:["Lamellula","This shorter blade ends between full-length gills. Its early ending cannot establish the full-length attachment."]
};
const photos=[
  ["img_5934","Dorsal view of a brown pileus on labeled foil.","Cap from above"],
  ["img_5937","Pale lamellae beside the stipe on labeled foil.","Junction close-up"]
];
const inset='<figure class="gill-inset"><svg viewBox="0 0 260 78" role="img" aria-label="Schematic section across one gill. The hymenium forms a thin layer on both broad faces around the central trama."><path d="M36 5 L36 49 Q48 76 60 49 L60 5" fill="#b99468" stroke="#68deb4" stroke-width="5"/><path d="M36 25H17V65H85 M60 25H87" fill="none" stroke="#68deb4"/><text x="90" y="28">Hymenium on both faces</text><text x="91" y="57">Gill interior (trama)</text><path d="M48 39L83 53" stroke="#dfc6a3"/></svg><figcaption>Magnified cross-section, schematic. The hymenium is the microscopic spore-producing layer.</figcaption></figure>';
const toothInset='<figure class="gill-inset"><svg viewBox="0 0 270 68" role="img" aria-label="Two radial profiles. A tiny pointed tooth projects from an otherwise adnate blade. In the decurrent example the blade itself narrows gradually down the stipe."><g fill="#9f8a6f"><path d="M102 6h12v43h-12z"/><path d="M240 6h12v43h-12z"/></g><g fill="#e4c79b"><path d="M8 12Q55 3 103 10v21l-4-7Q48 28 8 12z"/><path d="M144 12Q190 3 241 10v36Q227 27 202 23Q162 21 144 12z"/></g><text x="10" y="64">Small tooth</text><text x="144" y="64">Descending blade</text></svg><figcaption>Read the outline of the whole blade at the stipe.</figcaption></figure>';
const stages=["Trace · 2 min","Compare · 4 min","Recall · 2 min","Apply · 2 min"];
function button(action,label,pressed) {
  return '<button type="button" data-g="'+action+'"'+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+label+'</button>';
}
function options(entries,initial="Choose…"){return '<option value="">'+initial+'</option>'+entries.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join("");}
const row=(...items)=>'<div class="gill-row">'+items.join("")+'</div>';
const field=(name,label,entries)=>'<label>'+label+'<select name="'+name+'">'+options(entries)+'</select></label>';
const termEntries=ids.map(x=>[x,attachments[x][0]]);

export function mountGillPractice(engine,{activate,refresh}) {
  const host=document.querySelector("#gill-practice"), start=host.querySelector("#gill-start"), work=host.querySelector("#gill-work");
  const view=gillView(engine);
  let active=false,step=0,trace=0,pair=0,labels=false,mark=null,photo=0,pin=null,question=0,order=[],angle=0,chosenAnatomy="",replaying=false;
  let recallValues={},forms=[{},{}],savedView,early=false;
  const kind=()=>engine.variants.agaric_gill_attachment;
  const pick=(id,ambiguous=false)=>{
    engine.gillAmbiguous=ambiguous;engine.secedingEarly=early;
    engine.setVariant("agaric_gill_attachment",id);
  };
  const say=(msg)=>{work.querySelector('[role=status]').textContent=msg;};
  function shuffled(values) {
    const a=[...values];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function draw(focus) {
    work.innerHTML='<nav aria-label="Practice phases">'+row(...stages.map((s,i)=>button("step-"+i,s,step===i)))+'</nav>'+
      row(button("under","Underside"),button("section","Radial section"),button("reset","Reset view"))+
      '<div id="gill-task"></div><p class="gill-feedback" role="status" aria-live="polite"></p>'+
      row(button("exit","Return to simulator"))+
      '<small><a href="https://images.mushroomobserver.org/Glossary_Vellinga.pdf#page=4" target="_blank" rel="noopener">Vellinga, fig. 30 (18–29)</a> · <a href="https://www.qld.gov.au/__data/assets/pdf_file/0032/67478/fungi-coll-manual.pdf" target="_blank" rel="noopener">Queensland Herbarium field guide</a></small>';
    const task=work.querySelector("#gill-task");
    if(step===0) {
      const prompts=["Touch the outer cap edge at the start of a full-length blade.","Follow that same blade inward to its middle.","Point to where that blade meets or clears the stipe.","Reveal the names and compare a long gill with a short one."];
      task.innerHTML='<p>'+prompts[trace]+'</p>'+row(button("trace","Show tracing point"),button("labels",labels?"Hide labels":"Reveal labels",labels))+
        (labels?row(...Object.entries(anatomy).map(([id,[name]])=>button("part-"+id,name,chosenAnatomy===id)))+
        '<p>'+ (anatomy[chosenAnatomy]?.[1]||"Select a structure to highlight it on the specimen.")+'</p>'+inset:"");
    }
    if(step===0 && trace<3)task.querySelector('[data-g="labels"]').disabled=true;
    if(step===1) {
      const [a,b]=pairs[pair];
      task.innerHTML='<label>Comparison<select name="pair">'+pairs.map(([x,y],i)=>'<option value="'+i+'" '+(i===pair?'selected':'')+'>'+attachments[x][0]+' / '+attachments[y][0]+'</option>').join("")+'</select></label>'+
        row(button("type-"+a,attachments[a][0],kind()===a),button("type-"+b,attachments[b][0],kind()===b))+
        '<label>Inspect any attachment<select name="inspect">'+ids.map(id=>'<option value="'+id+'" '+(kind()===id?'selected':'')+'>'+attachments[id][0]+'</option>').join("")+'</select></label>'+
        (kind()==="seceding"?stageButtons():"")+'<p>Which part of the edge changed?</p>'+
        row(button("explain","Explain the difference"),button("pair-next","Next comparison"))+
        (replaying?button("retry","Retry the hidden example"):"")+
        '<p class="gill-note">A tiny descending tooth can occur on an adnate or notched blade. Trace the full lower edge before calling a gill decurrent.</p>';
    }
    if(step===2) {
      task.innerHTML='<p>Read the full-length gill from this angle. Give a term and a visible clue. Use the two stages to test for detachment.</p>'+
        stageButtons()+field("term","Attachment",termEntries)+field("clue","Visible clue",clueOrder.map(x=>[x,attachments[x][1]]))+
        row(button("check","Check answer"),button("next","Fresh example"),button("angle","New angle"));
      for(const [key,v] of Object.entries(recallValues))task.querySelector('[name="'+key+'"]').value=v;
    }
    if(step===3) {
      const [file,alt]=photos[photo];
      task.innerHTML=row(...photos.map((p,i)=>button("photo-"+i,p[2],photo===i)))+
        '<figure style="margin:.6rem 0"><div class="gill-photopoint"><img class="gill-img" src="assets/jn1-f31/field/thumbs/'+file+'.webp" alt="'+alt+'"><span hidden></span></div><figcaption>JN1-F31 · Rutgers Research Team — Jockey Hollow Park</figcaption></figure>'+
        '<p>Mark the junction if visible. Describe spacing and attachment separately.</p>'+
        field("spacing","Spacing",[["distant","Distant"],["close","Close"],["crowded","Crowded"],["hidden","Indeterminate"]])+
        field("attachment","Attachment",[...termEntries,["unknown","Attachment indeterminate"]])+
        field("confidence","Confidence",[["low","Low"],["moderate","Moderate"],["high","High"]])+
        field("resolve","View or evidence needed",[["profile","Radial profile through the gill and stipe"],["under","Unobstructed underside at the insertion"],["age","Earlier and later views of this gill"],["down","Tissue visibly continuing down the stipe"],["cap","Cap surface alone"]])+
        row(button("pin","Position photo marker with keyboard"),button("apply","Record practice interpretation"))+
        '<p class="gill-note">Your practice interpretation stays in this session. The accession retains its researcher observations.</p>';
      for(const [key,v] of Object.entries(forms[photo]))task.querySelector('[name="'+key+'"]').value=v;
      displayPin();
    }
    if(focus)work.querySelector('[data-g="'+focus+'"]')?.focus({preventScroll:true});
  }
  function stageButtons(){return row(button("early","Earlier stage",early),button("late","Later stage",!early));}
  function fresh(){
    if(question>=order.length){order=shuffled([...ids,"ambiguous"]);question=0;}
    const id=order[question++]; early=false;recallValues={};chosenAnatomy="";view.highlight("");
    pick(id==="ambiguous"?"emarginate":id,id==="ambiguous");
    angle+=.78+Math.random()*.75;view.view("under",angle);
  }
  let clueOrder=[];
  function phase(i,resume=false){
    step=i;view.highlight("");mark=null;removeTarget();
    if(!resume && i===0){trace=0;labels=false;chosenAnatomy="";view.view("under");view.highlight("lamella");}
    if(i===1){early=false;pick(pairs[pair][0]);}
    if(i===2){if(resume){early=false;const q=order[question-1];pick(q==="ambiguous"?"emarginate":q,q==="ambiguous");view.view("under",angle);}
      else fresh();}
    draw("step-"+i);
  }
  const names=["margin","middle","junction"];
  function traced(found){
    if(step!==0 || trace>=3)return;
    if(found!==names[trace]){say("Stay on the same long blade and try the indicated point.");return;}
    removeTarget();trace++;mark=null;chosenAnatomy=trace===1?"lamella":"";
    view.highlight(chosenAnatomy);draw(trace===3?"labels":"trace");
    say(trace===3?"Trace complete. Reveal the labels to explore both gill lengths.":"Point recorded. Continue along the same blade.");
  }
  // A projected marker is available to touch users and keyboard users equally.
  let marker=null,raf=0;
  function removeTarget(){cancelAnimationFrame(raf);marker?.remove();marker=null;}
  function target(){
    removeTarget();mark=names[trace];if(!mark)return;
    marker=document.createElement("button");marker.type="button";marker.className="gill-target";
    marker.setAttribute("aria-label","Confirm the indicated point on the model");
    engine.canvas.parentElement.append(marker);
    const follow=()=>{if(!marker)return;const p=view.point(mark).project(engine.camera);
      marker.style.left=(50+50*p.x)+"%";marker.style.top=(50-50*p.y)+"%";raf=requestAnimationFrame(follow);};
    follow();marker.onclick=()=>traced(mark);marker.focus({preventScroll:true});
  }
  let photoPins=[null,null];
  function displayPin(){
    const el=work.querySelector(".gill-photopoint span");if(!el)return;
    pin=photoPins[photo];el.hidden=!pin;if(pin){el.style.left=pin.x+"%";el.style.top=pin.y+"%";}
  }
  function setPin(x,y){photoPins[photo]={x:Math.max(0,Math.min(100,x)),y:Math.max(0,Math.min(100,y))};displayPin();}
  function close(){
    if(!active)return;
    active=false;removeTarget();view.close();engine.onGillPracticePick=null;
    engine.gillAmbiguous=false;engine.secedingEarly=false;
    if(engine.currentProfile.id==="agaricoid"){engine.refreshGillAttachment?.(kind());if(savedView.sectioned)engine.setSection(true,savedView.axis);}
    refresh();document.body.classList.remove("gill-active");work.hidden=true;start.hidden=false;start.focus({preventScroll:true});
  }
  start.onclick=()=>{
    if(engine.currentProfile?.id!=="agaricoid")activate("agaricoid");
    const plane=engine.objects.get("pileus")?.material?.clippingPlanes?.[0];
    savedView={sectioned:engine.sectioned,axis:plane?.normal.z?"z":plane?.normal.y?"y":"x"};
    active=true;step=0;replaying=false;pair=0;question=0;order=shuffled([...ids,"ambiguous"]);clueOrder=shuffled(ids);
    forms=[{},{}];photoPins=[null,null];photo=0;
    document.body.classList.add("gill-active");work.hidden=false;start.hidden=true;
    engine.onGillPracticePick=hit=>{
      if(step!==0)return;
      const zone=view.pointerPart(hit);
      if(!labels){traced(zone);return;}
      const id=zone==="margin"?"margin":(hit.object.userData.structureType || hit.object.userData.id);
      chosenAnatomy=anatomy[id]?id:(hit.object.userData.parentId==="stipe"?"stipe":"");
      if(!chosenAnatomy)return;
      view.highlight(chosenAnatomy);draw();
    };
    phase(0);
    engine.canvas.parentElement.scrollIntoView({block:"start"});
  };
  work.onchange=e=>{
    if(e.target.name==="inspect"){
      early=false;pick(e.target.value);draw();work.querySelector('[name=inspect]').focus({preventScroll:true});
    }
    if(e.target.name==="pair"){pair=Number(e.target.value);early=false;pick(pairs[pair][0]);draw();work.querySelector('[name=pair]').focus({preventScroll:true});}
    if(step===2 && e.target.name)recallValues[e.target.name]=e.target.value;
    if(step===3 && e.target.name)forms[photo][e.target.name]=e.target.value;
  };
  work.onkeydown=e=>{
    if(e.target.dataset.g!=="pin" || !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
    e.preventDefault();setPin((pin?.x??50)+(e.key==="ArrowLeft"?-3:e.key==="ArrowRight"?3:0),(pin?.y??50)+(e.key==="ArrowUp"?-3:e.key==="ArrowDown"?3:0));
  };
  work.onclick=e=>{
    if(e.target.className==="gill-img"){const r=e.target.getBoundingClientRect();setPin(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height);return;}
    const key=e.target.closest("button")?.dataset.g;if(!key)return;
    if(key==="exit"){close();return;}
    if(key.startsWith("step-")){replaying=false;phase(Number(key.slice(5)));return;}
    if(key==="under" || key==="section"){view.view(key);return;}
    if(key==="reset"){view.close();engine.fly=null;engine.camera.zoom=1;engine.setSection(false);engine.frameModel({animate:false});return;}
    if(key==="trace"){if(trace<3)target();else say("All three points have been traced.");return;}
    if(key==="labels"){labels=!labels;removeTarget();if(!labels)view.highlight("");draw(key);return;}
    if(key.startsWith("part-")){chosenAnatomy=key.slice(5);const ok=view.highlight(chosenAnatomy);draw(key);if(!ok)say("This specimen has no visible example of that structure.");return;}
    if(key.startsWith("type-")){early=key==="type-seceding";pick(key.slice(5));draw(key);return;}
    if(key==="early" || key==="late"){early=key==="early";pick(kind(),engine.gillAmbiguous);draw(key);return;}
    if(key==="explain"){
      say(pairs[pair][2]);
      work.querySelector('[role=status]').insertAdjacentHTML("afterend",work.querySelector(".gill-inset")?"":toothInset);
      return;
    }
    if(key==="pair-next"){pair=(pair+1)%pairs.length;phase(1);return;}
    if(key==="retry"){replaying=false;phase(2,true);return;}
    if(key==="angle"){angle+=.9;view.view("under",angle);return;}
    if(key==="next"){fresh();draw(key);return;}
    if(key==="check"){
      const {term,clue}=recallValues,q=order[question-1];
      if(!term||!clue){say("Choose a term and a visible clue.");return;}
      const allowed=q==="ambiguous"?["sinuate","emarginate"]:[q];
      if(allowed.includes(term)&&allowed.includes(clue)){say(q==="ambiguous"?"Supported. The rounded notch fits either term in this example.":"Supported. "+attachments[q][1]);return;}
      const correct=q==="ambiguous"?"emarginate":q;
      pair=Math.max(0,pairs.findIndex(([a,b])=>(a===correct||b===correct)&&(a===term||b===term)));
      if(!pairs[pair].slice(0,2).includes(correct))pair=pairs.findIndex(p=>p.slice(0,2).includes(correct));
      replaying=true;phase(1);say("Compare these edges. "+pairs[pair][2]+" Then retry the hidden example.");return;
    }
    if(key.startsWith("photo-")){photo=Number(key.slice(6));draw(key);return;}
    if(key==="pin"){if(!pin)setPin(50,50);say("Move the marker with the arrow keys.");return;}
    if(key==="apply"){
      const {spacing,attachment,confidence,resolve}=forms[photo];
      if(!spacing||!attachment||!confidence||!resolve){say("Record spacing, attachment, confidence and the view or evidence you need.");return;}
      if(attachment==="unknown" && ["profile","under"].includes(resolve)){
        say("Interpretation recorded. Attachment indeterminate is supported. "+(photo===0?"The dorsal view hides the junction.":"The documented close-up leaves the insertion uncertain.")+" Crowding describes spacing.");return;}
      if(photo===0){say("The junction is hidden. Choose attachment indeterminate and a view that would expose the insertion.");return;}
      if(attachment==="decurrent"&&(!pin||resolve!=="down")){say("Mark tissue continuing down the stipe and select that evidence before proposing decurrent.");return;}
      if(!pin){say("Point to the visible evidence for your interpretation.");return;}
      say("Provisional interpretation recorded for practice. The Rutgers close-up does not establish attachment with certainty.");
    }
  };
  return {close, get active(){return active;}};
}
