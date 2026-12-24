/* City Drive 3D - keyboard hygiene helper.
   Keeps walking and driving answer to WASD: refocuses the window when an
   iframe steals focus, and releases stuck keys when the tab loses focus.
   Loads before the game script. The plane look now lives directly inside
   city-drive-3d.html (cartoon fighter jet), so no livery swap happens here. */
(function(){
  'use strict';

  /* ---- 1. never lose WASD: keep keyboard focus on the game ---- */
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

  /* ---- 2. never keep stuck keys: release all movement keys on blur ---- */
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
})();
