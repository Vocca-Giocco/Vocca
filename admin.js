// ===== Panel · admin.js =====
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getP = (o, p) => p.split('.').reduce((a, k) => a ? a[k] : undefined, o);
const setP = (o, p, v) => { const ks = p.split('.'), l = ks.pop(); ks.reduce((a, k) => a[k], o)[l] = v; };
const lista = s => String(s || '').split(/[,\n]/).map(x => x.trim()).filter(Boolean);
const lineas = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const fmt = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const hoyLocal = () => { const h = new Date(); return new Date(h.getTime() - h.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const publico = n => { const p = n.trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : p[0]; };

let T = null;
let ventas = JSON.parse(localStorage.getItem('vocca_ventas') || '[]');

const CAMPOS_TIENDA = [
  ['tienda.nombre', 'Nombre de la tienda'],
  ['tienda.eslogan', 'Eslogan'],
  ['tienda.bannerAviso', 'Aviso destacado en la portada'],
  ['tienda.tasaCUP', 'Tasa de elToque: cuántos CUP vale 1 USD (actualízala)', 'number'],
  ['tienda.porcentajeTransferencia', '% de valor agregado por transferencia', 'number'],
  ['tienda.direccion', 'Dirección de la tienda (para recoger)'],
  ['tienda.horario', 'Horario'],
  ['tienda.telefono', 'Teléfono de contacto'],
  ['tienda.whatsapp.dueno', 'WhatsApp donde llegan los pedidos (solo números, con 53)'],
  ['clave', 'Clave de este panel']
];

function guardar(msg) {
  localStorage.setItem('vocca_borrador', JSON.stringify(T));
  $('#estado').textContent = msg || 'Cambios guardados en este teléfono. Recuerda publicar para que los vean tus clientas.';
}

function mostrar(t) {
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('activo', b.dataset.tab === t));
  ['tienda', 'productos', 'envios', 'semana', 'clientes', 'ventas', 'publicar']
    .forEach(x => $('#tab-' + x).classList.toggle('hidden', x !== t));
}

// ---------- Tienda ----------
function pintarTienda() {
  $('#tab-tienda').innerHTML = `<div class="box"><h3>Datos de la tienda</h3>
    ${CAMPOS_TIENDA.map(([k, l, t]) => `<label>${l}</label><input data-path="${k}" type="${t || 'text'}" value="${esc(getP(T, k))}">`).join('')}
  </div>`;
}

// ---------- Productos ----------
function pintarProductos() {
  $('#tab-productos').innerHTML = `<button class="btn block" id="nuevo">+ Agregar producto</button>
    <div style="margin-top:12px">${T.productos.map(p => `
      <div class="box fila"><span><b>${esc(p.nombre)}</b>
        <div class="sub">USD ${fmt(p.precio)} · vendidos: ${Number(p.vendidos) || 0} · alta: ${esc(p.fechaAlta || 'sin fecha')} · ${p.visible === false ? 'oculto' : 'visible'}</div></span>
        <button class="btn sec" data-editar="${esc(p.id)}">Editar</button></div>`).join('') || '<p class="sub">Aún no hay productos.</p>'}
    </div>
    <div id="formProd"></div>`;
}

function formProd(p) {
  const nuevo = !p;
  p = p || { id: 'p' + Date.now(), nombre: '', categoria: '', precio: 0, vendidos: 0, fechaAlta: hoyLocal(), descripcion: '', caracteristicas: [], tallas: [], colores: [], fotos: [], visible: true };
  $('#formProd').innerHTML = `<div class="box">
    <h3>${nuevo ? 'Nuevo producto' : 'Editar producto'}</h3>
    <label>Nombre</label><input id="pNombre" value="${esc(p.nombre)}">
    <label>Categoría (ej: Conjuntos, Leggings, Blusas)</label><input id="pCat" value="${esc(p.categoria)}">
    <label>Precio en USD</label><input id="pPrecio" type="number" value="${p.precio}">
    <label>Cuántas unidades se han vendido (para "Lo más vendido")</label><input id="pVend" type="number" value="${Number(p.vendidos) || 0}">
    <label>Fecha en que llegó a la tienda (para "Lo último en llegar")</label>
    <input id="pFecha" type="date" value="${esc(p.fechaAlta)}">
    <button class="btn sec block" id="hoyFecha" style="margin-bottom:12px">Poner fecha de hoy</button>
    <label>Descripción</label><textarea id="pDesc" rows="3">${esc(p.descripcion)}</textarea>
    <label>Características (una por línea)</label><textarea id="pCarac" rows="4">${esc((p.caracteristicas || []).join('\n'))}</textarea>
    <label>Tallas (separadas por coma)</label><input id="pTallas" value="${esc((p.tallas || []).join(', '))}" placeholder="S, M, L, XL">
    <label>Colores (separados por coma)</label><input id="pColores" value="${esc((p.colores || []).join(', '))}" placeholder="Negro, Blanco">
    <label>Fotos (nombres de archivo, separados por coma, la primera es la portada)</label>
    <input id="pFotos" value="${esc((p.fotos || []).join(', '))}" placeholder="img/conjunto1.png, img/conjunto2.png">
    <label><input type="checkbox" id="pVis" ${p.visible !== false ? 'checked' : ''}> Visible en la tienda</label>
    <div id="errProd" class="error"></div>
    <button class="btn block" id="gProd">Guardar producto</button>
    ${nuevo ? '' : '<button class="btn sec block" id="dProd" style="margin-top:10px">Eliminar producto</button>'}
  </div>`;
  $('#gProd').dataset.id = p.id;
  if (!nuevo) $('#dProd').dataset.id = p.id;
  $('#formProd').scrollIntoView({ behavior: 'smooth' });
}

function guardarProd(id) {
  const v = s => $(s).value.trim();
  const nombre = v('#pNombre'), precio = Number(v('#pPrecio'));
  if (!nombre || !(precio > 0)) { $('#errProd').textContent = 'Escribe el nombre y un precio en USD mayor que cero.'; return; }
  const datos = {
    id, nombre, categoria: v('#pCat'), precio,
    vendidos: Number(v('#pVend')) || 0,
    fechaAlta: v('#pFecha'),
    descripcion: v('#pDesc'),
    caracteristicas: lineas($('#pCarac').value),
    tallas: lista(v('#pTallas')), colores: lista(v('#pColores')), fotos: lista(v('#pFotos')),
    visible: $('#pVis').checked
  };
  const i = T.productos.findIndex(x => x.id === id);
  if (i >= 0) T.productos[i] = datos; else T.productos.push(datos);
  guardar('Producto guardado en este teléfono. Recuerda publicar.');
  pintarProductos();
}

// ---------- Envíos y normas ----------
function pintarEnvios() {
  $('#tab-envios').innerHTML = `
    <div class="box"><h3>Zonas y precios (en CUP)</h3>
      <p class="sub">Cambia el nombre, el grupo o el precio. Para quitar una zona, toca la X.</p>
      ${T.zonas.map((z, i) => `
        <div class="zona-edit">
          <input data-arr="zonas" data-i="${i}" data-campo="grupo" value="${esc(z.grupo)}" placeholder="Grupo (ej: Playa)">
          <input data-arr="zonas" data-i="${i}" data-campo="nombre" value="${esc(z.nombre)}" placeholder="Zona">
          <div class="fila-z"><input data-arr="zonas" data-i="${i}" data-campo="precio" type="number" value="${z.precio}" placeholder="CUP">
          <button class="btn sec" data-borrar-zona="${i}">✕</button></div>
        </div>`).join('')}
      <button class="btn block" id="nuevaZona" style="margin-top:10px">+ Agregar zona</button>
    </div>
    <div class="box"><h3>Normas de mensajería</h3>
      <p class="sub">Escribe una norma por línea.</p>
      <textarea data-norm rows="6">${esc(T.normas.join('\n'))}</textarea>
    </div>`;
}

// ---------- Semana ----------
function pintarSemana() {
  const s = T.semana;
  $('#tab-semana').innerHTML = `<div class="box"><h3>Escándalo de la semana</h3>
      <label>Título</label><input data-path="semana.escandalo.titulo" value="${esc(s.escandalo.titulo)}">
      <label>Texto</label><textarea data-path="semana.escandalo.texto" rows="3">${esc(s.escandalo.texto)}</textarea>
    </div>
    <div class="box"><h3>Receta de la semana</h3>
      <label>Título</label><input data-path="semana.receta.titulo" value="${esc(s.receta.titulo)}">
      <label>Ingredientes (uno por línea)</label><textarea data-lista="semana.receta.ingredientes" rows="4">${esc((s.receta.ingredientes || []).join('\n'))}</textarea>
      <label>Preparación (un paso por línea)</label><textarea data-lista="semana.receta.pasos" rows="4">${esc((s.receta.pasos || []).join('\n'))}</textarea>
    </div>
    <div class="box"><h3>Consejo de salud</h3>
      <label>Título</label><input data-path="semana.salud.titulo" value="${esc(s.salud.titulo)}">
      <label>Texto</label><textarea data-path="semana.salud.texto" rows="3">${esc(s.salud.texto)}</textarea>
    </div>
    <div class="box"><h3>Tip de belleza</h3>
      <label>Título</label><input data-path="semana.belleza.titulo" value="${esc(s.belleza.titulo)}">
      <label>Texto</label><textarea data-path="semana.belleza.texto" rows="3">${esc(s.belleza.texto)}</textarea>
    </div>`;
}

// ---------- Clientes del mes ----------
function pintarClientes() {
  const c = T.clientesDelMes;
  $('#tab-clientes').innerHTML = `
    <div class="box">
      <label>Mes</label><input data-path="clientesDelMes.mes" value="${esc(c.mes)}">
      <label>Reglas (lo que leen tus clientas)</label>
      <textarea data-path="clientesDelMes.reglas" rows="3">${esc(c.reglas)}</textarea>
    </div>
    <div class="box"><h3>Ganadoras (puestos 1 al 5)</h3>
      ${c.ganadores.map((g, i) => `
        <div style="border-bottom:1px dashed #eee;padding:8px 0"><b>${i + 1}.</b>
          <input data-gan="${i}" data-campo="nombre" value="${esc(g.nombre)}" placeholder="Nombre (ej: Ana M.)">
          <input data-gan="${i}" data-campo="regalo" value="${esc(g.regalo)}" placeholder="Regalo">
          <input data-gan="${i}" data-campo="valorUSD" type="number" value="${esc(g.valorUSD)}" placeholder="Valor en US$">
        </div>`).join('')}
      <button class="btn sec block" id="top5" style="margin-top:12px">Calcular top 5 de este mes desde Ventas</button>
      <p class="sub">Suma lo cobrado a cada clienta este mes, según el registro de Ventas. Revisa los nombres antes de publicar.</p>
    </div>`;
}

function calcularTop5() {
  const h = new Date(), mes = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0');
  const tot = {};
  ventas.filter(v => v.fecha.startsWith(mes)).forEach(v => {
    const k = v.telefono;
    tot[k] = tot[k] || { nombre: v.cliente, total: 0 };
    tot[k].total += Number(v.monto);
    tot[k].nombre = v.cliente;
  });
  const top = Object.values(tot).sort((a, b) => b.total - a.total).slice(0, 5);
  T.clientesDelMes.ganadores = T.clientesDelMes.ganadores.map((g, i) => ({ ...g, nombre: top[i] ? publico(top[i].nombre) : '' }));
  guardar('Top 5 calculado. Revisa los nombres y publica.');
  pintarClientes();
}

// ---------- Ventas (solo en este teléfono) ----------
function pintarVentas() {
  $('#tab-ventas').innerHTML = `
    <div class="box"><h3>Registrar venta entregada</h3>
      <p class="sub">Solo se guarda en este teléfono. No se publica. Sirve para calcular el top 5 de clientes del mes.</p>
      <label>Fecha</label><input id="vFecha" type="date" value="${hoyLocal()}">
      <label>Nombre de la clienta</label><input id="vCli">
      <label>Teléfono</label><input id="vTel" inputmode="tel">
      <label>Monto cobrado (USD)</label><input id="vMonto" type="number">
      <div id="errVenta" class="error"></div>
      <button class="btn block" id="regVenta">Registrar venta</button>
    </div>
    <div class="box"><h3>Últimas ventas</h3>
      ${ventas.slice(-30).reverse().map((v, i) => `
        <div class="fila"><span>${esc(v.fecha)} · <b>${esc(v.cliente)}</b>
          <div class="sub">${esc(v.telefono)} · USD ${esc(v.monto)}</div></span>
          <button class="btn sec" data-borrar-venta="${ventas.length - 1 - i}">✕</button></div>`).join('')
        || '<p class="sub">Sin ventas registradas.</p>'}
    </div>`;
}

function registrarVenta() {
  const f = $('#vFecha').value, c = $('#vCli').value.trim(), t = $('#vTel').value.replace(/\D/g, ''), m = Number($('#vMonto').value);
  if (!f || c.length < 2 || t.length < 8 || !(m > 0)) { $('#errVenta').textContent = 'Revisa fecha, nombre, teléfono y monto.'; return; }
  ventas.push({ fecha: f, cliente: c, telefono: t, monto: m });
  localStorage.setItem('vocca_ventas', JSON.stringify(ventas));
  pintarVentas();
}

// ---------- Cambios en campos ----------
document.addEventListener('input', e => {
  const el = e.target;
  if (!T) return;
  if (el.dataset.path) {
    setP(T, el.dataset.path, el.type === 'number' ? Number(el.value) : el.value);
    guardar();
  } else if (el.dataset.lista) {
    setP(T, el.dataset.lista, lineas(el.value));
    guardar();
  } else if (el.dataset.arr) {
    const item = T[el.dataset.arr][Number(el.dataset.i)];
    item[el.dataset.campo] = el.type === 'number' ? Number(el.value) : el.value;
    guardar();
  } else if (el.dataset.norm !== undefined) {
    T.normas = lineas(el.value);
    guardar();
  } else if (el.dataset.gan !== undefined) {
    const g = T.clientesDelMes.ganadores[Number(el.dataset.gan)];
    g[el.dataset.campo] = el.dataset.campo === 'valorUSD' ? Number(el.value) : el.value;
    guardar();
  }
});

// ---------- Clics ----------
document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  const d = t.dataset;
  if (d.tab) return mostrar(d.tab);
  if (d.editar) return formProd(T.productos.find(p => p.id === d.editar));
  if (d.borrarZona !== undefined) {
    T.zonas.splice(Number(d.borrarZona), 1); guardar('Zona eliminada. Recuerda publicar.'); return pintarEnvios();
  }
  if (d.borrarVenta !== undefined) {
    if (confirm('¿Borrar esta venta?')) {
      ventas.splice(Number(d.borrarVenta), 1);
      localStorage.setItem('vocca_ventas', JSON.stringify(ventas));
      pintarVentas();
    }
    return;
  }
  switch (t.id) {
    case 'nuevo': return formProd(null);
    case 'hoyFecha': $('#pFecha').value = hoyLocal(); return;
    case 'gProd': return guardarProd(t.dataset.id || ('p' + Date.now()));
    case 'dProd':
      if (confirm('¿Eliminar este producto?')) {
        T.productos = T.productos.filter(p => p.id !== t.dataset.id);
        guardar('Producto eliminado. Recuerda publicar.');
        pintarProductos();
      }
      return;
    case 'nuevaZona':
      T.zonas.push({ grupo: 'Nueva zona', nombre: '', precio: 0 });
      guardar('Zona agregada. Completa sus datos y recuerda publicar.');
      return pintarEnvios();
    case 'top5': return calcularTop5();
    case 'regVenta': return registrarVenta();
    case 'descargar': {
      const url = URL.createObjectURL(new Blob([JSON.stringify(T, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'tienda.json';
      document.body.appendChild(a); a.click(); a.remove();
      return;
    }
    case 'restablecer':
      if (confirm('Se perderán los cambios no publicados. ¿Continuar?')) {
        localStorage.removeItem('vocca_borrador');
        location.reload();
      }
      return;
  }
});

// ---------- Entrar ----------
$('#entrar').onclick = async () => {
  let base = null;
  try { base = JSON.parse(localStorage.getItem('vocca_borrador') || 'null'); } catch { base = null; }
  if (!base) {
    try { const r = await fetch('data/tienda.json', { cache: 'no-cache' }); base = await r.json(); } catch { base = null; }
  }
  if (!base) { $('#errLogin').textContent = 'No se pudo cargar la tienda. Revisa tu conexión.'; return; }
  T = completar(base);
  if ($('#clave').value !== T.clave) { $('#errLogin').textContent = 'Clave incorrecta.'; return; }
  $('#login').classList.add('hidden');
  $('#panel').classList.remove('hidden');
  pintarTienda(); pintarProductos(); pintarEnvios(); pintarSemana(); pintarClientes(); pintarVentas();
  mostrar('tienda');
  $('#estado').textContent = 'Sesión iniciada. Los cambios se guardan en este teléfono hasta que los publiques.';
};

// Botón de guardar producto: el id se pasa en data-id al crearlo o editarlo
document.addEventListener('click', e => {
  const b = e.target.closest('#gProd');
  if (b && !b.dataset.id) b.dataset.id = 'p' + Date.now();
}, true);
