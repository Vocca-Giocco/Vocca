// ===== Vocca · panel de administración =====
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getP=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o);
const setP=(o,p,v)=>{const ks=p.split('.'),l=ks.pop();ks.reduce((a,k)=>a[k],o)[l]=v;};
const lista=s=>s.split(',').map(x=>x.trim()).filter(Boolean);
const hoyLocal=()=>{const h=new Date();return new Date(h.getTime()-h.getTimezoneOffset()*60000).toISOString().slice(0,10);};
const publico=n=>{const p=n.trim().split(/\s+/);return p.length>1?p[0]+' '+p[p.length-1][0]+'.':p[0];};

let T=null;
let ventas=JSON.parse(localStorage.getItem('vocca_ventas')||'[]');

const CAMPOS=[
  ['tienda.nombre','Nombre de la tienda'],
  ['tienda.eslogan','Eslogan'],
  ['tienda.bannerAviso','Aviso destacado en la portada'],
  ['tienda.moneda','Moneda (ej: CUP, USD)'],
  ['tienda.porcentajeTransferencia','% de valor agregado por transferencia','number'],
  ['tienda.envioEfectivo','Costo de mensajería en efectivo','number'],
  ['tienda.direccion','Dirección de la tienda (para recoger)'],
  ['tienda.horario','Horario'],
  ['tienda.telefono','Teléfono de contacto'],
  ['tienda.whatsapp.dueno','WhatsApp del dueño (solo números, con 53)'],
  ['tienda.whatsapp.gestor','WhatsApp del gestor de ventas (solo números, con 53)'],
  ['tienda.whatsapp.mensajero','WhatsApp del mensajero (solo números, con 53)'],
  ['clave','Clave de este panel']
];

function guardar(msg){
  localStorage.setItem('vocca_borrador',JSON.stringify(T));
  $('#estado').textContent=msg||'Cambios guardados en este teléfono. Recuerda publicar para que los vean tus clientas.';
}

function mostrar(t){
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('activo',b.dataset.tab===t));
  ['tienda','productos','clientes','ventas','publicar'].forEach(x=>$('#tab-'+x).classList.toggle('hidden',x!==t));
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>mostrar(b.dataset.tab));

// ---------- Tienda ----------
function pintarTienda(){
  $('#tab-tienda').innerHTML=`<div class="box"><h3>Datos de la tienda</h3>
    ${CAMPOS.map(([k,l,t])=>`<label>${l}</label><input data-path="${k}" type="${t||'text'}" value="${esc(getP(T,k))}">`).join('')}
  </div>`;
}

// ---------- Productos ----------
function pintarProductos(){
  $('#tab-productos').innerHTML=`<button class="btn block" id="nuevo">+ Agregar producto</button>
    <div style="margin-top:12px">${T.productos.map(p=>`
      <div class="box fila"><span><b>${esc(p.nombre)}</b>
        <div class="sub">${Number(p.precio).toLocaleString('es-ES')} ${esc(T.tienda.moneda)} · ${p.visible===false?'oculto':'visible'}</div></span>
        <button class="btn sec" data-editar="${esc(p.id)}">Editar</button></div>`).join('')}
    </div>
    <div id="formProd"></div>`;
  $('#nuevo').onclick=()=>formProd(null);
}

function formProd(p){
  const nuevo=!p;
  p=p||{id:'p'+Date.now(),nombre:'',categoria:'',precio:0,descripcion:'',caracteristicas:[],tallas:[],colores:[],fotos:[],nuevo:true,visible:true};
  $('#formProd').innerHTML=`<div class="box">
    <h3>${nuevo?'Nuevo producto':'Editar producto'}</h3>
    <label>Nombre</label><input id="pNombre" value="${esc(p.nombre)}">
    <label>Categoría (ej: Blusas, Pantalones, Vestidos)</label><input id="pCat" value="${esc(p.categoria)}">
    <label>Precio en efectivo</label><input id="pPrecio" type="number" value="${p.precio}">
    <label>Descripción</label><textarea id="pDesc" rows="3">${esc(p.descripcion)}</textarea>
    <label>Características (una por línea)</label><textarea id="pCarac" rows="4">${esc((p.caracteristicas||[]).join('\n'))}</textarea>
    <label>Tallas (separadas por coma)</label><input id="pTallas" value="${esc((p.tallas||[]).join(', '))}" placeholder="S, M, L, XL">
    <label>Colores (separados por coma)</label><input id="pColores" value="${esc((p.colores||[]).join(', '))}" placeholder="Negro, Blanco">
    <label>Fotos (nombre de archivo, separados por coma)</label><input id="pFotos" value="${esc((p.fotos||[]).join(', '))}" placeholder="img/blusa1.jpg">
    <label><input type="checkbox" id="pNuevo" ${p.nuevo?'checked':''}> Marcar como novedad</label>
    <label><input type="checkbox" id="pVis" ${p.visible!==false?'checked':''}> Visible en la tienda</label>
    <div id="errProd" class="error"></div>
    <button class="btn block" id="gProd">Guardar producto</button>
    ${nuevo?'':'<button class="btn sec block" id="dProd" style="margin-top:10px">Eliminar producto</button>'}
  </div>`;
  $('#gProd').onclick=()=>guardarProd(p.id);
  if(!nuevo) $('#dProd').onclick=()=>eliminarProd(p.id);
  $('#formProd').scrollIntoView({behavior:'smooth'});
}

function guardarProd(id){
  const v=s=>$(s).value.trim();
  const nombre=v('#pNombre'), precio=Number(v('#pPrecio'));
  if(!nombre||!(precio>0)){$('#errProd').textContent='Escribe el nombre y un precio mayor que cero.';return;}
  const datos={
    id, nombre, categoria:v('#pCat'), precio,
    descripcion:v('#pDesc'),
    caracteristicas:v('#pCarac').split('\n').map(x=>x.trim()).filter(Boolean),
    tallas:lista(v('#pTallas')), colores:lista(v('#pColores')), fotos:lista(v('#pFotos')),
    nuevo:$('#pNuevo').checked, visible:$('#pVis').checked
  };
  const i=T.productos.findIndex(x=>x.id===id);
  if(i>=0) T.productos[i]=datos; else T.productos.push(datos);
  guardar('Producto guardado en este teléfono. Recuerda publicar.');
  pintarProductos();
}

function eliminarProd(id){
  if(!confirm('¿Eliminar este producto?')) return;
  T.productos=T.productos.filter(p=>p.id!==id);
  guardar('Producto eliminado. Recuerda publicar.');
  pintarProductos();
}

$('#tab-productos').addEventListener('click',e=>{
  const b=e.target.closest('[data-editar]');
  if(b) formProd(T.productos.find(p=>p.id===b.dataset.editar));
});

// ---------- Clientes del mes ----------
function pintarClientes(){
  const c=T.clientesDelMes;
  $('#tab-clientes').innerHTML=`
    <div class="box">
      <label>Mes</label><input data-path="clientesDelMes.mes" value="${esc(c.mes)}">
      <label>Reglas (lo que leen tus clientas)</label>
      <textarea data-path="clientesDelMes.reglas" rows="3">${esc(c.reglas)}</textarea>
    </div>
    <div class="box"><h3>Ganadoras (puestos 1 al 5)</h3>
      ${c.ganadores.map((g,i)=>`
        <div style="border-bottom:1px dashed #eee;padding:8px 0"><b>${i+1}.</b>
          <input data-gan="${i}" data-campo="nombre" value="${esc(g.nombre)}" placeholder="Nombre (ej: Ana M.)">
          <input data-gan="${i}" data-campo="regalo" value="${esc(g.regalo)}" placeholder="Regalo">
          <input data-gan="${i}" data-campo="valorUSD" type="number" value="${esc(g.valorUSD)}" placeholder="Valor en US$">
        </div>`).join('')}
      <button class="btn sec block" id="top5" style="margin-top:12px">Calcular top 5 de este mes desde Ventas</button>
      <p class="sub">El top 5 suma lo cobrado a cada clienta este mes (según el registro de Ventas). Revisa los nombres antes de publicar.</p>
    </div>`;
  $('#top5').onclick=calcularTop5;
}

function calcularTop5(){
  const h=new Date(), mes=h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0');
  const tot={};
  ventas.filter(v=>v.fecha.startsWith(mes)).forEach(v=>{
    const k=v.telefono;
    tot[k]=tot[k]||{nombre:v.cliente,total:0};
    tot[k].total+=Number(v.monto);
    tot[k].nombre=v.cliente;
  });
  const top=Object.values(tot).sort((a,b)=>b.total-a.total).slice(0,5);
  T.clientesDelMes.ganadores=T.clientesDelMes.ganadores.map((g,i)=>({...g,nombre:top[i]?publico(top[i].nombre):''}));
  guardar('Top 5 calculado. Revisa los nombres y publica.');
  pintarClientes();
}

// ---------- Ventas (solo en este teléfono) ----------
function pintarVentas(){
  $('#tab-ventas').innerHTML=`
    <div class="box"><h3>Registrar venta entregada</h3>
      <p class="sub">Solo se guarda en este teléfono. No se publica. Sirve para calcular el top 5 de clientes del mes.</p>
      <label>Fecha</label><input id="vFecha" type="date" value="${hoyLocal()}">
      <label>Nombre de la clienta</label><input id="vCli">
      <label>Teléfono</label><input id="vTel" inputmode="tel">
      <label>Monto cobrado (${esc(T.tienda.moneda)})</label><input id="vMonto" type="number">
      <div id="errVenta" class="error"></div>
      <button class="btn block" id="regVenta">Registrar venta</button>
    </div>
    <div class="box"><h3>Últimas ventas</h3>
      ${ventas.slice(-30).reverse().map((v,i)=>`
        <div class="fila"><span>${esc(v.fecha)} · <b>${esc(v.cliente)}</b>
          <div class="sub">${esc(v.telefono)} · ${esc(v.monto)} ${esc(T.tienda.moneda)}</div></span>
          <button class="btn sec" data-borrar="${ventas.length-1-i}">✕</button></div>`).join('')
        ||'<p class="sub">Sin ventas registradas.</p>'}
    </div>`;
  $('#regVenta').onclick=registrarVenta;
}

function registrarVenta(){
  const f=$('#vFecha').value, c=$('#vCli').value.trim(), t=$('#vTel').value.replace(/\D/g,''), m=Number($('#vMonto').value);
  if(!f||c.length<2||t.length<8||!(m>0)){$('#errVenta').textContent='Revisa fecha, nombre, teléfono y monto.';return;}
  ventas.push({fecha:f,cliente:c,telefono:t,monto:m});
  localStorage.setItem('vocca_ventas',JSON.stringify(ventas));
  pintarVentas();
}

$('#tab-ventas').addEventListener('click',e=>{
  const b=e.target.closest('[data-borrar]');
  if(b&&confirm('¿Borrar esta venta?')){
    ventas.splice(Number(b.dataset.borrar),1);
    localStorage.setItem('vocca_ventas',JSON.stringify(ventas));
    pintarVentas();
  }
});

// ---------- Cambios en campos de texto ----------
document.addEventListener('input',e=>{
  const el=e.target;
  if(!T) return;
  if(el.dataset.path){
    setP(T,el.dataset.path,el.type==='number'?Number(el.value):el.value);
    guardar();
  }
  if(el.dataset.gan!==undefined){
    const g=T.clientesDelMes.ganadores[Number(el.dataset.gan)];
    g[el.dataset.campo]=el.dataset.campo==='valorUSD'?Number(el.value):el.value;
    guardar();
  }
});

// ---------- Publicar ----------
$('#descargar').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(T,null,2)],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url; a.download='tienda.json';
  document.body.appendChild(a); a.click(); a.remove();
};
$('#restablecer').onclick=()=>{
  if(confirm('Se perderán los cambios no publicados. ¿Continuar?')){
    localStorage.removeItem('vocca_borrador');
    location.reload();
  }
};

// ---------- Entrar ----------
$('#entrar').onclick=async()=>{
  let base=JSON.parse(localStorage.getItem('vocca_borrador')||'null');
  if(!base){
    try{const r=await fetch('data/tienda.json',{cache:'no-cache'});base=await r.json();}catch{}
  }
  if(!base){$('#errLogin').textContent='No se pudo cargar la tienda. Revisa tu conexión.';return;}
  if($('#clave').value!==base.clave){$('#errLogin').textContent='Clave incorrecta.';return;}
  T=base;
  $('#login').classList.add('hidden');
  $('#panel').classList.remove('hidden');
  pintarTienda(); pintarProductos(); pintarClientes(); pintarVentas();
  mostrar('tienda');
  $('#estado').textContent='Sesión iniciada. Los cambios se guardan en este teléfono hasta que los publiques.';
};
