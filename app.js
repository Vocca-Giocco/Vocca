// ===== Tienda · app.js =====
const PH = "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='400'%20height='500'%3E%3Crect%20width='100%25'%20height='100%25'%20fill='%23f7e9ee'/%3E%3C/svg%3E";

const ICONS = {
  fuego: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z" fill="#e0452b"/></svg>',
  brillo: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#d4af37"/></svg>',
  estrella: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.4 9.3l6-.7z" fill="#a3154b"/></svg>',
  hoja: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#3f8f5b"/><path d="M4 20l9-9" stroke="#fff" stroke-width="1.5"/></svg>',
  corazon: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill="#a3154b"/></svg>',
  pago: '<svg viewBox="0 0 24 24" width="30" height="30"><rect x="2" y="6" width="20" height="13" rx="2" fill="#141414"/><circle cx="12" cy="12.5" r="3" fill="#d4af37"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" fill="#141414"/><circle cx="12" cy="10" r="2.5" fill="#d4af37"/></svg>'
};

const LS_CART = 'vocca_carrito', LS_DATOS = 'vocca_datos';
let T = null, carrito = [], filtroCat = 'Todas', busq = '', selId = null;
let sel = { talla: null, color: null, cant: 1 };
let opc = { entrega: 'domicilio', pago: 'efectivo', zona: null, zonaOK: false };
let pedidoActual = null;
let FUEGO = [], ORO = [];

const $ = s => document.querySelector(s);
const app = () => $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const usd = n => 'USD ' + fmt(n);
const cup = n => fmt(n) + ' CUP';
const tasa = () => Number(T.tienda.tasaCUP) || 0;
const pct = () => Number(T.tienda.porcentajeTransferencia) || 0;
const enCUP = usdVal => tasa() * usdVal;
const prod = id => T.productos.find(p => p.id === id);
const visibles = () => T.productos.filter(p => p.visible !== false);
const imgs = p => (p.fotos && p.fotos.length) ? p.fotos : [PH];
const soloDigitos = s => String(s || '').replace(/\D/g, '');
const datosGuardados = () => { try { return JSON.parse(localStorage.getItem(LS_DATOS)) || {}; } catch { return {}; } };

function masVendidos() {
  return visibles().filter(p => Number(p.vendidos) > 0)
    .sort((a, b) => b.vendidos - a.vendidos).slice(0, 4);
}
function ultimosNuevos() {
  return visibles().filter(p => p.fechaAlta)
    .sort((a, b) => b.fechaAlta.localeCompare(a.fechaAlta)).slice(0, 4);
}

function guardarCarrito() { localStorage.setItem(LS_CART, JSON.stringify(carrito)); contador(); }
function contador() { const n = $('#carritoNum'); if (n) n.textContent = carrito.reduce((a, i) => a + i.cantidad, 0); }

// ---------- Piezas ----------
function tarjeta(p) {
  const f = FUEGO.includes(p.id), o = ORO.includes(p.id);
  return `<a class="card ${o ? 'dorado' : ''}" href="#/producto/${esc(p.id)}">
    <div class="foto">
      <img src="${esc(imgs(p)[0])}" alt="${esc(p.nombre)}" loading="lazy" onerror="this.onerror=null;this.src=PH">
      ${f ? `<span class="etiqueta fuego">${ICONS.fuego} Más vendido</span>` : ''}
      ${o ? `<span class="etiqueta oro">${ICONS.brillo} Recién llegado</span>` : ''}
    </div>
    <div class="info">
      <h3>${esc(p.nombre)}</h3>
      <div class="precio">${usd(p.precio)}</div>
      ${tasa() ? `<div class="sub">≈ ${cup(enCUP(p.precio))}</div>` : ''}
    </div></a>`;
}

function seccion(icon, titulo, cuerpo) {
  return `<section class="seccion"><h2 class="sec-titulo"><span class="ico">${icon}</span>${esc(titulo)}</h2>${cuerpo}</section>`;
}

function tarjetaTexto(icon, titulo, texto) {
  return `<div class="box tarjeta-texto"><div class="ico">${icon}</div>
    <div><h3>${esc(titulo)}</h3><p>${esc(texto)}</p></div></div>`;
}

function semanaHTML() {
  const s = T.semana;
  return `
    ${tarjetaTexto(ICONS.estrella, s.escandalo.titulo, s.escandalo.texto)}
    <div class="box">
      <h3>${ICONS.hoja} ${esc(s.receta.titulo)}</h3>
      <b>Ingredientes</b>
      <ul>${(s.receta.ingredientes || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <b>Preparación</b>
      <ol>${(s.receta.pasos || []).map(i => `<li>${esc(i)}</li>`).join('')}</ol>
    </div>
    ${tarjetaTexto(ICONS.corazon, s.salud.titulo, s.salud.texto)}
    ${tarjetaTexto(ICONS.brillo, s.belleza.titulo, s.belleza.texto)}`;
}

function pagosBox() {
  return `<div class="box pagos">${ICONS.pago}
    <div><b>Pagos en CUP o en efectivo</b>
      <p class="sub">Aceptamos pagos en CUP al cambio actual de elToque. Los precios de la tienda se muestran en USD.</p>
      <a href="#/envios">Ver zonas y precios de mensajería →</a></div></div>`;
}

// ---------- Vistas ----------
function vInicio() {
  const t = T.tienda, mv = masVendidos(), nv = ultimosNuevos();
  const novedades = nv.length ? nv : visibles().slice(0, 4);
  return `
    <section class="hero">
      <p class="kicker">Nueva colección</p>
      <h1>${esc(t.nombre)}</h1>
      <p>${esc(t.eslogan)}</p>
      <a class="btn blanco" href="#/catalogo">Descubrir</a>
    </section>
    ${t.bannerAviso ? `<div class="aviso">${esc(t.bannerAviso)}</div>` : ''}
    ${pagosBox()}
    ${mv.length ? seccion(ICONS.fuego, 'Lo más vendido', `<div class="grid">${mv.map(tarjeta).join('')}</div>`) : ''}
    ${novedades.length ? seccion(ICONS.brillo, 'Lo último en llegar', `<div class="grid">${novedades.map(tarjeta).join('')}</div>`) : ''}
    ${seccion(ICONS.estrella, 'Lo de la semana', semanaHTML())}
    <div class="box" style="margin-top:16px"><h3>✨ Clientes del mes</h3>
      <p class="sub">Cada mes regalamos detalles a nuestras 5 clientas más fieles.</p>
      <a class="btn sec" href="#/clientes">Ver ganadoras</a></div>
    ${infoTienda()}`;
}

function infoTienda() {
  const t = T.tienda;
  return `<div class="box"><h3>Cómo comprar</h3>
    <ol><li>Elige tu prenda, talla y color.</li>
    <li>Escribe tus datos y tu zona de entrega.</li>
    <li>Elige mensajería o recogida, y efectivo o transferencia.</li>
    <li>Envía tu pedido por WhatsApp. Te llamaremos para coordinar.</li></ol>
    <p class="sub">${ICONS.pin} ${esc(t.direccion)}<br>🕘 ${esc(t.horario)}<br>📞 ${esc(t.telefono)}</p></div>`;
}

function vCatalogo() {
  const cats = ['Todas', ...new Set(visibles().map(p => p.categoria).filter(Boolean))];
  return `<h2 class="sec-titulo"><span class="ico">${ICONS.brillo}</span>Catálogo</h2>
    <input id="buscar" placeholder="Buscar prenda…" value="${esc(busq)}" oninput="busq=this.value;pintarLista()">
    <div class="chips">${cats.map(c => `<button class="chip ${c === filtroCat ? 'activo' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div id="lista" class="grid"></div>`;
}

function pintarLista() {
  const el = $('#lista'); if (!el) return;
  const q = busq.trim().toLowerCase();
  const l = visibles().filter(p => (filtroCat === 'Todas' || p.categoria === filtroCat) &&
    (!q || (p.nombre + ' ' + (p.categoria || '') + ' ' + (p.descripcion || '')).toLowerCase().includes(q)));
  el.innerHTML = l.map(tarjeta).join('') || '<p class="sub">No encontramos prendas con esa búsqueda.</p>';
}

function opciones(titulo, lista, clave) {
  if (!lista || !lista.length) return '';
  return `<div class="box"><label>${titulo}</label><div class="opciones">${lista.map(v =>
    `<button class="${sel[clave] === v ? 'sel' : ''}" data-clave="${clave}" data-val="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`;
}

function vProducto(id) {
  const p = prod(id);
  if (!p) return `<div class="box"><p>Esta prenda ya no está disponible.</p><a class="btn block" href="#/catalogo">Volver al catálogo</a></div>`;
  if (selId !== id) { sel = { talla: null, color: null, cant: 1 }; selId = id; }
  const fotos = imgs(p);
  return `
    <div class="galeria-wrap">
      <div class="galeria" id="galeria">${fotos.map(f => `<img src="${esc(f)}" alt="${esc(p.nombre)}" onerror="this.onerror=null;this.src=PH">`).join('')}</div>
      ${fotos.length > 1 ? `<div class="contador"><span id="cont">1</span> / ${fotos.length}</div>` : ''}
    </div>
    <h2 class="titulo-prod">${esc(p.nombre)}</h2>
    <p class="sub">${esc(p.categoria || '')}</p>
    <div class="box">
      <div class="precio grande">${usd(p.precio)}</div>
      ${tasa() ? `<div class="sub">≈ ${cup(enCUP(p.precio))} al cambio de elToque</div>` : ''}
      <div class="sub">Por transferencia: <b>${usd(p.precio * (1 + pct() / 100))}</b> (valor agregado ${pct()}%)</div>
    </div>
    <p>${esc(p.descripcion || '')}</p>
    ${p.caracteristicas && p.caracteristicas.length ? `<div class="box"><h3>Características</h3><ul>${p.caracteristicas.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
    ${opciones('Talla', p.tallas, 'talla')}
    ${opciones('Color', p.colores, 'color')}
    <div class="box"><label>Cantidad</label>
      <div class="qty"><button data-q="-1">−</button><b id="cant">${sel.cant}</b><button data-q="1">+</button></div></div>
    <div class="aviso">🛍 Somos una tienda virtual: <b>no tenemos probador</b>. Revisa bien las tallas y medidas antes de comprar. Si vienes a recoger, confirma que te quede.</div>
    <div id="msgErr" class="error"></div>
    <button class="btn block" data-accion="añadir">Añadir al pedido</button>`;
}

function enlazarGaleria() {
  const g = $('#galeria'); if (!g) return;
  g.addEventListener('scroll', () => {
    const item = g.firstElementChild; if (!item) return;
    const i = Math.round(g.scrollLeft / (item.offsetWidth + 8));
    const c = $('#cont'); if (c) c.textContent = i + 1;
  }, { passive: true });
}

function añadir() {
  const p = prod(selId), falta = [];
  if (p.tallas && p.tallas.length && !sel.talla) falta.push('la talla');
  if (p.colores && p.colores.length && !sel.color) falta.push('el color');
  if (falta.length) { $('#msgErr').textContent = 'Elige ' + falta.join(' y ') + '.'; return; }
  const k = carrito.find(i => i.id === p.id && i.talla === sel.talla && i.color === sel.color);
  if (k) k.cantidad += sel.cant; else carrito.push({ id: p.id, talla: sel.talla, color: sel.color, cantidad: sel.cant });
  guardarCarrito();
  location.hash = '#/pedido';
}

// ---------- Zonas de mensajería ----------
function zonasHTML() {
  const grupos = [...new Set(T.zonas.map(z => z.grupo))];
  const listaZonas = grupos.map(g => `
    <div class="grupo-z"><div class="grupo-titulo">${ICONS.pin} ${esc(g)}</div>
      <div class="zonas">${T.zonas.map((z, i) => z.grupo === g
        ? `<button class="zona ${opc.zona === i ? 'sel' : ''}" data-zona="${i}"><span>${esc(z.nombre)}</span><b>${fmt(z.precio)} CUP</b></button>`
        : '').join('')}</div>
    </div>`).join('');
  const elegida = typeof opc.zona === 'number' ? T.zonas[opc.zona] : null;
  return `<div class="box">
    <h3>¿En qué zona vives?</h3>
    <p class="sub">Toca tu zona verde y luego Aceptar. El precio de la mensajería se suma a tu total.</p>
    ${listaZonas}
    <button class="zona otra ${opc.zona === 'otra' ? 'sel' : ''}" data-zona="otra"><span>Otra zona (fuera de la lista)</span><b>Se cotiza por km</b></button>
    <button class="btn block" data-accion="aceptarZona" style="margin-top:12px">Aceptar zona</button>
    <div id="errZona" class="error"></div>
    ${opc.zonaOK && elegida ? `<p class="ok">✓ Zona aceptada: ${esc(elegida.nombre)} · ${fmt(elegida.precio)} CUP</p>` : ''}
    ${opc.zonaOK && opc.zona === 'otra' ? `<p class="ok">✓ Zona fuera de la lista: el envío se cotiza por km.</p>` : ''}
    <div class="normas"><b>Normas de mensajería</b><ul>${T.normas.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
  </div>`;
}

function vEnvios() {
  const grupos = [...new Set(T.zonas.map(z => z.grupo))];
  return `<h2 class="sec-titulo"><span class="ico">${ICONS.pin}</span>Zonas y precios de mensajería</h2>
    <p class="sub">Los precios de mensajería se cobran en CUP.</p>
    ${grupos.map(g => `<div class="box"><h3>${esc(g)}</h3>
      ${T.zonas.filter(z => z.grupo === g).map(z => `<div class="fila"><span>${esc(z.nombre)}</span><b>${fmt(z.precio)} CUP</b></div>`).join('')}
    </div>`).join('')}
    <div class="box normas"><b>Normas de mensajería</b><ul>${T.normas.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
    ${pagosBox()}`;
}

// ---------- Pedido ----------
function vPedido() {
  if (!carrito.length) return `<div class="box"><h2>Tu pedido está vacío</h2><p>Explora el catálogo y elige lo que te guste.</p><a class="btn block" href="#/catalogo">Ir al catálogo</a></div>`;
  const d = datosGuardados();
  const filas = carrito.map((i, n) => {
    const p = prod(i.id); if (!p) return '';
    return `<div class="box fila-item">
      <img src="${esc(imgs(p)[0])}" alt="" onerror="this.onerror=null;this.src=PH">
      <div style="flex:1"><b>${esc(p.nombre)}</b>
        <div class="sub">${i.talla ? 'Talla ' + esc(i.talla) : ''}${i.color ? ' · ' + esc(i.color) : ''} · ${usd(p.precio)} c/u</div>
        <div class="qty" style="margin-top:6px">
          <button data-accion="menos" data-n="${n}">−</button><b>${i.cantidad}</b><button data-accion="mas" data-n="${n}">+</button>
          <button class="quitar" data-accion="quitar" data-n="${n}">Quitar</button>
        </div></div></div>`;
  }).join('');
  return `
    <h2 class="sec-titulo"><span class="ico">${ICONS.brillo}</span>Mi pedido</h2>
    ${filas}
    <form id="form" class="box" onsubmit="return false">
      <h3>Tus datos para la entrega</h3>
      <label>Nombre y apellidos</label>
      <input name="nombre" value="${esc(d.nombre)}" autocomplete="name">
      <label>Dirección exacta (calle, número, entre calles, municipio, referencia)</label>
      <textarea name="direccion" rows="3">${esc(d.direccion)}</textarea>
      <label>Teléfono</label>
      <input name="telefono" inputmode="tel" value="${esc(d.telefono)}">
      <p class="sub">Estos datos son solo para que el mensajero llegue sin equivocarse.</p>
      <h3>¿Cómo quieres recibirlo?</h3>
      <label><input type="radio" name="entrega" value="domicilio" ${opc.entrega === 'domicilio' ? 'checked' : ''}> Mensajería a domicilio</label>
      <label><input type="radio" name="entrega" value="recoger" ${opc.entrega === 'recoger' ? 'checked' : ''}> Recoger en la tienda</label>
      <h3>Forma de pago</h3>
      <label><input type="radio" name="pago" value="efectivo" ${opc.pago === 'efectivo' ? 'checked' : ''}> Efectivo</label>
      <label><input type="radio" name="pago" value="transferencia" ${opc.pago === 'transferencia' ? 'checked' : ''}> Transferencia (valor agregado ${pct()}%)</label>
      <div id="errForm" class="error"></div>
    </form>
    ${opc.entrega === 'domicilio' ? zonasHTML() : ''}
    <div id="resumen"></div>
    <button class="btn block" data-accion="confirmar">Enviar pedido WhatsApp</button>`;
}

function calc() {
  const items = carrito.filter(i => prod(i.id));
  const r = opc.pago === 'transferencia' ? 1 + pct() / 100 : 1;
  const prodUSD = items.reduce((s, i) => s + prod(i.id).precio * i.cantidad, 0) * r;
  const domicilio = opc.entrega === 'domicilio';
  const z = (domicilio && typeof opc.zona === 'number') ? T.zonas[opc.zona] : null;
  const otra = domicilio && opc.zona === 'otra';
  const envioCUP = z ? z.precio * r : 0;
  const tc = tasa();
  const totUSD = prodUSD + (tc ? envioCUP / tc : 0);
  const totCUP = tc ? prodUSD * tc + envioCUP : 0;
  return { items, prodUSD, prodCUP: tc ? prodUSD * tc : 0, z, otra, domicilio, envioCUP, totUSD, totCUP, tc };
}

function pintarResumen() {
  const el = $('#resumen'); if (!el) return;
  const c = calc();
  const envioTxt = !c.domicilio ? 'No aplica (recogida)'
    : c.z ? cup(c.envioCUP)
    : c.otra ? 'A cotizar por km'
    : 'Elige tu zona';
  el.innerHTML = `<div class="box">
    <div class="fila"><span>Productos (${opc.pago === 'transferencia' ? 'transferencia' : 'efectivo'})</span>
      <span>${usd(c.prodUSD)}${c.tc ? ` · ${cup(c.prodCUP)}` : ''}</span></div>
    <div class="fila"><span>Mensajería${c.z ? ' · ' + esc(c.z.nombre) : ''}</span><span>${envioTxt}</span></div>
    <div class="fila sin-linea">
      <span class="total">Total a pagar</span>
      <div class="totales"><span class="total">${usd(c.totUSD)}</span>${c.tc ? `<span class="total2">${cup(c.totCUP)}</span>` : ''}</div>
    </div>
    ${c.otra ? '<p class="sub">El total no incluye el envío, que te confirmamos por WhatsApp.</p>' : ''}
    <p class="sub">Puedes pagar en CUP al cambio de elToque de hoy${c.tc ? ` (1 USD = ${fmt(c.tc)} CUP)` : ''} o en efectivo al recibir. El tiempo de entrega te lo confirma el mensajero por teléfono.</p>
    ${!c.domicilio ? `<div class="aviso"><b>Recogida en tienda:</b> ${esc(T.tienda.direccion)}<br>${esc(T.tienda.horario)}<br>Recuerda que no tenemos probador.</div>` : ''}
  </div>`;
}

function confirmar() {
  const f = $('#form');
  const v = { nombre: f.nombre.value.trim(), direccion: f.direccion.value.trim(), telefono: soloDigitos(f.telefono.value) };
  const err = [];
  if (v.nombre.length < 3) err.push('Escribe tu nombre completo.');
  if (v.direccion.length < 10) err.push('Escribe tu dirección exacta.');
  if (v.telefono.length < 8 || v.telefono.length > 10) err.push('Escribe un teléfono válido.');
  if (opc.entrega === 'domicilio' && !opc.zonaOK) err.push('Elige tu zona y toca Aceptar zona.');
  if (err.length) { $('#errForm').innerHTML = err.join('<br>'); f.scrollIntoView({ behavior: 'smooth' }); return; }
  localStorage.setItem(LS_DATOS, JSON.stringify(v));
  const c = calc();
  pedidoActual = {
    codigo: 'V' + Date.now().toString().slice(-6),
    cliente: v, entrega: opc.entrega, pago: opc.pago,
    zona: c.z ? c.z.nombre : (c.otra ? 'Fuera de la lista (cotizar por km)' : ''),
    items: c.items.map(i => {
      const p = prod(i.id), r = opc.pago === 'transferencia' ? 1 + pct() / 100 : 1;
      return { nombre: p.nombre, talla: i.talla, color: i.color, cantidad: i.cantidad, precioUSD: p.precio * r };
    }),
    prodUSD: c.prodUSD, prodCUP: c.prodCUP, envioCUP: c.envioCUP,
    totUSD: c.totUSD, totCUP: c.totCUP, tc: c.tc, otra: c.otra, domicilio: c.domicilio
  };
  abrirModal();
}

function mensaje(p) {
  const pago = p.pago === 'transferencia' ? `Transferencia (incluye ${pct()}% de valor agregado)` : 'Efectivo';
  const entrega = p.domicilio ? `Mensajería a domicilio · Zona: ${p.zona}` : 'Recoger en la tienda';
  const lineas = p.items.map(i => `• ${i.cantidad} x ${i.nombre}${i.talla ? ' | Talla ' + i.talla : ''}${i.color ? ' | Color ' + i.color : ''} = ${usd(i.precioUSD * i.cantidad)}`).join('\n');
  const envio = !p.domicilio ? 'No aplica' : p.otra ? 'A cotizar por km' : cup(p.envioCUP);
  return `🛍 *NUEVO PEDIDO* · ${p.codigo}

*Cliente:* ${p.cliente.nombre}
*Teléfono:* ${p.cliente.telefono}
*Dirección exacta:* ${p.cliente.direccion}

*Productos:*
${lineas}

*Entrega:* ${entrega}
*Pago:* ${pago}
*Productos:* ${usd(p.prodUSD)}${p.tc ? ' · ' + cup(p.prodCUP) : ''}
*Mensajería:* ${envio}
*TOTAL A PAGAR:* ${usd(p.totUSD)}${p.tc ? ' · ' + cup(p.totCUP) : ''}${p.tc ? `\n_Tasa elToque usada: 1 USD = ${fmt(p.tc)} CUP_` : ''}

_Tienda virtual: el cliente fue avisado de que no hay probador._`;
}

function abrirModal() {
  const p = pedidoActual, primer = p.cliente.nombre.split(' ')[0];
  const url = `https://wa.me/${soloDigitos(T.tienda.whatsapp.dueno)}?text=${encodeURIComponent(mensaje(p))}`;
  $('#modal').innerHTML = `<div class="caja">
    <h2>¡Listo, ${esc(primer)}! 💖</h2>
    <p>Envía tu pedido por WhatsApp. Se abrirá el mensaje ya escrito, solo tienes que tocar enviar.</p>
    <a class="btn block" style="margin-bottom:10px" target="_blank" rel="noopener" href="${url}">Enviar pedido WhatsApp</a>
    <button class="btn sec block" style="margin-bottom:10px" data-accion="cerrar">Seguir mirando</button>
    <button class="btn block" style="background:#555" data-accion="vaciar">Ya envié el pedido: vaciar</button>
  </div>`;
  $('#modal').classList.remove('hidden');
}

function vClientes() {
  const c = T.clientesDelMes, medallas = ['🥇', '🥈', '🥉', '🏅', '🏅'];
  return `
    <section class="hero"><p class="kicker">Reconocimiento</p><h1>Clientes del mes</h1><p>${esc(c.mes)}</p></section>
    <p>${esc(c.reglas)}</p>
    <div class="box">${c.ganadores.map((g, i) => `
      <div class="fila"><span><span class="medalla">${medallas[i] || ''}</span><b>${esc(g.nombre || 'Por anunciar')}</b>
        <div class="sub">Regalo: ${esc(g.regalo)}</div></span>
        <span class="precio">${g.valorUSD ? 'US$ ' + esc(g.valorUSD) : ''}</span></div>`).join('')}
    </div>
    <p class="sub">Los regalos están valorados en dólares y se entregan junto con tu pedido.</p>`;
}

// ---------- Navegación ----------
function render(keep) {
  if (!T) return;
  FUEGO = masVendidos().map(p => p.id);
  ORO = ultimosNuevos().map(p => p.id);
  const [a, b] = (location.hash || '#/').slice(1).split('/').filter(Boolean);
  document.querySelectorAll('nav.bottom a').forEach(x => x.classList.toggle('activo', x.getAttribute('href') === '#/' + (a || '')));
  const vistas = { catalogo: vCatalogo, producto: () => vProducto(b), pedido: vPedido, clientes: vClientes, envios: vEnvios };
  app().innerHTML = (vistas[a] || vInicio)();
  if (a === 'catalogo') pintarLista();
  if (a === 'pedido') pintarResumen();
  if (a === 'producto') enlazarGaleria();
  if (!keep) window.scrollTo(0, 0);
  contador();
}

// ---------- Eventos ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-accion],[data-clave],[data-q],[data-cat],[data-zona]');
  if (!el) return;
  const d = el.dataset;
  if (d.zona !== undefined) {
    opc.zona = d.zona === 'otra' ? 'otra' : Number(d.zona);
    opc.zonaOK = false;
    render(true);
  }
  else if (d.clave) { sel[d.clave] = d.val; render(true); }
  else if (d.q !== undefined) { sel.cant = Math.max(1, sel.cant + Number(d.q)); const c = $('#cant'); if (c) c.textContent = sel.cant; }
  else if (d.cat !== undefined) { filtroCat = d.cat; render(true); }
  else switch (d.accion) {
    case 'añadir': añadir(); break;
    case 'mas': carrito[d.n].cantidad++; guardarCarrito(); render(true); break;
    case 'menos': carrito[d.n].cantidad = Math.max(1, carrito[d.n].cantidad - 1); guardarCarrito(); render(true); break;
    case 'quitar': carrito.splice(d.n, 1); guardarCarrito(); render(true); break;
    case 'aceptarZona':
      if (opc.zona === null) { $('#errZona').textContent = 'Elige tu zona primero.'; return; }
      opc.zonaOK = true; render(true); break;
    case 'confirmar': confirmar(); break;
    case 'cerrar': $('#modal').classList.add('hidden'); break;
    case 'vaciar': carrito = []; guardarCarrito(); $('#modal').classList.add('hidden'); render(); break;
  }
});

// Guarda lo que escribe el cliente para no perderlo al cambiar opciones
document.addEventListener('input', e => {
  const f = e.target.form;
  if (!f || f.id !== 'form') return;
  const v = { nombre: f.nombre.value, direccion: f.direccion.value, telefono: f.telefono.value };
  localStorage.setItem(LS_DATOS, JSON.stringify(v));
});

document.addEventListener('change', e => {
  const n = e.target.name;
  if (n === 'entrega' || n === 'pago') {
    opc[n] = e.target.value;
    if (n === 'entrega') opc.zonaOK = false;
    render(true);
  }
});

window.addEventListener('hashchange', () => render());

// ---------- Arranque ----------
async function cargar() {
  let datos = null;
  try {
    const r = await fetch('data/tienda.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('sin datos');
    datos = await r.json();
  } catch (e) {
    app().innerHTML = '<div class="aviso">No pudimos cargar la tienda. Revisa tu conexión e inténtalo de nuevo.</div>';
    return;
  }
  T = completar(datos);
  document.title = T.tienda.nombre;
  $('#marca').textContent = T.tienda.nombre;
  carrito = JSON.parse(localStorage.getItem(LS_CART) || '[]');
  render();
}
cargar();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
