import * as THREE from "three";

// Use the existing fruitbody, camera and controls. Instance zero runs along +X.
export function gillView(engine) {
  let painted = [], instance = null, section = false, planeSet = [], cutFaces = null, rim = null;
  const group = () => engine.objects.get("hymenophore");
  const stem = () => engine.objects.get("stipe");
  function point(where) {
    const g = group(), data = g.userData, cap = engine._agaricoidCapState;
    const inner = data.attachmentGeometry.innerRadius, outer = data.attachmentGeometry.outerRadius;
    const r = {junction:inner, middle:(inner+outer)/2, margin:cap.radius*.96, landmark:data.stipeRadius}[where];
    const offset = {margin:0, middle:.13, junction:.07, landmark:.33}[where];
    return g.localToWorld(new THREE.Vector3(data.stipeX+r, cap.undersideHeight(r,0)-offset, 0));
  }
  function unpaint() {
    if(rim){rim.removeFromParent();rim.geometry.dispose();rim.material.dispose();rim=null;}
    for (const [m,original] of painted) m.emissive.copy(original);
    painted = [];
    if (instance) { instance.setColorAt(0,new THREE.Color(1,1,1)); instance.instanceColor.needsUpdate=true; instance=null; }
  }
  function highlight(id) {
    unpaint();
    const g=group();
    if (id==="lamella" || id==="lamellula") {
      instance=g.children.find(x=>x.userData.structureType===id);
      if (!instance) return false;
      if (!instance.instanceColor) for (let i=0;i<instance.count;i++) instance.setColorAt(i,new THREE.Color(1,1,1));
      instance.setColorAt(0,new THREE.Color(0x31ddb3)); instance.instanceColor.needsUpdate=true;
      return true;
    }
    if (id==="margin") {
      const cap=engine._agaricoidCapState, mesh=engine.objects.get("pileus");
      const points=Array.from({length:96},(_,i)=>{
        const p=cap.topPoint(cap.radius,2*Math.PI*i/96);
        p.y-=mesh.position.y;return p;
      });
      rim=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,true),96,.016,6,true),
        new THREE.MeshBasicMaterial({color:0x68e2b0,clippingPlanes:mesh.material.clippingPlanes}));
      mesh.add(rim);return true;
    }
    const obj=engine.objects.get(id);
    obj?.traverse(n=>{
      for (const m of [].concat(n.material||[])) if(m.emissive && !painted.some(x=>x[0]===m)) {
        painted.push([m,m.emissive.clone()]); m.emissive.setHex(0x22694f);
      }
    });
    return !!obj;
  }
  function sectionFaces() {
    const faces=new THREE.Group();
    const st=stem(), meta=st.geometry.userData, cap=engine._agaricoidCapState;
    function strip(rows,color) {
      const positions=[], indices=[];
      for(let i=0;i<rows.length;i++){
        for(const v of rows[i])positions.push(v.x,v.y,v.z);
        const n=2*i;
        if(i)indices.push(n-2,n-1,n,n,n-1,n+1);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);
      faces.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide})));
    }
    const stalk=[],pileus=[], capMesh=engine.objects.get("pileus"), belly=engine.objects.get("pileus_underside");
    for(let i=0;i<=96;i++){
      const t=i/96, center=meta.centerlineAt(t), r=meta.radiusAt(t);
      const half=Math.sqrt(Math.max(0,r*r-center.z*center.z));
      stalk.push([-1,1].map(sign=>st.localToWorld(new THREE.Vector3(center.x+sign*half,(t-.5)*meta.height,.001))));
      const theta=i<48?Math.PI:0, radius=Math.abs(2*t-1)*cap.radius;
      const row=[[capMesh,cap.topPoint(radius,theta)],[belly,cap.undersidePoint(radius,theta)]];
      pileus.push(row.map(([obj,p])=>{
        p.y-=engine.objects.get("pileus").position.y;
        p.z=.001;return obj.localToWorld(p);
      }));
    }
    strip(stalk,0x99866a);strip(pileus,0xb59a71);
    engine.scene.add(faces);
    return faces;
  }
  function slice(on) {
    if(cutFaces){engine.scene.remove(cutFaces);cutFaces.traverse(n=>{n.geometry?.dispose();n.material?.dispose();});cutFaces=null;}
    if (section) for(const [m,planes] of planeSet) {m.clippingPlanes=planes;m.needsUpdate=true;}
    planeSet=[];section=false;
    engine.setSection(false);
    if (!on) return;
    engine.setSection(true,"z");section=true;cutFaces=sectionFaces();
    const axis=group().localToWorld(new THREE.Vector3(0,0,0));
    const normal=new THREE.Vector3(0,0,1).transformDirection(group().matrixWorld);
    // A thin physical slice keeps other lamellae from obscuring the selected profile.
    const planes=[new THREE.Plane(normal,-normal.dot(axis)+.024),new THREE.Plane(normal.clone().negate(),normal.dot(axis)+.024)];
    const seen=new Set();
    engine.root.traverse(n=>{for(const m of [].concat(n.material||[])) if(!seen.has(m)) {
      seen.add(m);planeSet.push([m,[]]);m.clippingPlanes=planes;m.needsUpdate=true;
    }});
  }
  function view(kind, angle=0) {
    slice(kind==="section");
    engine.fly=null;
    const target=point("landmark").add(new THREE.Vector3(.32,.18,0));
    const delta=kind==="section"?new THREE.Vector3(0,-.12,3.35):new THREE.Vector3(.30,-2.15,2.9);
    if(angle)delta.applyAxisAngle(new THREE.Vector3(0,1,0),angle);
    const controls=engine.controls;
    controls.target.copy(target);engine.camera.position.copy(target).add(delta);
    engine.camera.zoom=1;engine.camera.updateProjectionMatrix();
    controls.update();engine.camera.updateMatrixWorld();
  }
  function pointerPart(hit) {
    const g=group(),cap=engine._agaricoidCapState;
    const v=g.worldToLocal(hit.point.clone());
    const r=Math.hypot(v.x-g.userData.stipeX,v.z);
    if(Math.abs(v.z)>.19 || v.x<g.userData.stipeX)return "";
    if(r>cap.radius*.77) return "margin";
    if(r<g.userData.stipeRadius+.24) return "junction";
    if(hit.object.userData.structureType==="lamella" && hit.instanceId===0) return "middle";
    return hit.object.userData.id;
  }
  function close() {unpaint();if(section)slice(false);}
  return {point,view,highlight,pointerPart,close};
}
