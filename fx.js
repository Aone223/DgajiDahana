"use strict";
/* ============================================================
   DGAJI — EFEK ANIMASI (fx.js)
   Gaya: halus, rapi, profesional.
   Semua efek dimatikan otomatis kalau HP diset "kurangi gerakan".
   ============================================================ */
var FX=(function(){
  function calm(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}
  function fine(){try{return matchMedia('(hover:hover) and (pointer:fine)').matches;}catch(e){return false;}}
  function buzz(p){try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}}
  function replay(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}

  /* ---------- background bergerak ---------- */
  function makeBg(host){
    if(!host||host.querySelector(':scope>.fx-bg'))return null;
    var bg=document.createElement('div');bg.className='fx-bg';bg.setAttribute('aria-hidden','true');
    bg.innerHTML='<i class="fx-orb o1"></i><i class="fx-orb o2"></i><i class="fx-orb o3"></i>'+
      '<i class="fx-grid"></i><i class="fx-sweep"></i><i class="fx-grain"></i>';
    host.insertBefore(bg,host.firstChild);return bg;}
  function background(){
    makeBg(document.getElementById('onboard'));
    var bg=makeBg(document.querySelector('.shell'));if(!bg)return;
    /* parallax halus mengikuti kursor (laptop) */
    /* HP dengan prosesor/RAM kecil: background tidak bergerak */
    try{if((navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||(navigator.deviceMemory&&navigator.deviceMemory<=2))
      document.documentElement.classList.add('fx-lite');}catch(e){}
    if(fine()&&!calm()){var raf=0;
      window.addEventListener('pointermove',function(e){if(raf)return;raf=requestAnimationFrame(function(){raf=0;
        bg.style.setProperty('--px',((e.clientX/innerWidth)-.5).toFixed(3));
        bg.style.setProperty('--py',((e.clientY/innerHeight)-.5).toFixed(3));});},{passive:true});}
  }

  /* ---------- cahaya mengikuti kursor di kartu (laptop) ---------- */
  function spotlight(){
    if(!fine())return;
    document.addEventListener('pointermove',function(e){
      var c=e.target.closest&&e.target.closest('.card,.result,.btn');if(!c)return;
      var r=c.getBoundingClientRect();
      c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
    },{passive:true});
  }

  /* ---------- angka bergulir halus ---------- */
  function roll(el,from,to,render){
    if(!el)return;
    if(calm()||from===null||from===to){el.innerHTML=render(to);return;}
    var start=null,dur=420;cancelAnimationFrame(el._raf);
    function step(ts){if(start===null)start=ts;var p=Math.min((ts-start)/dur,1),e=1-Math.pow(1-p,3);
      var v=from+(to-from)*e;el.innerHTML=render(p<1?Math.round(v*10)/10:to);
      if(p<1)el._raf=requestAnimationFrame(step);}
    el._raf=requestAnimationFrame(step);
  }

  /* ---------- ikon tab "tergambar" ---------- */
  function prepIcons(){
    document.querySelectorAll('.tab svg').forEach(function(svg){
      svg.querySelectorAll('path,line,rect,circle').forEach(function(s,i){
        s.setAttribute('pathLength','1');s.style.setProperty('--d',(i*0.06)+'s');});});
  }
  function drawIcon(tab){if(calm()||!tab)return;replay(tab,'fx-draw');}

  /* ---------- indikator tab yang bergeser ---------- */
  var pill;
  function movePill(instant){
    var bar=document.querySelector('.tabbar'),on=bar&&bar.querySelector('.tab.on');if(!bar||!on)return;
    if(!pill){pill=document.createElement('span');pill.className='fx-pill';pill.innerHTML='<i></i>';
      bar.insertBefore(pill,bar.firstChild);bar.classList.add('fx-has-pill');}
    var br=bar.getBoundingClientRect(),r=on.getBoundingClientRect();if(!r.width)return;
    if(instant)pill.style.transition='none';
    pill.style.width=r.width+'px';pill.style.height=r.height+'px';
    pill.style.transform='translate('+(r.left-br.left)+'px,'+(r.top-br.top)+'px)';
    if(instant){void pill.offsetWidth;pill.style.transition='';}
  }

  /* ---------- kalender: sel muncul bergelombang ---------- */
  function wave(grid){
    if(!grid||calm())return;
    var cells=grid.querySelectorAll('.cd'),cols=7;
    cells.forEach(function(c,i){var row=Math.floor(i/cols),col=i%cols;
      c.style.animationDelay=((row+col)*0.022)+'s';c.classList.add('fx-in');});
  }

  /* ---------- daftar muncul bergantian ---------- */
  function stagger(el){if(!el||calm())return;replay(el,'fx-stagger');}

  /* ---------- tombol simpan: berubah jadi tanda centang ---------- */
  var TICK='<svg class="fx-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.5l4.2 4.2L19 7"/></svg>';
  function saved(btn){
    buzz(8);
    if(btn&&!calm()){
      var old=btn._old||btn.innerHTML;btn._old=old;btn.classList.add('fx-ok');btn.innerHTML=TICK+'<span>Tersimpan</span>';
      clearTimeout(btn._t);btn._t=setTimeout(function(){btn.classList.remove('fx-ok');btn.innerHTML=old;btn._old=null;},1400);
    }
    var tab=document.querySelector('.tab[data-tab="riwayat"]');
    if(tab&&!tab.classList.contains('on'))tab.classList.add('fx-new');
  }

  /* ---------- gagal: geser kecil ---------- */
  function shake(el){buzz(14);replay(el,'fx-shake');}

  function init(){
    background();spotlight();prepIcons();
    document.querySelectorAll('.tab').forEach(function(b){b.addEventListener('click',function(){
      b.classList.remove('fx-new');drawIcon(b);requestAnimationFrame(function(){movePill(false);});});});
    window.addEventListener('resize',function(){movePill(true);});
    setTimeout(function(){movePill(true);drawIcon(document.querySelector('.tab.on'));},80);
  }

  return {roll:roll,saved:saved,shake:shake,replay:replay,calm:calm,init:init,movePill:movePill,wave:wave,stagger:stagger};
})();
