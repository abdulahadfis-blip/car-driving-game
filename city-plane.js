/* City Drive 3D - cartoon airliner makeover for the airport plane
   White body + blue/orange twin stripes (nose to tail and up the fin),
   swept wings with orange/blue winglets, two blue engines with dark fans,
   oval window row, cockpit glass. Loads before the game script.
   Also hardens keyboard input so walking always answers to WASD. */
(function(){
  'use strict';
  if(!window.THREE)return;

  /* ---- 1. keyboard hygiene: never lose WASD, never keep stuck keys ---- */
  function focusBack(){
    try{
      var ae=document.activeElement;
      if(ae&&ae.tagName==='IFRAME'){
        try{ae.contentWindow.blur()}catch(e){}
        try{ae.blur()}catch(e){}
      }
    }catch(e){}
    try{window.focus()}catch(e){}
  }
  function releaseStuck(){
    var codes=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyE'];
    for(var i=0;i<codes.length;i++){
      try{document.dispatchEvent(new KeyboardEvent('keyup',{code:codes[i],bubbles:true}))}catch(e){}
    }
  }
  document.addEventListener('pointerdown',focusBack,true);
  document.addEventListener('keydown',focusBack,true);
  window.addEventListener('blur',releaseStuck);
  document.addEventListener('visibilitychange',function(){if(document.hidden)releaseStuck()});

  /* ---- 2. capture the game scene as soon as the game uses it ---- */
  if(!THREE.Object3D.prototype.__ahadCapture){
    var _add=THREE.Object3D.prototype.add;
    THREE.Object3D.prototype.add=function(o){
      if(this&&this.isScene&&!window.__ahadScene)window.__ahadScene=this;
      return _add.apply(this,arguments);
    };
    THREE.Object3D.prototype.__ahadCapture=true;
  }

  /* ---- 3. livery materials ---- */
  var M=null;
  function mats(){
    if(M)return M;
    M={
      white:new THREE.MeshStandardMaterial({color:0xf6f8fb,roughness:.3,metalness:.12}),
      blue:new THREE.MeshStandardMaterial({color:0x2e7cd6,roughness:.35,metalness:.15}),
      orng:new THREE.MeshStandardMaterial({color:0xf59b2a,roughness:.35,metalness:.15}),
      dark:new THREE.MeshStandardMaterial({color:0x1d2733,roughness:.25,metalness:.2}),
      fan:new THREE.MeshStandardMaterial({color:0x39404a,roughness:.6})
    };
    return M;
  }

  /* ---- 4. build the cartoon airliner inside the existing plane group ---- */
  function buildPlane(plane){
    var m=mats();
    plane.children.slice().forEach(function(c){
      if(c.geometry)c.geometry.dispose();
      plane.remove(c);
    });
    function add(mesh){mesh.castShadow=true;plane.add(mesh);return mesh}
    /* fuselage: rounded tube + cute bulbous nose + tapered tail */
    var fus=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,14,20),m.white);
    fus.rotation.x=Math.PI/2;fus.position.y=2;add(fus);
    var nose=new THREE.Mesh(new THREE.SphereGeometry(1.2,20,14),m.white);
    nose.scale.set(1,1,1.7);nose.position.set(0,2,7);add(nose);
    var tail=new THREE.Mesh(new THREE.SphereGeometry(1.18,16,12),m.white);
    tail.scale.set(1,1,1.15);tail.position.set(0,2.1,-7.2);add(tail);
    /* curved cockpit glass hugging the nose front-top */
    var shield=new THREE.Mesh(new THREE.SphereGeometry(1.23,20,12,Math.PI/2-1.0,2.0,0.55,0.75),m.dark);
    shield.scale.set(1,1,1.7);shield.position.set(0,2,7);plane.add(shield);
    /* blue + orange twin stripes running nose to tail on both sides */
    [-1,1].forEach(function(s){
      var sb=new THREE.Mesh(new THREE.BoxGeometry(.16,.22,13.6),m.blue);
      sb.position.set(s*1.1,2.56,-.2);plane.add(sb);
      var so=new THREE.Mesh(new THREE.BoxGeometry(.16,.2,13.6),m.orng);
      so.position.set(s*1.17,2.3,-.2);plane.add(so);
    });
    /* row of oval windows along the cabin */
    var winGeo=new THREE.BoxGeometry(.12,.3,.44);
    for(var i=0;i<10;i++){
      var wz=4.6-i*1.02;
      [-1,1].forEach(function(s){
        var w=new THREE.Mesh(winGeo,m.dark);
        w.position.set(s*1.19,2.02,wz);plane.add(w);
      });
    }
    /* door outline near the nose */
    var door=new THREE.Mesh(new THREE.BoxGeometry(.06,.85,.08),m.dark);
    door.position.set(1.18,2.0,5.5);plane.add(door);
    /* swept low wings + orange/blue winglets + two engines */
    function wingShape(sgn){
      var sh=new THREE.Shape();
      sh.moveTo(sgn*.9,2.1);sh.lineTo(sgn*7.7,-.7);sh.lineTo(sgn*7.7,-2.1);sh.lineTo(sgn*.9,-2.4);
      sh.closePath();return sh;
    }
    [1,-1].forEach(function(sgn){
      var wm=new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape(sgn),{depth:.34,bevelEnabled:false}),m.white);
      wm.rotation.x=Math.PI/2;wm.position.y=2.28;add(wm);
      var wl=new THREE.Mesh(new THREE.BoxGeometry(.2,1.15,1.25),m.orng);
      wl.position.set(sgn*7.65,2.85,-1.55);wl.rotation.z=sgn*-.32;add(wl);
      var cap=new THREE.Mesh(new THREE.BoxGeometry(.22,.3,1.25),m.blue);
      cap.position.set(sgn*7.9,3.42,-1.82);cap.rotation.z=sgn*-.32;plane.add(cap);
      var eg=new THREE.Group();
      var nac=new THREE.Mesh(new THREE.CylinderGeometry(.44,.5,1.5,16),m.blue);
      nac.rotation.x=Math.PI/2;eg.add(nac);
      var lip=new THREE.Mesh(new THREE.TorusGeometry(.44,.07,10,18),m.orng);
      lip.position.z=.75;eg.add(lip);
      var fan=new THREE.Mesh(new THREE.CircleGeometry(.38,16),m.fan);
      fan.position.z=.76;eg.add(fan);
      var hub=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),m.white);
      hub.position.z=.8;eg.add(hub);
      var ex=new THREE.Mesh(new THREE.ConeGeometry(.42,.5,14),m.dark);
      ex.rotation.x=-Math.PI/2;ex.position.z=-.95;eg.add(ex);
      eg.position.set(sgn*2.7,1.42,1.35);
      eg.traverse(function(o){o.castShadow=true});
      plane.add(eg);
      var pyl=new THREE.Mesh(new THREE.BoxGeometry(.55,.62,1.0),m.white);
      pyl.position.set(sgn*2.7,1.9,1.2);add(pyl);
    });
    /* swept tail fin carrying the stripes upward */
    var finShape=new THREE.Shape();
    finShape.moveTo(-4.1,0);finShape.lineTo(-6.7,2.5);finShape.lineTo(-7.9,2.5);finShape.lineTo(-7.7,0);
    finShape.closePath();
    var fin=new THREE.Mesh(new THREE.ExtrudeGeometry(finShape,{depth:.26,bevelEnabled:false}),m.white);
    fin.rotation.y=-Math.PI/2;fin.position.set(.13,2.05,0);add(fin);
    var fb1=new THREE.Mesh(new THREE.BoxGeometry(.34,.55,1.5),m.blue);
    fb1.position.set(0,3.3,-6.15);fb1.rotation.x=.5;plane.add(fb1);
    var fb2=new THREE.Mesh(new THREE.BoxGeometry(.34,.45,1.9),m.orng);
    fb2.position.set(0,4.15,-6.9);fb2.rotation.x=.5;plane.add(fb2);
    /* horizontal stabilizer with orange tips */
    var ht=new THREE.Mesh(new THREE.BoxGeometry(6,.28,1.7),m.white);
    ht.position.set(0,2.6,-6.3);add(ht);
    [-1,1].forEach(function(s){
      var tt=new THREE.Mesh(new THREE.BoxGeometry(.7,.3,1.1),m.orng);
      tt.position.set(s*3.1,2.6,-6.6);plane.add(tt);
    });
  }

  /* ---- 5. wait for the airport plane to appear, then swap the look ---- */
  var tries=0;
  (function look(){
    var sc=window.__ahadScene,found=null;
    if(sc){
      for(var i=0;i<sc.children.length;i++){
        var g=sc.children[i];
        if(g&&g.isGroup&&g.children.length===5&&g.position.x===0&&Math.abs(g.position.y)<.5&&Math.abs(g.position.z-410)<4){found=g;break}
      }
    }
    if(found){
      try{buildPlane(found)}catch(e){}
      return;
    }
    if(++tries<250)setTimeout(look,120);
  })();
})();
