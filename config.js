// Valores por defecto. Si data/tienda.json no trae estos datos, la tienda y el panel usan los de aquí.
const ZONAS_DEF = [
  ["Centro Habana","Centro Habana",800],
  ["Habana Vieja","Habana Vieja",1000],
  ["Vedado","Vedado hasta Paseo",1200],
  ["Vedado","Vedado después de Paseo",1500],
  ["Vedado","Nuevo Vedado",1600],
  ["Cerro","Cerro hasta Vía Blanca",1200],
  ["Cerro","Palatino",1600],
  ["Cerro","Reparto Martí / Casino Deportivo",2000],
  ["Playa","Kholy / Puente de Hierro hasta 42",2000],
  ["Playa","Desde 42 hasta 84",2500],
  ["Playa","Paradero de Playa (84 a 120)",3000],
  ["Playa","Náutico / Flores",3200],
  ["Playa","Siboney",3500],
  ["Playa","Jaimanitas / Santa Fe",4000],
  ["Marianao","Hasta 114",2500],
  ["Marianao","Desde 114 al puente de La Lisa",3000],
  ["La Lisa","Puente de La Lisa hasta 198",3500],
  ["La Lisa","San Agustín",3500],
  ["La Lisa","Arroyo Arenas",4000],
  ["La Lisa","Novia del Mediodía",4000],
  ["La Lisa","Punta Brava",5000],
  ["Boyeros","Alta Habana / 100 y Vento",2200],
  ["Boyeros","Aldabó / Capdevila",2600],
  ["Boyeros","Cujae",2600],
  ["Boyeros","La Fortuna / Fontanar",3000],
  ["Boyeros","Calabazar",3400],
  ["Boyeros","Abel Santamaría / Aeropuerto / Río Verde",3500],
  ["Boyeros","Lugardita / Wajay",4000],
  ["Boyeros","Mulgoba / Santiago de las Vegas",4500],
  ["Arroyo Naranjo","Naranjito / Miraflores / Los Pinos / La Palma / Víbora Park",2200],
  ["Arroyo Naranjo","Vieja Linda / Poey / Arday / Callejas",2500],
  ["Arroyo Naranjo","Mantilla / Párraga / Capri / Güinera",3000],
  ["Arroyo Naranjo","Calvario",3300],
  ["Arroyo Naranjo","Eléctrico",3500],
  ["10 de Octubre","Luyanó",1400],
  ["10 de Octubre","Santo Suárez / Lawton",1600],
  ["10 de Octubre","Víbora",1800],
  ["10 de Octubre","Mónaco / Sevillano",2000],
  ["San Miguel del Padrón","Virgen del Camino / Barrio Obrero",2000],
  ["San Miguel del Padrón","San Francisco de Paula",3500],
  ["Guanabacoa","Reparto Mañana / Anfiteatro",2500],
  ["Guanabacoa","El Chibás",2800],
  ["Guanabacoa","La Hata / El Naranjo / Dbeche / Roble",3000],
  ["Habana del Este","Regla",2000],
  ["Habana del Este","Casa Blanca",3000],
  ["Habana del Este","Bahía",2600],
  ["Habana del Este","Villa Panamericana / Cojímar",3000],
  ["Habana del Este","Guanabo",8000],
  ["Alamar","Hasta la curva",3000],
  ["Alamar","Después de la curva hasta Micro X",3500]
].map(([grupo,nombre,precio]) => ({grupo,nombre,precio}));

const NORMAS_DEF = [
  "Los precios de los tramos pueden cambiar, previo aviso.",
  "Fuera de estas zonas, la mensajería se calcula por kilómetro a 250 CUP.",
  "Cuando llueve no se reparte, y no se sube mercancía a los edificios ni a los pasillos.",
  "La moto no se puede quedar sola."
];

const SEMANA_DEF = {
  escandalo: { titulo: "Escándalo de la semana", texto: "Aquí va el tema del momento. Cámbialo cada semana desde el panel." },
  receta: {
    titulo: "Receta de la semana",
    ingredientes: ["1 plátano maduro", "1 taza de avena", "1 taza de leche", "1 cucharada de miel"],
    pasos: ["Licúa todo hasta que quede suave.", "Sírvelo frío, ideal después de entrenar."]
  },
  salud: { titulo: "Consejo de salud", texto: "Toma agua durante el día, aunque no tengas sed. Tu cuerpo lo agradece, sobre todo si entrenas." },
  belleza: { titulo: "Tip de belleza", texto: "Hidrata tu piel todos los días, incluso cuando hace calor. Una crema ligera basta." }
};

const TIENDA_DEF = {
  nombre: "WFitLife",
  eslogan: "Fitness y estilo para tu día a día",
  bannerAviso: "🌸 Envíos a domicilio y recogida en tienda",
  porcentajeTransferencia: 30,
  tasaCUP: 500,
  direccion: "Escribe aquí la dirección de tu tienda",
  horario: "Lunes a sábado, 9:00 am – 6:00 pm",
  telefono: "Escribe aquí tu número de contacto",
  whatsapp: { dueno: "5350000000" }
};

const CLIENTES_DEF = {
  mes: "Diciembre 2026",
  reglas: "Cada mes premiamos a nuestras 5 clientas más fieles según sus compras entregadas.",
  ganadores: [
    { nombre: "", regalo: "Bolso de mano", valorUSD: 25 },
    { nombre: "", regalo: "Perfume 50 ml", valorUSD: 20 },
    { nombre: "", regalo: "Set de aretes", valorUSD: 15 },
    { nombre: "", regalo: "Pañoleta de seda", valorUSD: 12 },
    { nombre: "", regalo: "Caja sorpresa", valorUSD: 10 }
  ]
};

// Une lo que venga de tienda.json con los valores por defecto.
function completar(d) {
  d = d || {};
  const t = d.tienda || {};
  const s = d.semana || {};
  return {
    clave: d.clave || "",
    tienda: { ...TIENDA_DEF, ...t, whatsapp: { ...TIENDA_DEF.whatsapp, ...(t.whatsapp || {}) } },
    zonas: Array.isArray(d.zonas) && d.zonas.length ? d.zonas : ZONAS_DEF.map(z => ({ ...z })),
    normas: Array.isArray(d.normas) ? d.normas : NORMAS_DEF.slice(),
    semana: {
      escandalo: { ...SEMANA_DEF.escandalo, ...(s.escandalo || {}) },
      receta: { ...SEMANA_DEF.receta, ...(s.receta || {}) },
      salud: { ...SEMANA_DEF.salud, ...(s.salud || {}) },
      belleza: { ...SEMANA_DEF.belleza, ...(s.belleza || {}) }
    },
    clientesDelMes: d.clientesDelMes || CLIENTES_DEF,
    productos: (d.productos || []).map(p => ({
      fotos: [], tallas: [], colores: [], caracteristicas: [],
      visible: true, vendidos: 0, fechaAlta: "", ...p
    }))
  };
}
