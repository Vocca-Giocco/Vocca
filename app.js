// ===== Vocca · tienda =====
const PLACEHOLDER="data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='400'%20height='500'%3E%3Crect%20width='100%25'%20height='100%25'%20fill='%23fce4ec'/%3E%3Ctext%20x='50%25'%20y='50%25'%20text-anchor='middle'%20font-family='Georgia,serif'%20font-size='34'%20fill='%23c2185b'%3EVocca%3C/text%3E%3C/svg%3E";

const LS_CART='vocca_carrito', LS_DATOS='vocca_datos';
let T=null, carrito=[], filtroCat='Todas', busq='', selId=null;
let sel={talla:null,color:null,cant:1};
let opc={entrega:'domicilio',pago:'efectivo'};
let pedidoActual=null;

const $=s=>document.querySelector(s);
const app=()=>$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mon=n=>Number(n).toLocaleString('es-ES')+' '+T.tienda.moneda;
const conPct=n=>Math.round(n*(1+T.tienda.porcentajeTransferencia/100));
const prod=id=>T.productos.find(p=>p.id===id);
const visibles=()=>T.productos.filter(p=>p.visible!==false);
const imgSrc=p=>(p.fotos&&p.fotos[0])||PLACEHOLDER;
const soloDigitos=s=>String(s||'').replace(/\D/g,'');
const datosGuardados=()=>{try{return JSON.parse(localStorage.getItem(LS_DATOS))||{}}catch{return {}}};

function guardarCarrito(){localStorage.setItem(LS_CART,JSON.stringify(carrito));contador();}
function contador(){const n=$('#carritoNum');if(n)n.textContent=carrito.reduce((a,i)=>a+i.cantidad,0);}

// ---------- Piezas ----------
function tarjeta(p){
  return `<a class="card" href="#/producto/${esc(p.id)}">
    <img src="${esc(imgSrc(p))}" alt="${esc(p.nombre)}" loading="lazy" onerror="this.onerror=null;this.src=PLACEHOLDER">
    <div class="info">
      <h3>${esc(p.nombre)}${p.nuevo?'<span class="badge">Nuevo</span>':''}</h3>
      <div class="precio">${mon(p.precio)}</div>
      <div class="sub">Transferencia: ${mon(conPct(p.precio))}</div>
    </div></a>`;
}

function infoTienda(){
  const t=T.tienda;
  return `<div class="box"><h3>Cómo comprar</h3>
    <ol><li>Elige tu prenda, talla y color.</li>
    <li>Escribe tus datos para la entrega.</li>
    <li>Elige mensajería o recogida, y efectivo o transferencia.</li>
    <li>Envía tu pedido por WhatsApp. El mensajero te llamará para coordinar.</li></ol>
    <p class="sub">📍 ${esc(t.direccion)}<br>🕘 ${esc(t.horario)}<br>📞 ${esc(t.telefono)}</p></div>`;
}

// ---------- Vistas ----------
function vInicio(){
  const t=T.tienda, v=visibles();
  const nov=(v.some(p=>p.nuevo)?v.filter(p=>p.nuevo):v).slice(0,4);
  return `
    <section class="hero"><h1>${esc(t.nombre)}</h1><p>${esc(t.eslogan)}</p>
      <a class="btn blanco" href="#/catalogo">Descubrir la colección</a></section>
    ${t.bannerAviso?`<div class="aviso">${esc(t.bannerAviso)}</div>`:''}
    <h2>Novedades</h2>
    <div class="grid">${nov.map(tarjeta).join('')}</div>
    <div class="box" style="margin-top:16px"><h3>✨ Clientes del mes</h3>
      <p class="sub">Cada mes regalamos detalles a nuestras 5 clientas más fieles.</p>
      <a class="btn sec" href="#/clientes">Ver ganadoras</a></div>
    ${infoTienda()}`;
}

function vCatalogo(){
  const cats=['Todas',...new Set(visibles().map(p=>p.categoria).filter(Boolean))];
  return `<h2>Catálogo</h2>
    <input id="buscar" placeholder="Buscar prenda…" value="${esc(busq)}" oninput="busq=this.value;pintarLista()">
    <div class="chips">${cats.map(c=>`<button class="chip ${c===filtroCat?'activo':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div id="lista" class="grid"></div>`;
}
function pintarLista(){
  const el=$('#lista'); if(!el) return;
  const q=busq.trim().toLowerCase();
  const l=visibles().filter(p=>(filtroCat==='Todas'||p.categoria===filtroCat) &&
    (!q||(p.nombre+' '+(p.categoria||'')+' '+(p.descripcion||'')).toLowerCase().includes(q)));
  el.innerHTML=l.map(tarjeta).join('')||'<p class="sub">No encontramos prendas con esa búsqueda.</p>';
}

function opciones(titulo,lista,clave){
  if(!lista||!lista.length) return '';
  return `<div class="box"><label>${titulo}</label><div class="opciones">${lista.map(v=>
    `<button class="${sel[clave]===v?'sel':''}" data-clave="${clave}" data-val="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`;
}

function vProducto(id){
  const p=prod(id);
  if(!p) return `<div class="box"><p>Esta prenda ya no está disponible.</p><a class="btn block" href="#/catalogo">Volver al catálogo</a></div>`;
  if(selId!==id){sel={talla:null,color:null,cant:1};selId=id;}
  const fotos=(p.fotos&&p.fotos.length)?p.fotos:[PLACEHOLDER];
  return `
    <div class="galeria">${fotos.map(f=>`<img src="${esc(f)}" alt="${esc(p.nombre)}" onerror="this.onerror=null;this.src=PLACEHOLDER">`).join('')}</div>
    <h2 style="margin-top:14px">${esc(p.nombre)}</h2>
    <p class="sub">${esc(p.categoria||'')}</p>
    <div class="box">
      <div class="precio" style="font-size:22px">${mon(p.precio)} <span class="sub">en efectivo</span></div>
      <div class="sub">Por transferencia: <b>${mon(conPct(p.precio))}</b> (valor agregado ${T.tienda.porcentajeTransferencia}%)</div>
    </div>
    <p>${esc(p.descripcion||'')}</p>
    ${p.caracteristicas&&p.caracteristicas.length?`<div class="box"><h3>Características</h3><ul>${p.caracteristicas.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div>`:''}
    ${opciones('Talla',p.tallas,'talla')}
    ${opciones('Color',p.colores,'color')}
    <div class="box"><label>Cantidad</label>
      <div class="qty"><button data-q="-1">−</button><b id="cant">${sel.cant}</b><button data-q="1">+</button></div></div>
    <div class="aviso">🛍 Somos una tienda virtual: <b>no tenemos probador</b>. Revisa bien las tallas y medidas antes de comprar. Si vienes a recoger, confirma que te quede.</div>
    <div id="msgErr" class="error"></div>
    <button class="btn block" data-accion="añadir">Añadir al pedido</button>`;
}

function añadir(){
  const p=prod(selId), falta=[];
  if(p.tallas&&p.tallas.length&&!sel.talla) falta.push('la talla');
  if(p.colores&&p.colores.length&&!sel.color) falta.push('el color');
  if(falta.length){$('#msgErr').textContent='Elige '+falta.join(' y ')+'.';return;}
  const k=carrito.find(i=>i.id===p.id&&i.talla===sel.talla&&i.color===sel.color);
  if(k) k.cantidad+=sel.cant; else carrito.push({id:p.id,talla:sel.talla,color:sel.color,cantidad:sel.cant});
  guardarCarrito();
  location.hash='#/pedido';
}

function vPedido(){
  if(!carrito.length) return `<div class="box"><h2>Tu pedido está vacío</h2><p>Explora el catálogo y elige lo que te guste.</p><a class="btn block" href="#/catalogo">Ir al catálogo</a></div>`;
  const d=datosGuardados();
  const filas=carrito.map((i,n)=>{
    const p=prod(i.id); if(!p) return '';
    return `<div class="box" style="display:flex;gap:12px;align-items:center">
      <img src="${esc(imgSrc(p))}" alt="" onerror="this.onerror=null;this.src=PLACEHOLDER" style="width:72px;height:90px;object-fit:cover;border-radius:12px">
      <div style="flex:1"><b>${esc(p.nombre)}</b>
        <div class="sub">${i.talla?'Talla '+esc(i.talla):''}${i.color?' · '+esc(i.color):''}</div>
        <div class="qty" style="margin-top:6px">
          <button data-accion="menos" data-n="${n}">−</button><b>${i.cantidad}</b><button data-accion="mas" data-n="${n}">+</button>
          <button class="quitar" data-accion="quitar" data-n="${n}">Quitar</button>
        </div></div></div>`;
  }).join('');
  return `
    <h2>Mi pedido</h2>
    ${filas}
    <form id="form" class="box" onsubmit="return false">
      <h3>Tus datos para la entrega</h3>
      <label>Nombre y apellidos</label>
      <input name="nombre" value="${esc(d.nombre)}" autocomplete="name">
      <label>Dirección exacta (calle, número, entre calles, municipio, referencia)</label>
      <textarea name="direccion" rows="3">${esc(d.direccion)}</textarea>
      <label>Teléfono</label>
      <input name="telefono" inputmode="tel" value="${esc(d.telefono)}">
      <p class="sub">Estos datos son solo para que el mensajero llegue sin equivocarse y para coordinar tu entrega.</p>
      <h3>¿Cómo quieres recibirlo?</h3>
      <label><input type="radio" name="entrega" value="domicilio" ${opc.entrega==='domicilio'?'checked':''}> Mensajería a domicilio</label>
      <label><input type="radio" name="entrega" value="recoger" ${opc.entrega==='recoger'?'checked':''}> Recoger en la tienda</label>
      <h3>Forma de pago</h3>
      <label><input type="radio" name="pago" value="efectivo" ${opc.pago==='efectivo'?'checked':''}> Efectivo</label>
      <label><input type="radio" name="pago" value="transferencia" ${opc.pago==='transferencia'?'checked':''}> Transferencia (valor agregado ${T.tienda.porcentajeTransferencia}%)</label>
      <div id="errForm" class="error"></div>
    </form>
    <div id="resumen"></div>
    <button class="btn block" data-accion="confirmar">Confirmar pedido</button>`;
}

function calcular(){
  const items=carrito.filter(i=>prod(i.id));
  const ef=items.reduce((s,i)=>s+prod(i.id).precio*i.cantidad,0);
  const tr=items.reduce((s,i)=>s+conPct(prod(i.id).precio)*i.cantidad,0);
  const transf=opc.pago==='transferencia';
  const productos=transf?tr:ef;
  const base=T.tienda.envioEfectivo;
  const envio=opc.entrega==='domicilio'?(transf?conPct(base):base):0;
  return {productos,envio,total:productos+envio,transf};
}

function pintarResumen(){
  const el=$('#resumen'); if(!el) return;
  const c=calcular(), recoger=opc.entrega==='recoger';
  el.innerHTML=`<div class="box">
    <div class="fila"><span>Productos (${c.transf?'transferencia':'efectivo'})</span><span>${mon(c.productos)}</span></div>
    <div class="fila"><span>Mensajería${recoger?' (recogida en tienda)':''}</span><span>${recoger?'No aplica':(c.envio?mon(c.envio):'Gratis')}</span></div>
    <div class="fila" style="border:0"><span class="total">Total a pagar</span><span class="total">${mon(c.total)}</span></div>
    <p class="sub">${c.transf?`Pagas por transferencia: los precios incluyen el valor agregado del ${T.tienda.porcentajeTransferencia}%.`:'Pagas en efectivo al recibir.'} El tiempo de entrega te lo confirma el mensajero por teléfono.</p>
    ${recoger?`<div class="aviso"><b>Recogida en tienda:</b> ${esc(T.tienda.direccion)}<br>${esc(T.tienda.horario)}<br>Recuerda que no tenemos probador.</div>`:''}
  </div>`;
}

function confirmar(){
  const f=$('#form');
  const v={nombre:f.nombre.value.trim(),direccion:f.direccion.value.trim(),telefono:soloDigitos(f.telefono.value)};
  const err=[];
  if(v.nombre.length<3) err.push('Escribe tu nombre completo.');
  if(v.direccion.length<10) err.push('Escribe tu dirección exacta.');
  if(v.telefono.length<8||v.telefono.length>10) err.push('Escribe un teléfono válido.');
  if(err.length){$('#errForm').innerHTML=err.join('<br>');$('#form').scrollIntoView({behavior:'smooth'});return;}
  localStorage.setItem(LS_DATOS,JSON.stringify(v));
  const c=calcular();
  pedidoActual={
    codigo:'V'+Date.now().toString().slice(-6),
    cliente:v, entrega:opc.entrega, pago:opc.pago,
    items:carrito.filter(i=>prod(i.id)).map(i=>{const p=prod(i.id);return {nombre:p.nombre,talla:i.talla,color:i.color,cantidad:i.cantidad,precioUnit:opc.pago==='transferencia'?conPct(p.precio):p.precio}}),
    productos:c.productos, envio:c.envio, total:c.total
  };
  abrirModal();
}

function mensaje(p,para){
  const pago=p.pago==='transferencia'?`Transferencia (incluye ${T.tienda.porcentajeTransferencia}% de valor agregado)`:'Efectivo';
  const entrega=p.entrega==='domicilio'?'Mensajería a domicilio':'Recoger en la tienda';
  const lineas=p.items.map(i=>`• ${i.cantidad} x ${i.nombre}${i.talla?' | Talla '+i.talla:''}${i.color?' | Color '+i.color:''} = ${mon(i.precioUnit*i.cantidad)}`).join('\n');
  const intro={dueno:'🛍 *NUEVO PEDIDO* (dueño)',gestor:'🛍 *NUEVO PEDIDO* (gestor de ventas)',mensajero:'🛵 *ENTREGA* (mensajero)'}[para];
  const nota=para==='mensajero'?'\n\nLlamar al cliente antes de salir para confirmar la hora.':'';
  return `${intro} · Pedido ${p.codigo}

*Cliente:* ${p.cliente.nombre}
*Teléfono:* ${p.cliente.telefono}
*Dirección exacta:* ${p.cliente.direccion}

*Productos:*
${lineas}

*Entrega:* ${entrega}
*Pago:* ${pago}
*Productos:* ${mon(p.productos)}
*Mensajería:* ${p.entrega==='domicilio'?mon(p.envio):'No aplica'}
*TOTAL:* ${mon(p.total)}

_Tienda virtual: el cliente fue avisado de que no hay probador._${nota}`;
}

function abrirModal(){
  const p=pedidoActual, primer=p.cliente.nombre.split(' ')[0];
  const enl=(para,txt)=>`<a class="btn block" style="margin-bottom:10px" target="_blank" rel="noopener"
    href="https://wa.me/${soloDigitos(T.tienda.whatsapp[para])}?text=${encodeURIComponent(mensaje(p,para))}">${txt}</a>`;
  $('#modal').innerHTML=`<div class="caja">
    <h2>¡Listo, ${esc(primer)}! 💖</h2>
    <p>Envía tu pedido por WhatsApp (es gratis). Cada persona recibe el mismo resumen con sus datos:</p>
    ${enl('dueno','📩 Enviar al dueño')}
    ${enl('gestor','📩 Enviar al gestor de ventas')}
    ${enl('mensajero','🛵 Enviar al mensajero')}
    <button class="btn sec block" style="margin-bottom:10px" data-accion="copiar">Copiar resumen</button>
    <button class="btn sec block" style="margin-bottom:10px" data-accion="cerrar">Seguir mirando</button>
    <button class="btn block" style="background:#555" data-accion="vaciar">Ya envié el pedido: vaciar</button>
  </div>`;
  $('#modal').classList.remove('hidden');
}

function vClientes(){
  const c=T.clientesDelMes, medallas=['🥇','🥈','🥉','🏅','🏅'];
  return `
    <section class="hero"><h1>✨ Clientes del mes</h1><p>${esc(c.mes)}</p></section>
    <p>${esc(c.reglas)}</p>
    <div class="box">${c.ganadores.map((g,i)=>`
      <div class="fila"><span><span class="medalla">${medallas[i]||''}</span><b>${esc(g.nombre||'Por anunciar')}</b>
        <div class="sub">Regalo: ${esc(g.regalo)}</div></span>
        <span class="precio">${g.valorUSD?'US$ '+esc(g.valorUSD):''}</span></div>`).join('')}
    </div>
    <p class="sub">Los regalos están valorados en dólares y se entregan junto con tu pedido.</p>`;
}

// ---------- Navegación ----------
function render(keep){
  if(!T) return;
  const [a,b]=(location.hash||'#/').slice(1).split('/').filter(Boolean);
  document.querySelectorAll('nav.bottom a').forEach(x=>x.classList.toggle('activo',x.getAttribute('href')==='#/'+(a||'')));
  const vistas={catalogo:vCatalogo,producto:()=>vProducto(b),pedido:vPedido,clientes:vClientes};
  app().innerHTML=(vistas[a]||vInicio)();
  if(a==='catalogo') pintarLista();
  if(a==='pedido') pintarResumen();
  if(!keep) window.scrollTo(0,0);
  contador();
}

// ---------- Eventos ----------
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-accion],[data-clave],[data-q],[data-cat]');
  if(!el) return;
  const d=el.dataset;
  if(d.clave){sel[d.clave]=d.val;render(true);}
  else if(d.q!==undefined){sel.cant=Math.max(1,sel.cant+Number(d.q));const c=$('#cant');if(c)c.textContent=sel.cant;}
  else if(d.cat!==undefined){filtroCat=d.cat;render(true);}
  else switch(d.accion){
    case 'añadir': añadir(); break;
    case 'mas': carrito[d.n].cantidad++; guardarCarrito(); render(true); break;
    case 'menos': carrito[d.n].cantidad=Math.max(1,carrito[d.n].cantidad-1); guardarCarrito(); render(true); break;
    case 'quitar': carrito.splice(d.n,1); guardarCarrito(); render(true); break;
    case 'confirmar': confirmar(); break;
    case 'copiar': navigator.clipboard.writeText(mensaje(pedidoActual,'dueno')).then(()=>alert('Resumen copiado')).catch(()=>alert('No se pudo copiar. Mantén presionado el texto para copiarlo.')); break;
    case 'cerrar': $('#modal').classList.add('hidden'); break;
    case 'vaciar': carrito=[]; guardarCarrito(); $('#modal').classList.add('hidden'); render(); break;
  }
});

document.addEventListener('change',e=>{
  const n=e.target.name;
  if(n==='entrega'||n==='pago'){opc[n]=e.target.value;pintarResumen();}
});

window.addEventListener('hashchange',()=>render());

// ---------- Arranque ----------
async function cargar(){
  const r=await fetch('data/tienda.json',{cache:'no-cache'});
  if(!r.ok) throw new Error('sin datos');
  T=await r.json();
  document.title=T.tienda.nombre;
  $('#marca').textContent=T.tienda.nombre;
  carrito=JSON.parse(localStorage.getItem(LS_CART)||'[]');
  render();
}
cargar().catch(()=>{app().innerHTML='<div class="aviso">No pudimos cargar la tienda. Revisa tu conexión e inténtalo de nuevo.</div>';});

if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
