// ══════════════════════════════════════════════
// FIX 1 — FIAB: Detección del navegador de Facebook/Instagram
// ══════════════════════════════════════════════
(function(){
  var ua = navigator.userAgent || '';
  var isFIAB = /FBAN|FBAV|FB_IAB|Instagram|Line\/|KAKAOTALK|MicroMessenger/i.test(ua);
  if(isFIAB){
    var banner = document.getElementById('fiab-banner');
    if(banner) banner.style.display = 'block';
    document.body.style.paddingTop = '70px';
  }
})();

function abrirFiabModal(){
  var m = document.getElementById('fiab-modal');
  var urlEl = document.getElementById('fiab-url-display');
  if(urlEl) urlEl.textContent = location.href;
  if(m){ m.style.display='flex'; }
}
function cerrarFiabModal(){
  var m = document.getElementById('fiab-modal');
  if(m) m.style.display='none';
}
function copiarLinkFiab(){
  var url = location.href;
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(url).then(function(){
      var btn = document.querySelector('#fiab-modal .btn-copy');
      if(btn){ btn.textContent='✅ ¡Link copiado!'; setTimeout(function(){ btn.textContent='📋 Copiar link'; },2000); }
    });
  } else {
    // Fallback para FIAB que bloquea clipboard API
    var ta = document.createElement('textarea');
    ta.value = url; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    try{ document.execCommand('copy'); } catch(e){}
    document.body.removeChild(ta);
    var btn = document.querySelector('#fiab-modal .btn-copy');
    if(btn){ btn.textContent='✅ ¡Link copiado!'; setTimeout(function(){ btn.textContent='📋 Copiar link'; },2000); }
  }
}

// ══════════════════════════════════════════════
// FIX 2 — Feedback nativo con envío por email
// URL del Google Apps Script (ver instrucciones abajo)
// ══════════════════════════════════════════════
var DEST_EMAIL = 'bautistalujangomez@gmail.com';
var fbRating = 0;
var fbPlat = '';

function selRating(val){
  fbRating = val;
  document.querySelectorAll('.fb-rate-btn').forEach(function(b){
    b.classList.toggle('sel', parseInt(b.dataset.v) === val);
  });
}
function selFbPlat(btn){
  fbPlat = btn.textContent;
  document.querySelectorAll('.fb-chip-btn').forEach(function(b){ b.classList.remove('sel'); });
  btn.classList.add('sel');
}
function enviarFeedback(){
  if(!fbRating){ toast('Seleccioná cuánto te ayuda la app','warn'); return; }

  var ratingTexto = fbRating===1?'😕 Poco':fbRating===2?'🙂 Bastante':'🔥 Mucho';
  var comentario  = (document.getElementById('fb-comentario')||{}).value || '(sin comentario)';
  var plat        = fbPlat || 'No indicó';
  var fecha       = new Date().toLocaleString('es-AR');

  var asunto = encodeURIComponent('🚗 Feedback ConViene — ' + ratingTexto);
  var cuerpo = encodeURIComponent(
    '¿Cuánto te ayuda la app?: ' + ratingTexto + '\n' +
    'Plataforma que más usás: '  + plat        + '\n' +
    '¿Qué mejorarías?: '         + comentario  + '\n\n' +
    'Fecha: ' + fecha
  );

  // GA4
  try{ gtag('event','feedback_enviado',{rating:fbRating,plataforma:fbPlat}); }catch(e){}

  // Abrir cliente de email nativo — funciona en Chrome, Safari y cualquier navegador real
  window.location.href = 'mailto:' + DEST_EMAIL + '?subject=' + asunto + '&body=' + cuerpo;

  // Mostrar pantalla de éxito después de un pequeño delay
  setTimeout(function(){ mostrarFeedbackExito(); }, 600);
}

function mostrarFeedbackExito(){
  var m = document.getElementById('feedback-trigger-modal');
  if(m){
    m.innerHTML = '<div style="max-width:380px;width:100%;background:#16161f;border:1px solid rgba(16,185,129,.3);border-radius:22px;padding:36px 24px;text-align:center">'
    +'<div style="font-size:3rem;margin-bottom:14px">🎉</div>'
    +'<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:1.5rem;font-weight:900;color:#10b981;margin-bottom:8px">¡Gracias!</div>'
    +'<div style="font-size:.85rem;color:#94a3b8;line-height:1.6;margin-bottom:22px">Tu opinión me llega directo y me ayuda a hacer ConViene mejor para vos y todos los choferes 🙏</div>'
    +'<button onclick="cerrarFeedbackModal()" style="background:linear-gradient(90deg,#f59e0b,#fbbf24);color:#0a0a0f;border:none;border-radius:12px;padding:13px 32px;font-size:1rem;font-weight:900;font-family:\'Barlow Condensed\',sans-serif;letter-spacing:1px;cursor:pointer">Cerrar</button>'
    +'</div>';
  }
  save('cp_feedback_enviado','1');
}

// ══════════════════════════════════════════════
// FIX 3 — GA4 Eventos clave
// ══════════════════════════════════════════════
function trackEvent(nombre, params){
  try{ gtag('event', nombre, params || {}); } catch(e){}
}

// ══════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════
function el(id){return document.getElementById(id);}
function pesos(n){return new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",minimumFractionDigits:0,maximumFractionDigits:0}).format(n);}
function num(id){return parseFloat(el(id).value)||0;}
function setCk(k,v){var d=new Date();d.setFullYear(d.getFullYear()+5);document.cookie=k+"="+encodeURIComponent(v)+";expires="+d.toUTCString()+";path=/;SameSite=Lax";}
function getCk(k){var p=document.cookie.split(";");for(var i=0;i<p.length;i++){var c=p[i].trim();if(c.indexOf(k+"=")===0)return decodeURIComponent(c.substring(k.length+1));}return null;}
function save(k,v){var j=JSON.stringify(v);try{setCk(k,j);}catch(e){}try{localStorage.setItem(k,j);}catch(e){}}
function load(k){try{var v=getCk(k)||localStorage.getItem(k);return v?JSON.parse(v):null;}catch(e){return null;}}
var toastT=null;
function toast(msg,tipo){clearTimeout(toastT);var t=el("toast");t.textContent=msg;t.style.background=tipo==="error"?"#ef4444":tipo==="warn"?"#f59e0b":"#10b981";t.style.display="block";toastT=setTimeout(function(){t.style.display="none";},3000);}

// ═══ PLATAFORMAS ═══
var platActiva="Uber";
var PLAT_COLORS={
  "Uber":{"bg":"#000","color":"#fff","letra":"U"},
  "DiDi":{"bg":"#ff6b00","color":"#fff","letra":"D"},
  "Cabify":{"bg":"#7c3aed","color":"#fff","letra":"C"},
  "inDriver":{"bg":"#16a34a","color":"#fff","letra":"i"},
  "Otro":{"bg":"#334155","color":"#94a3b8","letra":"?"}
};
function selPlat(btn){
  document.querySelectorAll(".plat-btn").forEach(function(b){b.classList.remove("activo");});
  btn.classList.add("activo");
  platActiva=btn.dataset.plat;
}
function platIcon(plat,size){
  size=size||34;
  var p=PLAT_COLORS[plat]||PLAT_COLORS["Otro"];
  return '<div style="width:'+size+'px;height:'+size+'px;border-radius:'+(size*.27)+'px;background:'+p.bg+';color:'+p.color+';display:flex;align-items:center;justify-content:center;font-size:'+(size*.38)+'px;font-weight:900;flex-shrink:0">'+p.letra+'</div>';
}

// ═══ COMBUSTIBLE ═══
var fuelActivo="nafta";
function selFuel(btn){
  document.querySelectorAll(".fuel-btn").forEach(function(b){
    b.style.borderColor="var(--border)";
    b.style.background="var(--card2)";
    b.querySelector("div:last-child").style.color="var(--muted2)";
  });
  btn.style.borderColor="var(--amber)";
  btn.style.background="rgba(245,158,11,.12)";
  btn.querySelector("div:last-child").style.color="var(--amber)";
  fuelActivo=btn.dataset.fuel;
  // Mostrar/ocultar bloques
  el("cfg-bloque-nafta").style.display=(fuelActivo==="nafta"||fuelActivo==="dual")?"block":"none";
  el("cfg-bloque-gnc").style.display=(fuelActivo==="gnc"||fuelActivo==="dual")?"block":"none";
  el("cfg-bloque-dual-extra").style.display=(fuelActivo==="dual")?"block":"none";
  actualizarPreviewCosto();
}
// Preview costo/km en tiempo real
["cfg-consumo","cfg-nafta","cfg-consumo-gnc","cfg-gnc","cfg-desgaste","cfg-km-nafta-dual"].forEach(function(id){
  var inp=el(id);if(inp)inp.addEventListener("input",actualizarPreviewCosto);
});
function actualizarPreviewCosto(){
  var c=leerInputsCfg();
  var ckm=calcCostoKm(c);
  if(ckm>0){
    el("cfg-costo-preview").style.display="block";
    el("cfg-costo-val").textContent=pesos(ckm)+"/km";
  }
}

// ═══ CONFIG ═══
var cfgVisible=false;
function toggleCfg(){cfgVisible=!cfgVisible;el("cfg-panel").style.display=cfgVisible?"block":"none";}

function leerInputsCfg(){
  return {
    fuel:fuelActivo,
    consumo:parseFloat(el("cfg-consumo").value)||10,
    nafta:parseFloat(el("cfg-nafta").value)||1350,
    consumoGnc:parseFloat(el("cfg-consumo-gnc").value)||8,
    gnc:parseFloat(el("cfg-gnc").value)||380,
    kmNaftaDual:parseFloat(el("cfg-km-nafta-dual").value)||3,
    desgaste:parseFloat(el("cfg-desgaste").value)||80,
    minimo:parseFloat(el("cfg-minimo").value)||300
  };
}
function calcCostoKm(c){
  if(c.fuel==="nafta") return (c.consumo/100)*c.nafta+c.desgaste;
  if(c.fuel==="gnc") return (c.consumoGnc/100)*c.gnc+c.desgaste;
  var refKm=10,kmGnc=Math.max(refKm-c.kmNaftaDual,0);
  return (c.kmNaftaDual/refKm)*(c.consumo/100)*c.nafta+(kmGnc/refKm)*(c.consumoGnc/100)*c.gnc+c.desgaste;
}
function getCfg(){
  var c=load("cp_cfg");
  return c||{fuel:"nafta",consumo:10,nafta:1350,consumoGnc:8,gnc:380,kmNaftaDual:3,desgaste:80,minimo:300};
}
function guardarCfg(){
  var c=leerInputsCfg();
  save("cp_cfg",c);
  trackEvent('configuracion_guardada',{fuel:c.fuel});
  cfgVisible=false;
  el("cfg-panel").style.display="none";
  toast("✅ Configuración guardada");
}

// Cargar cfg en inputs al inicio
(function(){
  var c=getCfg();
  fuelActivo=c.fuel||"nafta";
  el("cfg-consumo").value=c.consumo;
  el("cfg-nafta").value=c.nafta;
  el("cfg-consumo-gnc").value=c.consumoGnc||8;
  el("cfg-gnc").value=c.gnc||380;
  el("cfg-km-nafta-dual").value=c.kmNaftaDual||3;
  el("cfg-desgaste").value=c.desgaste;
  el("cfg-minimo").value=c.minimo;
  document.querySelectorAll(".fuel-btn").forEach(function(b){
    if(b.dataset.fuel===fuelActivo){
      b.style.borderColor="var(--amber)";b.style.background="rgba(245,158,11,.12)";
      b.querySelector("div:last-child").style.color="var(--amber)";
    }
  });
  el("cfg-bloque-nafta").style.display=(fuelActivo==="nafta"||fuelActivo==="dual")?"block":"none";
  el("cfg-bloque-gnc").style.display=(fuelActivo==="gnc"||fuelActivo==="dual")?"block":"none";
  el("cfg-bloque-dual-extra").style.display=(fuelActivo==="dual")?"block":"none";
  actualizarPreviewCosto();
})();

// ═══ CALCULO ═══
function costoKm(){
  var c=getCfg();
  return calcCostoKm(c);
}
function calcLive(){
  var km=parseFloat(el("v-km").value);
  var monto=parseFloat(el("v-monto").value);
  if(!km||!monto||isNaN(km)||isNaN(monto))return;
  // solo actualiza el chip si ya hay resultado visible
  if(el("resultado").innerHTML==="")return;
  calcularViaje(true);
}

var ultimoResultado=null;
function calcularViaje(silencioso){
  var km=parseFloat(el("v-km").value)||0;
  var kmBusca=parseFloat(el("v-km-busca").value)||0;
  var monto=parseFloat(el("v-monto").value)||0;
  var peajes=parseFloat(el("v-peajes").value)||0;
  var mins=parseFloat(el("v-mins").value)||0;
  var minsBusca=parseFloat(el("v-mins-busca").value)||0;
  if(!km || km <= 0 || !monto || monto <= 0){
    if(!silencioso)toast("⚠️ Ingresá km y monto válidos","warn");
    return;
  }
  var kmTotal=km+kmBusca;
  var minsTotal=mins+minsBusca;
  var cfg=getCfg();

  // Costo combustible sobre km totales
  var costoCombustible;
  if(cfg.fuel==="dual"){
    var kn=Math.min(cfg.kmNaftaDual,kmTotal),kg=Math.max(kmTotal-cfg.kmNaftaDual,0);
    costoCombustible=(kn*(cfg.consumo/100))*cfg.nafta+(kg*(cfg.consumoGnc/100))*cfg.gnc;
  } else if(cfg.fuel==="gnc"){
    costoCombustible=(kmTotal*(cfg.consumoGnc/100))*cfg.gnc;
  } else {
    costoCombustible=(kmTotal*(cfg.consumo/100))*cfg.nafta;
  }
  var costoDesgaste=kmTotal*cfg.desgaste;
  var costoTotal=costoCombustible+costoDesgaste+peajes;
  var ganancia=monto-costoTotal;
  var gKm=ganancia/km;
  var gHora=minsTotal>0?(ganancia/(minsTotal/60)):null;
  var semaforo=ganancia<0?"rojo":(gKm<cfg.minimo?"amarillo":"verde");

  // Detalle combustible
  var fuelDetalle="";
  if(cfg.fuel==="nafta"){var l=(kmTotal*cfg.consumo/100);fuelDetalle="⛽ "+l.toFixed(2)+"L · "+pesos(l*cfg.nafta);}
  else if(cfg.fuel==="gnc"){var m=(kmTotal*cfg.consumoGnc/100);fuelDetalle="🔵 "+m.toFixed(2)+"m³ · "+pesos(m*cfg.gnc);}
  else{var knd=Math.min(cfg.kmNaftaDual,kmTotal),kgd=Math.max(kmTotal-cfg.kmNaftaDual,0);var ld=(knd*cfg.consumo/100),md=(kgd*cfg.consumoGnc/100);fuelDetalle="⛽ "+ld.toFixed(2)+"L ("+pesos(ld*cfg.nafta)+") + 🔵 "+md.toFixed(2)+"m³ ("+pesos(md*cfg.gnc)+")";}

  ultimoResultado={plat:platActiva,km:km,kmBusca:kmBusca,kmTotal:kmTotal,monto:monto,peajes:peajes,mins:mins,minsBusca:minsBusca,minsTotal:minsTotal,costoTotal:costoTotal,costoCombustible:costoCombustible,costoDesgaste:costoDesgaste,ganancia:ganancia,gKm:gKm,gHora:gHora,semaforo:semaforo,fuel:cfg.fuel};
  if(!silencioso) trackEvent('viaje_calculado',{plataforma:platActiva,semaforo:semaforo,ganancia_positiva:ganancia>=0});

  var semClass="sem-"+semaforo;
  var emoji=semaforo==="verde"?"✅":semaforo==="amarillo"?"⚠️":"❌";
  var titulo=semaforo==="verde"?"¡Te conviene!":semaforo==="amarillo"?"Viaje justo":"No te conviene";
  var tagClass="tag-"+(semaforo==="verde"?"v":semaforo==="amarillo"?"a":"r");

  var html='<div class="semaforo '+semClass+'">';
  html+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">';
  html+='<div class="sem-titulo" style="font-size:1.3rem">'+emoji+' '+titulo+'</div>';
  html+=platIcon(platActiva,32);
  html+='</div>';
  // Ganancia grande y visible
  html+='<div style="display:flex;align-items:baseline;gap:10px;margin-bottom:4px">';
  html+='<div class="sem-monto" style="font-size:4.2rem;line-height:1;text-shadow:0 0 40px rgba(255,255,255,.15)">'+(ganancia>=0?pesos(ganancia):"-"+pesos(Math.abs(ganancia)))+'</div>';
  html+='<span class="tag '+tagClass+'" style="font-size:.85rem;padding:5px 10px">'+(semaforo==="verde"?"RENTABLE":semaforo==="amarillo"?"JUSTO":"PÉRDIDA")+'</span>';
  html+='</div>';
  html+='<div class="sem-sub" style="margin-bottom:10px">ganancia neta real · '+kmTotal.toFixed(1)+' km en total</div>';
  // Stats rápidos
  html+='<div class="stats-row" style="margin-bottom:10px">';
  html+='<div class="stat-box"><div class="stat-val">'+pesos(gKm)+'/km</div><div class="stat-lbl">Por km útil</div></div>';
  html+='<div class="stat-box"><div class="stat-val">'+km+'+'+(kmBusca||0)+' km</div><div class="stat-lbl">Viaje+Busca</div></div>';
  html+='<div class="stat-box"><div class="stat-val">'+(gHora!==null?pesos(gHora)+'/h':'—')+'</div><div class="stat-lbl">Por hora</div></div>';
  html+='</div>';
  // Desglose
  html+='<div style="background:rgba(0,0,0,.25);border-radius:10px;padding:10px;font-size:.72rem;display:flex;flex-direction:column;gap:4px">';
  html+='<div style="display:flex;justify-content:space-between;font-weight:700"><span>Monto neto</span><span>'+pesos(monto)+'</span></div>';
  html+='<div style="display:flex;justify-content:space-between"><span style="opacity:.7">Combustible ('+kmTotal.toFixed(1)+'km)</span><span style="color:#fca5a5">−'+pesos(costoCombustible)+'</span></div>';
  if(kmBusca>0) html+='<div style="font-size:.67rem;opacity:.5;padding-left:8px">↳ incl. '+kmBusca+'km buscando al pasajero</div>';
  html+='<div style="display:flex;justify-content:space-between"><span style="opacity:.7">Desgaste auto</span><span style="color:#fca5a5">−'+pesos(costoDesgaste)+'</span></div>';
  if(peajes>0) html+='<div style="display:flex;justify-content:space-between"><span style="opacity:.7">🛣️ Peajes</span><span style="color:#fca5a5">−'+pesos(peajes)+'</span></div>';
  html+='<div style="font-size:.65rem;opacity:.45;margin-top:2px">'+fuelDetalle+'</div>';
  html+='</div></div>';
  html+='<button class="btn-save" onclick="guardarViaje()">💾 Guardar en historial</button>';

  el("resultado").innerHTML=html;
  // Scroll al resultado para verlo sin bajar
  el("resultado").scrollIntoView({behavior:"smooth",block:"start"});
}

// ═══ HISTORIAL ═══
var H=load("cp_h")||[];
var verDetalle=false;
var periodoActivo="hoy"; // "hoy" | "semana" | "mes"

function guardarViaje(){
  if(!ultimoResultado){toast("⚠️ Calculá un viaje primero","warn");return;}
  var r=ultimoResultado;
  H.unshift({
    id:Date.now(),
    fecha:new Date().toLocaleDateString("es-AR"),
    hora:new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"}),
    ts:Date.now(),
    plat:r.plat,km:r.km,kmBusca:r.kmBusca,kmTotal:r.kmTotal,
    monto:r.monto,peajes:r.peajes,
    mins:r.minsTotal,costoTotal:r.costoTotal,
    ganancia:r.ganancia,gKm:r.gKm,gHora:r.gHora,semaforo:r.semaforo
  });
  save("cp_h",H);

  // ── TRIGGER FEEDBACK después de 5 viajes ──
  var count=parseInt(load("cp_viajes_count")||"0")+1;
  save("cp_viajes_count", count);
  if(count>=5 && !load("cp_feedback_enviado")){
    save("cp_feedback_enviado","1");
    setTimeout(function(){mostrarFeedbackModal();},1000);
  }
  // ──────────────────────────────────────────

  el("v-km").value="";el("v-monto").value="";el("v-mins").value="";
  el("v-km-busca").value="";el("v-mins-busca").value="";el("v-peajes").value="";
  el("resultado").innerHTML="";
  ultimoResultado=null;
  renderHistorial();
  trackEvent('viaje_guardado',{plataforma:platActiva,semaforo:r.semaforo||''});
  toast("💾 Viaje guardado");
}

function mostrarFeedbackModal(){
  var m=el("feedback-trigger-modal");
  if(m)m.style.display="flex";
}
function cerrarFeedbackModal(){
  var m=el("feedback-trigger-modal");
  if(m)m.style.display="none";
  save("cp_feedback_enviado","1");
}

window.eliminarViaje=function(id){
  H=H.filter(function(v){return v.id!==id;});
  save("cp_h",H);
  renderHistorial();
};

function filtrarH(periodo){
  var ahora=Date.now();
  var hoy=new Date(); hoy.setHours(0,0,0,0);
  return H.filter(function(v){
    var d=new Date(v.ts);
    if(periodo==="hoy"){d.setHours(0,0,0,0);return d.getTime()===hoy.getTime();}
    if(periodo==="semana"){return ahora-v.ts<=7*86400000;}
    if(periodo==="mes"){return ahora-v.ts<=30*86400000;}
    return true;
  });
}

function renderHistorial(){
  var d=el("historial-wrap");
  if(!H.length){d.innerHTML="";return;}

  var viajesFilter=filtrarH(periodoActivo);
  var totalGan=viajesFilter.reduce(function(s,v){return s+v.ganancia;},0);
  var totalKm=viajesFilter.reduce(function(s,v){return s+v.km;},0);
  var totalMonto=viajesFilter.reduce(function(s,v){return s+v.monto;},0);
  var totalMins=viajesFilter.reduce(function(s,v){return s+(v.mins||0);},0);

  // Resumen por plataforma
  var platMap={};
  viajesFilter.forEach(function(v){
    if(!platMap[v.plat])platMap[v.plat]={gan:0,km:0,monto:0,viajes:0};
    platMap[v.plat].gan+=v.ganancia;
    platMap[v.plat].km+=v.km;
    platMap[v.plat].monto+=v.monto;
    platMap[v.plat].viajes++;
  });
  var maxGan=Math.max.apply(null,Object.values(platMap).map(function(p){return p.gan;}));

  var html='<div class="card">';
  // Tabs período
  html+='<div class="periodo-tabs">';
  ["hoy","semana","mes"].forEach(function(t){
    var lbl=t==="hoy"?"Hoy":t==="semana"?"7 días":"30 días";
    html+='<button class="per-tab'+(periodoActivo===t?" activo":"")+'" onclick="cambiarPeriodo(\''+t+'\')">'+lbl+'</button>';
  });
  html+='</div>';

  // Acumulado
  html+='<div style="margin-bottom:12px"><div class="card-title" style="margin-bottom:10px">';
  html+='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" x2="12" y1="1" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>Resumen</div>';
  html+='<div class="acum-grid">';
  html+='<div class="acum-box"><div class="acum-val" style="color:'+(totalGan>=0?"var(--green)":"var(--red)")+'">'+pesos(totalGan)+'</div><div class="acum-lbl">Ganancia neta</div></div>';
  html+='<div class="acum-box"><div class="acum-val" style="color:var(--amber)">'+pesos(totalMonto)+'</div><div class="acum-lbl">Total cobrado</div></div>';
  html+='<div class="acum-box"><div class="acum-val">'+totalKm.toFixed(1)+' km</div><div class="acum-lbl">Km recorridos</div></div>';
  html+='<div class="acum-box"><div class="acum-val">'+(totalKm>0?pesos(totalGan/totalKm)+'/km':'—')+'</div><div class="acum-lbl">Promedio por km</div></div>';
  if(totalMins>0){
    html+='<div class="acum-box" style="grid-column:span 2"><div class="acum-val">'+pesos(totalGan/(totalMins/60))+'/h</div><div class="acum-lbl">Ganancia por hora ('+Math.round(totalMins)+'min registrados)</div></div>';
  }
  html+='</div></div>';

  // Resumen por plataforma (solo si hay más de 1)
  var plats=Object.keys(platMap);
  if(plats.length>0){
    html+='<div class="sep"></div>';
    html+='<div class="card-title" style="margin-bottom:10px"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="m8 21 4-4 4 4M2 17h20"/></svg>Por plataforma</div>';
    plats.sort(function(a,b){return platMap[b].gan-platMap[a].gan;}).forEach(function(plat){
      var p=platMap[plat];
      var pct=maxGan>0?(p.gan/maxGan*100):0;
      html+='<div class="plat-resumen">';
      html+='<div class="plat-res-header">'+platIcon(plat,30);
      html+='<div class="plat-res-nombre">'+plat+'<br><span style="font-size:.68rem;color:var(--muted);font-family:Barlow,sans-serif;font-weight:400">'+p.viajes+' viaje'+(p.viajes!==1?'s':'')+' · '+p.km.toFixed(1)+' km</span></div>';
      html+='<div class="plat-res-total">'+(p.gan>=0?pesos(p.gan):"-"+pesos(Math.abs(p.gan)))+'</div></div>';
      html+='<div class="plat-bar"><div class="plat-bar-fill" style="width:'+Math.max(pct,3)+'%"></div></div>';
      html+='<div class="plat-stats-mini">';
      html+='<div class="mini-stat"><div class="mini-val">'+(p.km>0?pesos(p.gan/p.km):'-')+'</div><div class="mini-lbl">/km</div></div>';
      html+='<div class="mini-stat"><div class="mini-val">'+pesos(p.monto/p.viajes)+'</div><div class="mini-lbl">Promedio viaje</div></div>';
      html+='<div class="mini-stat"><div class="mini-val">'+(p.monto>0?Math.round(p.gan/p.monto*100)+'%':'—')+'</div><div class="mini-lbl">Margen</div></div>';
      html+='</div></div>';
    });
  }

  // Detalle viajes
  html+='<div class="sep"></div>';
  html+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">';
  html+='<div class="card-title" style="margin:0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>&nbsp;Viajes ('+viajesFilter.length+')</div>';
  html+='<button class="btn-link" onclick="verDetalle=!verDetalle;renderHistorial()">'+(verDetalle?"Ocultar":"Ver todos")+'</button>';
  html+='</div>';

  if(verDetalle){
    viajesFilter.forEach(function(v){
      var semColor=v.semaforo==="verde"?"var(--green)":v.semaforo==="amarillo"?"#fbbf24":"var(--red)";
      html+='<div class="viaje-fila">';
      html+=platIcon(v.plat,34);
      html+='<div class="viaje-info">';
      html+='<div style="display:flex;align-items:center;gap:7px"><div class="viaje-ganancia" style="color:'+semColor+'">'+(v.ganancia>=0?pesos(v.ganancia):"-"+pesos(Math.abs(v.ganancia)))+'</div><span class="tag tag-'+(v.semaforo==="verde"?"v":v.semaforo==="amarillo"?"a":"r")+'">'+pesos(v.gKm)+'/km</span></div>';
      html+='<div class="viaje-detalle">'+v.fecha+' '+v.hora+' · '+v.plat+' · cobrado: '+pesos(v.monto)+(v.kmBusca>0?' · busca: '+v.kmBusca.toFixed(1)+'km':'')+'</div>';
      html+='</div>';
      html+='<div style="text-align:right;flex-shrink:0">';
      html+='<div style="font-size:.85rem;font-weight:600">'+v.km.toFixed(1)+' km</div>';
      html+='<button class="btn-x" onclick="eliminarViaje('+v.id+')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg></button>';
      html+='</div></div>';
    });
    if(viajesFilter.length===0){
      html+='<div style="text-align:center;color:var(--muted);font-size:.82rem;padding:16px">Sin viajes en este período</div>';
    }
  }

  html+='</div>';
  d.innerHTML=html;
}

window.cambiarPeriodo=function(p){periodoActivo=p;renderHistorial();};

// Init
renderHistorial();

// ═══ TUTORIAL ═══
function abrirTutorial(){
  el("tutorial-modal").style.display="block";
  document.body.style.overflow="hidden";
}
function cerrarTutorial(){
  el("tutorial-modal").style.display="none";
  document.body.style.overflow="";
  save("cp_tutorial_visto","1");
}
// Cerrar tocando fuera
el("tutorial-modal").addEventListener("click",function(e){
  if(e.target===this)cerrarTutorial();
});
// Onboarding automático primera vez
(function(){
  var visto=load("cp_tutorial_visto");
  if(!visto){
    setTimeout(function(){ abrirTutorial(); },1800);
  }
})();

// ═══ SPLASH ═══
function hideSplash(){
  var s=el("splash");
  if(!s||s.classList.contains("hide"))return;
  s.classList.add("hide");
  setTimeout(function(){if(s&&s.parentNode)s.parentNode.removeChild(s);},600);
}
window.addEventListener("load",function(){
  setTimeout(hideSplash,1600);
});
// Fallback: si window.load tarda más de 4s (bloqueado por consent banner), forzar cierre
setTimeout(hideSplash,4000);

// ═══ PWA ═══
(function(){
  function genIcon(size,cb){
    var c=document.createElement("canvas");
    c.width=size;c.height=size;
    var ctx=c.getContext("2d");
    var s=size/48; // scale factor

    // Fondo degradado amber
    var g=ctx.createLinearGradient(0,0,size,size);
    g.addColorStop(0,"#f59e0b");g.addColorStop(1,"#fbbf24");
    ctx.fillStyle=g;
    roundRect(ctx,0,0,size,size,size*0.22);
    ctx.fill();

    ctx.save();
    ctx.scale(s,s);

    // Carrocería
    ctx.fillStyle="#0a0a0f";
    roundRectPath(ctx,6,22,36,16,4);ctx.fill();

    // Techo
    ctx.beginPath();
    ctx.moveTo(14,22);ctx.lineTo(16,13);
    ctx.quadraticCurveTo(17,11,20,11);
    ctx.lineTo(28,11);
    ctx.quadraticCurveTo(31,11,32,13);
    ctx.lineTo(34,22);ctx.closePath();
    ctx.fillStyle="#0a0a0f";ctx.fill();

    // Parabrisas
    ctx.beginPath();
    ctx.moveTo(16.5,22);ctx.lineTo(18,14.5);
    ctx.quadraticCurveTo(18.5,13,20.5,13);
    ctx.lineTo(27.5,13);
    ctx.quadraticCurveTo(29.5,13,30,14.5);
    ctx.lineTo(31.5,22);ctx.closePath();
    ctx.fillStyle="#fbbf24";ctx.globalAlpha=0.9;ctx.fill();ctx.globalAlpha=1;

    // Ruedas
    [[13,38],[35,38]].forEach(function(w){
      ctx.beginPath();ctx.arc(w[0],w[1],5.5,0,Math.PI*2);
      ctx.fillStyle="#1c1c28";ctx.fill();
      ctx.strokeStyle="#f59e0b";ctx.lineWidth=2;ctx.stroke();
      ctx.beginPath();ctx.arc(w[0],w[1],2.5,0,Math.PI*2);
      ctx.fillStyle="#f59e0b";ctx.fill();
    });

    // Faros
    ctx.fillStyle="#fbbf24";
    [[8,25],[33,25]].forEach(function(f){
      roundRectPath(ctx,f[0],f[1],7,4,2);ctx.fill();
    });

    // Parrilla
    ctx.globalAlpha=0.7;
    roundRectPath(ctx,19,30,10,3,1.5);
    ctx.fillStyle="#f59e0b";ctx.fill();
    ctx.globalAlpha=1;

    // Círculo verde $ 
    ctx.beginPath();ctx.arc(38,10,8,0,Math.PI*2);
    ctx.fillStyle="#10b981";ctx.fill();
    ctx.fillStyle="#fff";ctx.font="bold 11px Arial";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("$",38,10.5);

    ctx.restore();
    cb(c.toDataURL("image/png"));
  }

  function roundRect(ctx,x,y,w,h,r){
    ctx.beginPath();ctx.moveTo(x+r,y);
    ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
  }
  function roundRectPath(ctx,x,y,w,h,r){
    roundRect(ctx,x,y,w,h,r);
  }
  genIcon(192,function(i192){
    genIcon(512,function(i512){
      el("pwa-apple-icon").href=i192;
      var m={name:"ConViene",short_name:"ConViene",description:"Calculadora de viajes para choferes de plataformas",start_url:location.href,scope:location.href,display:"standalone",orientation:"portrait",background_color:"#0a0a0f",theme_color:"#0a0a0f",icons:[{src:i192,sizes:"192x192",type:"image/png",purpose:"any maskable"},{src:i512,sizes:"512x512",type:"image/png",purpose:"any maskable"}]};
      var blob=new Blob([JSON.stringify(m)],{type:"application/manifest+json"});
      el("pwa-manifest").href=URL.createObjectURL(blob);
    });
  });
  if("serviceWorker" in navigator){
    // SW como data URI — evita el problema del blob: URL que cambia en cada carga
    var swCode = "var C='cp-v2';self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.add(self.location.href);}));self.skipWaiting();});self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C;}).map(function(k){return caches.delete(k);}));}));clients.claim();});self.addEventListener('fetch',function(e){e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request);}));});"
    var swBlob = new Blob([swCode], {type:"application/javascript"});
    var swUrl = URL.createObjectURL(swBlob);
    navigator.serviceWorker.register(swUrl, {scope:"./"}).catch(function(){});
  }
  var dp=null;
  window.addEventListener("beforeinstallprompt",function(e){
    e.preventDefault();dp=e;
    var b=el("pwa-banner");b.style.display="flex";
    el("pwa-install-btn").onclick=function(){b.style.display="none";dp.prompt();dp.userChoice.then(function(){dp=null;});};
  });
  window.addEventListener("appinstalled",function(){el("pwa-banner").style.display="none";});
  var isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone=window.navigator.standalone===true||window.matchMedia("(display-mode:standalone)").matches;
  if(isIOS&&!standalone)el("ios-tip").style.display="block";
})();
