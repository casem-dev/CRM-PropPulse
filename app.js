// ===== PropPulse · CRM inmobiliario =====
// Módulos: Panel, Inmuebles (cartera), Demandas (compradores/inquilinos + cruce) Agenda y Grupos.
const ETAPAS = ["Nuevo", "Contactado", "Visita", "Oferta", "Cerrado"];
const TIPOS = ["Piso", "Casa", "Ático", "Chalet", "Local"];
const OPS = [["venta", "Venta"], ["alquiler", "Alquiler"]];
const ESTADOS = ["disponible", "reservado", "vendido"];

const $ = s => document.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const eur = n => (Number(n) || 0).toLocaleString("es-ES") + " €";
const cap = s => s[0].toUpperCase() + s.slice(1);
const cuando = f => new Date(f).toLocaleString("es-ES", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const iso = (dias, h) => {
  const d = new Date(); d.setDate(d.getDate() + dias); d.setHours(h, 0, 0, 0);
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:00`;
};

// ----- Datos (se guardan en el navegador) -----
const DEMO = () => ({
  inmuebles: [
    { id: 1, ref: "PP-001", titulo: "Piso luminoso en el centro", op: "venta", tipo: "Piso", zona: "Centro", precio: 215000, hab: 3, banos: 2, m2: 95, estado: "disponible", prop: "Ana Gil", tel: "600 123 456" },
    { id: 2, ref: "PP-002", titulo: "Casa adosada con jardín", op: "venta", tipo: "Casa", zona: "Zona Norte", precio: 335000, hab: 4, banos: 3, m2: 180, estado: "reservado", prop: "Luis Pérez", tel: "611 234 567" },
    { id: 3, ref: "PP-003", titulo: "Ático con terraza", op: "venta", tipo: "Ático", zona: "Ensanche", precio: 289000, hab: 2, banos: 2, m2: 88, estado: "disponible", prop: "Marta Vidal", tel: "622 345 678" },
    { id: 4, ref: "PP-004", titulo: "Apartamento reformado", op: "alquiler", tipo: "Piso", zona: "Centro", precio: 850, hab: 2, banos: 1, m2: 62, estado: "disponible", prop: "Rosa Díaz", tel: "633 456 789" }
  ],
  demandas: [
    { id: 1, nombre: "Lucía Moreno", tel: "600 111 222", email: "lucia@ejemplo.com", op: "venta", tipo: "Piso", zona: "Centro", max: 220000, hab: 3, etapa: 0 },
    { id: 2, nombre: "Carlos Ibáñez", tel: "611 333 444", email: "", op: "venta", tipo: "Casa", zona: "Zona Norte", max: 340000, hab: 4, etapa: 1 },
    { id: 3, nombre: "Marta Ruiz", tel: "622 555 666", email: "", op: "venta", tipo: "", zona: "", max: 290000, hab: 2, etapa: 2 },
    { id: 4, nombre: "Pablo Serrano", tel: "633 777 888", email: "", op: "alquiler", tipo: "Piso", zona: "Centro", max: 900, hab: 1, etapa: 3 }
  ],
  agenda: [
    { id: 1, tipo: "Visita", fecha: iso(1, 11), demanda: 1, inmueble: 1, nota: "", hecha: false },
    { id: 2, tipo: "Llamada", fecha: iso(0, 17), demanda: 2, inmueble: null, nota: "Confirmar interés", hecha: false },
    { id: 3, tipo: "Captación", fecha: iso(2, 10), demanda: null, inmueble: 4, nota: "Visita al propietario", hecha: false }
  ],
  log: [{ t: new Date().toISOString(), txt: "Datos de ejemplo cargados" }]
});
let db;
try { db = JSON.parse(localStorage.getItem("proppulse2")) || DEMO(); } catch { db = DEMO(); }
// Datos ficticios separados de la cartera propia. Migración sin borrar datos antiguos.
const GRUPOS_DEMO = () => [
  { id: 1, nombre: "Red Granada Demo", zona: "Granada centro", agencias: ["Agencia Alba (demo)", "Agencia Sierra (demo)"], portal: "" },
  { id: 2, nombre: "Colaboración Vega Demo", zona: "Área metropolitana", agencias: ["Agencia Vega (demo)", "Agencia Sur (demo)"], portal: "" }
];
const BOLSA_DEMO = () => [
  { id: 1, grupo: 1, agencia: "Agencia Alba (demo)", titulo: "Piso reformado en el centro", op: "venta", tipo: "Piso", zona: "Centro", precio: 205000, hab: 3, m2: 90, estado: "disponible" },
  { id: 2, grupo: 2, agencia: "Agencia Vega (demo)", titulo: "Casa con patio", op: "venta", tipo: "Casa", zona: "Zona Norte", precio: 310000, hab: 4, m2: 160, estado: "disponible" },
  { id: 3, grupo: 1, agencia: "Agencia Sierra (demo)", titulo: "Apartamento junto al centro", op: "alquiler", tipo: "Piso", zona: "Centro", precio: 780, hab: 2, m2: 65, estado: "disponible" }
];
if (!Array.isArray(db.grupos)) db.grupos = GRUPOS_DEMO();
if (!Array.isArray(db.bolsa)) db.bolsa = BOLSA_DEMO();

const save = () => {
  try {
    localStorage.setItem("proppulse2", JSON.stringify(db));
  } catch (error) {
    console.error("Error al guardar los datos:", error);
    alert("No se han podido guardar los datos en el navegador.");
  }
  render();
};
const nid = a => a.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const log = txt => { db.log.unshift({ t: new Date().toISOString(), txt }); db.log = db.log.slice(0, 30); };
const inm = id => db.inmuebles.find(i => i.id === id);
const dem = id => db.demandas.find(d => d.id === id);
const precio = i => eur(i.precio) + (i.op === "alquiler" ? "/mes" : "");
const buscaTxt = d => `${cap(d.op)} · ${d.tipo || "Cualquier tipo"}${d.zona ? " · " + d.zona : ""} · hasta ${eur(d.max)}`;
const vacio = t => `<div class="empty">${t}</div>`;

// ----- Cruce de demandas e inmuebles -----
const coincide = (d, cartera = db.inmuebles) => cartera.filter(i =>
  i.estado === "disponible" && i.op === d.op && (!d.tipo || i.tipo === d.tipo) &&
  (!d.zona || i.zona.toLowerCase().includes(d.zona.toLowerCase())) && (!d.max || i.precio <= d.max) && i.hab >= (d.hab || 0)
).sort((a, b) => a.precio - b.precio);

// ----- Piezas de interfaz -----
const selEtapa = d => `<select class="mover" data-mover="${d.id}" aria-label="Etapa de ${esc(d.nombre)}">${ETAPAS.map((n, i) => `<option value="${i}"${i === d.etapa ? " selected" : ""}>${n}</option>`).join("")}</select>`;
const filaAgenda = a => {
  const d = dem(a.demanda), i = inm(a.inmueble);
  const txt = [d && d.nombre, i && `${i.ref} ${i.titulo}`, a.nota].filter(Boolean).join(" · ");
  return `<div class="fila${a.hecha ? " hecha" : ""}"><div><span class="tag">${a.tipo}</span> <strong>${cuando(a.fecha)}</strong><p>${esc(txt)}</p></div>
    <div class="fa"><button class="del" data-act="hecha" data-id="${a.id}">${a.hecha ? "Reabrir" : "Hecha"}</button><button class="del" data-act="del-a" data-id="${a.id}">Eliminar</button></div></div>`;
};
const ficha = i => `<article class="ficha"><div class="fh"><small>${i.ref}</small><span class="tag ${i.estado}">${cap(i.estado)}</span></div>
  <h3>${esc(i.titulo)}</h3><p class="precio">${precio(i)}</p>
  <p>${esc(i.tipo)} · ${esc(i.zona)} · ${i.hab} hab · ${i.banos} baños · ${i.m2} m²</p>
  <p>Propietario: ${esc(i.prop) || "—"}${i.tel ? " · " + esc(i.tel) : ""}</p>
  <div class="fa"><select class="mover" data-estado="${i.id}" aria-label="Estado de ${i.ref}">${ESTADOS.map(e => `<option value="${e}"${e === i.estado ? " selected" : ""}>${cap(e)}</option>`).join("")}</select>
  <button class="del" data-act="del-i" data-id="${i.id}">Eliminar</button></div></article>`;

// ----- Vistas -----
function panel() {
  const pend = db.agenda.filter(a => !a.hecha).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const stats = [
    [db.demandas.filter(d => d.etapa < 4).length, "Demandas activas"],
    [db.inmuebles.filter(i => i.estado === "disponible").length, "Inmuebles disponibles"],
    [pend.filter(a => a.tipo === "Visita").length, "Visitas pendientes"],
    [db.demandas.filter(d => d.etapa === 4).length, "Operaciones cerradas"]
  ].map(([n, t]) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("");
  const cols = ETAPAS.map((n, i) => {
    const its = db.demandas.filter(d => d.etapa === i);
    return `<div class="col" data-etapa="${i}"><h2>${n} <small>${its.length}</small></h2>${its.map(d =>
      `<article class="lead" draggable="true" data-id="${d.id}"><strong>${esc(d.nombre)}</strong><p>${esc(buscaTxt(d))}</p>${selEtapa(d)}</article>`).join("")}</div>`;
  }).join("");
  const act = db.log.slice(0, 5).map(l => `<div class="fila"><span>${esc(l.txt)}</span><small>${cuando(l.t)}</small></div>`).join("");
  return `<div class="stats">${stats}</div><div class="board">${cols}</div>
    <div class="duo"><section><h3>Próximas tareas</h3>${pend.slice(0, 4).map(filaAgenda).join("") || vacio("Sin tareas pendientes.")}</section>
    <section><h3>Actividad reciente</h3>${act || vacio("Aún no hay actividad.")}</section></div>`;
}
let filtro = { q: "", op: "", estado: "" };
function vInmuebles() {
  return `<div class="toolbar"><input id="q" type="search" placeholder="Buscar por referencia, título o zona" value="${esc(filtro.q)}" aria-label="Buscar">
    <select id="fop" aria-label="Operación"><option value="">Venta y alquiler</option>${OPS.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>
    <select id="fest" aria-label="Estado"><option value="">Todos los estados</option>${ESTADOS.map(e => `<option value="${e}">${cap(e)}</option>`).join("")}</select></div>
    <div class="cards" id="lista"></div>`;
}
function pintaInmuebles() {
  $("#fop").value = filtro.op; $("#fest").value = filtro.estado;
  const q = filtro.q.toLowerCase();
  const r = db.inmuebles.filter(i => (!filtro.op || i.op === filtro.op) && (!filtro.estado || i.estado === filtro.estado) && (i.ref + i.titulo + i.zona).toLowerCase().includes(q));
  $("#lista").innerHTML = r.map(ficha).join("") || vacio("No hay inmuebles con esos filtros.");
}
const vDemandas = () => db.demandas.length ? `<div class="cards">${db.demandas.map(d => `<article class="ficha">
  <div class="fh"><small>${esc(d.tel)}${d.email ? " · " + esc(d.email) : ""}</small></div><h3>${esc(d.nombre)}</h3>
  <p>${esc(buscaTxt(d))}${d.hab ? " · " + d.hab + "+ hab" : ""}</p>${selEtapa(d)}
  <div class="fa"><button class="btn btn-sm" data-act="match" data-id="${d.id}">Coincidencias (${coincide(d).length + coincide(d, db.bolsa).length})</button><button class="del" data-act="del-d" data-id="${d.id}">Eliminar</button></div></article>`).join("")}</div>` : vacio("Aún no hay demandas.");
const vAgenda = () => db.agenda.length ? `<div>${[...db.agenda].sort((a, b) => a.hecha - b.hecha || a.fecha.localeCompare(b.fecha)).map(filaAgenda).join("")}</div>` : vacio("No hay tareas.");

// ----- Grupos: directorio, bolsa compartida e integraciones -----
let grupoTab = "mis";
let filtroBolsa = { q: "", grupo: "", op: "" };
const grupoPorId = id => db.grupos.find(g => g.id === id);
const portalSeguro = valor => {
  if (!valor.trim()) return "";
  try {
    const url = new URL(valor.trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
};
function vGrupos() {
  const tabs = [["mis", "Mis grupos"], ["bolsa", "Bolsa CRM"], ["integraciones", "Integraciones"]];
  const menu = `<div class="grupos-tabs" aria-label="Apartados de grupos">${tabs.map(([id,n]) =>
    `<button data-grupo-tab="${id}" aria-pressed="${id === grupoTab}">${n}</button>`).join("")}</div>`;
  if (grupoTab === "mis") {
    const numAgencias = new Set(db.grupos.flatMap(g => g.agencias.map(a => a.toLowerCase()))).size;
    const stats = [[db.grupos.length,"Mis grupos"], [numAgencias,"Agencias colaboradoras"], [db.bolsa.length,"Inmuebles en bolsa"]].map(([n,t]) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("");
    return menu + `<div class="stats">${stats}</div><p class="grupos-info">Gestiona tus grupos y agencias colaboradoras. Los datos se guardan en este navegador.</p>
    <div class="cards">${db.grupos.map(g => {
      const portal = portalSeguro(g.portal || "");
      return `<article class="ficha grupo-card"><div class="fh"><small>${esc(g.zona)}</small><span class="tag">Local · demo</span></div>
        <h3>${esc(g.nombre)}</h3><p>${g.agencias.length} agencias · ${db.bolsa.filter(i => i.grupo === g.id).length} inmuebles</p>
        <p class="grupo-lista-agencias">${g.agencias.map(esc).join(" · ") || "Sin agencias registradas"}</p>
        <div class="fa"><button class="btn btn-sm" data-act="ver-grupo" data-id="${g.id}">Ver bolsa</button>
        <button class="btn sec btn-sm" data-act="edit-grupo" data-id="${g.id}">Editar</button>
        ${portal ? `<a class="btn sec btn-sm" href="${esc(portal)}" target="_blank" rel="noopener noreferrer">Abrir portal</a>` : ""}
        <button class="del" data-act="del-grupo" data-id="${g.id}">Eliminar</button></div></article>`;
    }).join("") || vacio("Aún no tienes grupos.")}</div>`;
  }
  if (grupoTab === "bolsa") return menu + `<p class="grupos-info">Inmuebles ficticios de agencias colaboradoras. No hay sincronización ni publicación externa.</p>
    <div class="toolbar grupos-bolsa-filtros"><input type="search" id="b-q" aria-label="Buscar en bolsa" placeholder="Buscar inmueble, zona o agencia" value="${esc(filtroBolsa.q)}">
    <select id="b-grupo" aria-label="Filtrar por grupo"><option value="">Todos los grupos</option>${db.grupos.map(g => `<option value="${g.id}">${esc(g.nombre)}</option>`).join("")}</select>
    <select id="b-op" aria-label="Filtrar por operación"><option value="">Venta y alquiler</option>${OPS.map(([v,t]) => `<option value="${v}">${t}</option>`).join("")}</select></div><div class="cards" id="b-lista"></div>`;
  return menu + `<p class="grupos-info">Las conexiones externas aún no están disponibles. Será necesario un backend, permisos y la API de cada proveedor. Los enlaces a portales se pueden guardar en Mis grupos.</p>
  <div class="cards">${[["Bolsas inmobiliarias / MLS","Consultar y sincronizar inmuebles compartidos."],["CRM de agencias","Intercambio autorizado de cartera con otros CRM."],["Base de datos de grupos","Sincronización de grupos, agencias y permisos de acceso."]].map(([n,d]) => `<article class="ficha grupo-card"><div class="fh"><span class="tag vendido">Pendiente</span></div><h3>${n}</h3><p>${d}</p></article>`).join("")}</div>`;
}
function pintaBolsa() {
  $("#b-grupo").value = filtroBolsa.grupo;
  $("#b-op").value = filtroBolsa.op;
  const q = filtroBolsa.q.trim().toLowerCase();
  const items = db.bolsa.filter(i => (!filtroBolsa.grupo || i.grupo === Number(filtroBolsa.grupo)) &&
    (!filtroBolsa.op || i.op === filtroBolsa.op) && [i.titulo,i.zona,i.agencia,i.tipo].join(" ").toLowerCase().includes(q));
  $("#b-lista").innerHTML = items.map(i => {
    const matches = db.demandas.filter(d => d.etapa < 4 && coincide(d,[i]).length);
    return `<article class="ficha grupo-card"><div class="fh"><small>${esc(grupoPorId(i.grupo)?.nombre || "")}</small><span class="tag">${cap(i.op)}</span></div>
      <h3>${esc(i.titulo)}</h3><p class="precio">${precio(i)}</p>
      <p>${esc(i.tipo)} · ${esc(i.zona)} · ${i.hab} hab · ${i.m2} m²</p><p>Agencia: ${esc(i.agencia)}</p>
      <div class="fa"><span class="tag ${matches.length ? "" : "vendido"}">${matches.length} demandas activas compatibles</span><button class="del" data-act="del-compartido" data-id="${i.id}">Eliminar</button></div></article>`;
  }).join("") || vacio("No hay inmuebles con esos filtros.");
}
function errorGrupo(mensaje) {
  let error = $("#grupo-error");
  if (!error) {
    error = document.createElement("p"); error.id = "grupo-error"; error.className = "grupo-form-error"; error.setAttribute("role","alert"); $("#dlg-c").append(error);
  }
  error.textContent = mensaje;
  return false;
}
function formularioGrupo(g) {
  abrir(g ? "Editar grupo" : "Nuevo grupo", [
    {k:"nombre",l:"Nombre del grupo"}, {k:"zona",l:"Zona de actuación"},
    {k:"agencias",l:"Agencias colaboradoras (separadas por comas)"},
    {k:"portal",l:"Portal externo HTTPS (opcional)",t:"url"}
  ], v => {
    const nombre = v.nombre.trim(), zona = v.zona.trim(), portal = portalSeguro(v.portal);
    if (!nombre || !zona) return errorGrupo("Completa el nombre y la zona.");
    if (portal === null) return errorGrupo("Introduce una dirección HTTPS válida.");
    const agencias = [...new Set(v.agencias.split(",").map(a => a.trim()).filter(Boolean))];
    if (db.grupos.some(x => x.id !== g?.id && x.nombre.toLowerCase() === nombre.toLowerCase())) return errorGrupo("Ya existe un grupo con ese nombre.");
    if (g && db.bolsa.some(i => i.grupo === g.id && !agencias.includes(i.agencia))) return errorGrupo("No puedes quitar agencias con inmuebles en bolsa. Elimina esos inmuebles antes.");
    if (g) Object.assign(g,{nombre,zona,agencias,portal});
    else db.grupos.push({id:nid(db.grupos),nombre,zona,agencias,portal});
    log((g ? "Grupo actualizado: " : "Nuevo grupo: ") + nombre); save();
  });
  if (g) {
    $("#f-nombre").value = g.nombre;
    $("#f-zona").value = g.zona;
    $("#f-agencias").value = g.agencias.join(", ");
    $("#f-portal").value = g.portal || "";
  }
}
function formularioCompartido() {
  const disponibles = db.grupos.filter(g => g.agencias.length);
  if (!disponibles.length) return alert("Añade al menos una agencia a un grupo primero.");
  abrir("Añadir inmueble a la bolsa demo", [
    {k:"grupo",l:"Grupo",o:disponibles.map(g=>[g.id,g.nombre])},
    {k:"agencia",l:"Agencia colaboradora",o:[]},
    {k:"titulo",l:"Título"}, {k:"op",l:"Operación",o:OPS}, {k:"tipo",l:"Tipo",o:TIPOS.map(t=>[t,t])},
    {k:"zona",l:"Zona"},{k:"precio",l:"Precio (€)",t:"number"},{k:"hab",l:"Habitaciones",t:"number"},{k:"m2",l:"Superficie (m²)",t:"number"}
  ], v => {
    const g = grupoPorId(Number(v.grupo));
    if (!g || !g.agencias.includes(v.agencia) || !v.titulo.trim() || !v.zona.trim() || v.precio <= 0 || v.m2 <= 0) return errorGrupo("Revisa los datos del inmueble, el grupo y la agencia.");
    db.bolsa.push({...v,grupo:g.id,id:nid(db.bolsa),estado:"disponible"}); filtroBolsa = {q:"",grupo:String(g.id),op:""};
    log("Inmueble añadido a la bolsa demo: " + v.titulo); save();
  });
  const actualizar = () => { $("#f-agencia").innerHTML = grupoPorId(Number($("#f-grupo").value)).agencias.map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join(""); };
  if (disponibles.some(g=>String(g.id)===filtroBolsa.grupo)) $("#f-grupo").value = filtroBolsa.grupo;
  $("#f-grupo").addEventListener("change", actualizar); actualizar();
}

const VISTAS = {
  panel: ["Panel", panel, ["inmueble", "demanda"]], inmuebles: ["Inmuebles", vInmuebles, ["inmueble"]],
  demandas: ["Demandas", vDemandas, ["demanda"]], agenda: ["Agenda", vAgenda, ["tarea"]],
  grupos: ["Grupos", vGrupos, []]
};
const NOMBRE = { inmueble: "Nuevo inmueble", demanda: "Nueva demanda", tarea: "Nueva tarea", grupo: "Nuevo grupo", compartido: "Añadir inmueble" };
let vista = "panel";
function render() {
  const [t, fn, acciones] = VISTAS[vista];
  const acts = vista === "grupos" ? (grupoTab === "mis" ? ["grupo"] : grupoTab === "bolsa" && db.grupos.length ? ["compartido"] : []) : acciones;
  $("#titulo").textContent = t;
  document.querySelectorAll("nav button").forEach(b => b.dataset.view === vista ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  $("#acciones").innerHTML = acts.map((a, k) => `<button class="btn${k < acts.length - 1 ? " sec" : ""}" data-nuevo="${a}">${NOMBRE[a]}</button>`).join("");
  $("#vista").innerHTML = fn();
  if (vista === "inmuebles") pintaInmuebles();
  if (vista === "panel") arrastre();
  if (vista === "grupos" && grupoTab === "bolsa") pintaBolsa();
}
function arrastre() {
  document.querySelectorAll(".lead").forEach(el => el.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", el.dataset.id)));
  document.querySelectorAll(".col").forEach(col => {
    col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("over"); });
    col.addEventListener("dragleave", () => col.classList.remove("over"));
    col.addEventListener("drop", e => {
      e.preventDefault();
      const d = dem(Number(e.dataTransfer.getData("text/plain")));
      if (d) { d.etapa = Number(col.dataset.etapa); log(`${d.nombre} pasa a ${ETAPAS[d.etapa]}`); save(); }
    });
  });
}

// ----- Formularios en ventana -----
function abrir(titulo, campos, ok) {
  $("#dlg-t").textContent = titulo; $("#dlg-ok").hidden = false;
  $("#dlg-c").innerHTML = campos.map(c => `<label>${c.l}${c.o
    ? `<select id="f-${c.k}">${c.o.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join("")}</select>`
    : `<input id="f-${c.k}" type="${c.t || "text"}"${c.t === "number" ? ' min="0"' : ""}${["titulo", "nombre", "fecha", "precio", "max", "zona", "m2"].includes(c.k) && !(c.k === "zona" && titulo === "Nueva demanda") ? " required" : ""}>`}</label>`).join(""); 
 $("#dlg-ok").onclick = () => {
const camposInvalidos = $("#dlg-c").querySelectorAll("input:invalid");
if (camposInvalidos.length > 0) {
  camposInvalidos[0].reportValidity();
  return;
}
    const v = {};
    campos.forEach(c => { v[c.k] = $("#f-" + c.k).value; if (c.t === "number") v[c.k] = Number(v[c.k]) || 0; });
    if (ok(v) !== false) $("#dlg").close();
  };
  $("#dlg").showModal();
}
const NUEVO = {
  grupo: () => formularioGrupo(),
  compartido: () => formularioCompartido(),
  inmueble: () => abrir("Nuevo inmueble", [
    { k: "titulo", l: "Título" }, { k: "op", l: "Operación", o: OPS }, { k: "tipo", l: "Tipo", o: TIPOS.map(t => [t, t]) }, { k: "zona", l: "Zona" },
    { k: "precio", l: "Precio (€)", t: "number" }, { k: "hab", l: "Habitaciones", t: "number" }, { k: "banos", l: "Baños", t: "number" },
    { k: "m2", l: "Superficie (m²)", t: "number" }, { k: "prop", l: "Propietario" }, { k: "tel", l: "Teléfono del propietario", t: "tel" }
  ], v => {
    if (!v.titulo.trim()) return false;
    const id = nid(db.inmuebles);
    db.inmuebles.push({ ...v, id, ref: "PP-" + String(id).padStart(3, "0"), estado: "disponible" });
    log("Nuevo inmueble: " + v.titulo); save();
  }),
  demanda: () => abrir("Nueva demanda", [
    { k: "nombre", l: "Nombre" }, { k: "tel", l: "Teléfono", t: "tel" }, { k: "email", l: "Email", t: "email" }, { k: "op", l: "Operación", o: OPS },
    { k: "tipo", l: "Tipo de inmueble", o: [["", "Cualquiera"], ...TIPOS.map(t => [t, t])] }, { k: "zona", l: "Zona" },
    { k: "max", l: "Presupuesto máximo (€)", t: "number" }, { k: "hab", l: "Habitaciones mínimas", t: "number" }
  ], v => {
    if (!v.nombre.trim()) return false;
    db.demandas.push({ ...v, id: nid(db.demandas), etapa: 0 });
    log("Nueva demanda: " + v.nombre); save();
  }),
  tarea: () => abrir("Nueva tarea", [
    { k: "tipo", l: "Tipo", o: ["Visita", "Llamada", "Captación"].map(t => [t, t]) }, { k: "fecha", l: "Fecha y hora", t: "datetime-local" },
    { k: "demanda", l: "Demanda", o: [["", "Ninguna"], ...db.demandas.map(d => [d.id, d.nombre])] },
    { k: "inmueble", l: "Inmueble", o: [["", "Ninguno"], ...db.inmuebles.map(i => [i.id, `${i.ref} ${i.titulo}`])] }, { k: "nota", l: "Nota" }
  ], v => {
    if (!v.fecha) return false;
    db.agenda.push({ id: nid(db.agenda), tipo: v.tipo, fecha: v.fecha, demanda: Number(v.demanda) || null, inmueble: Number(v.inmueble) || null, nota: v.nota, hecha: false });
    log(v.tipo + " programada"); save();
  })
};
function coincidencias(d) {
  const r = coincide(d), b = coincide(d, db.bolsa);
  $("#dlg-t").textContent = "Coincidencias para " + d.nombre; $("#dlg-ok").hidden = true;
  $("#dlg-c").innerHTML = '<h3 class="grupos-subtitle">Cartera propia (' + r.length + ')</h3>' +
    (r.map(i => `<div class="fila"><div><strong>${i.ref} ${esc(i.titulo)}</strong><p>${precio(i)} · ${i.hab} hab · ${esc(i.zona)}</p></div>
    <button class="btn btn-sm" data-act="visita" data-d="${d.id}" data-id="${i.id}">Programar visita</button></div>`).join("") || vacio("Sin coincidencias en cartera propia.")) +
    '<h3 class="grupos-subtitle">Bolsa CRM · demo (' + b.length + ')</h3>' +
    (b.map(i => `<div class="fila"><div><strong>${esc(i.titulo)}</strong><p>${precio(i)} · ${esc(i.zona)} · ${esc(i.agencia)}</p><p>${esc(grupoPorId(i.grupo)?.nombre || "")}</p></div></div>`).join("") || vacio("Sin coincidencias en la bolsa."));
  $("#dlg").showModal();
}

// ----- Eventos -----
document.addEventListener("click", e => {
  const tab = e.target.closest("[data-grupo-tab]");
  if (tab) { grupoTab = tab.dataset.grupoTab; if (grupoTab === "bolsa") filtroBolsa = {q:"",grupo:"",op:""}; return render(); }
  const n = e.target.closest("[data-nuevo]"); if (n) return NUEVO[n.dataset.nuevo]();
  const v = e.target.closest("nav button"); if (v) { vista = v.dataset.view; return render(); }
  if (e.target.closest("[data-cerrar]")) return $("#dlg").close();
  const a = e.target.closest("[data-act]"); if (!a) return;
  const id = Number(a.dataset.id), act = a.dataset.act;
  if (act === "ver-grupo") { grupoTab = "bolsa"; filtroBolsa = {q:"",grupo:String(id),op:""}; return render(); }
  if (act === "edit-grupo") return formularioGrupo(grupoPorId(id));
  if (act === "del-grupo") {
    const g = grupoPorId(id);
    if (!g || !confirm("¿Eliminar este grupo y todos sus inmuebles compartidos de la demo?")) return;
    db.grupos = db.grupos.filter(x => x.id !== id);
    db.bolsa = db.bolsa.filter(x => x.grupo !== id);
    if (filtroBolsa.grupo === String(id)) filtroBolsa.grupo = "";
    log("Grupo eliminado: " + g.nombre); return save();
  }
  if (act === "del-compartido") {
    if (!confirm("¿Eliminar este inmueble de la bolsa demo?")) return;
    db.bolsa = db.bolsa.filter(x => x.id !== id); return save();
  }
  if (["del-i", "del-d", "del-a"].includes(act)) {
  if (!confirm("¿Seguro que deseas eliminar este registro?")) return;
}
if (act === "del-i") {
  db.inmuebles = db.inmuebles.filter(x => x.id !== id);
  db.agenda.forEach(a => {
    if (a.inmueble === id) a.inmueble = null;
  });
}
else if (act === "del-d") {
  db.demandas = db.demandas.filter(x => x.id !== id);
  db.agenda.forEach(a => {
    if (a.demanda === id) a.demanda = null;
  });
}
  else if (act === "del-a") db.agenda = db.agenda.filter(x => x.id !== id);
  else if (act === "hecha") { const t = db.agenda.find(x => x.id === id); t.hecha = !t.hecha; if (t.hecha) log(t.tipo + " completada"); }
  else if (act === "match") return coincidencias(dem(id));
  else if (act === "visita") {
    const d = dem(Number(a.dataset.d)), i = inm(id);
    db.agenda.push({ id: nid(db.agenda), tipo: "Visita", fecha: iso(1, 11), demanda: d.id, inmueble: i.id, nota: "", hecha: false });
    if (d.etapa < 2) d.etapa = 2;
    log(`Visita programada: ${d.nombre} · ${i.ref}`); $("#dlg").close(); vista = "agenda";
  }
  save();
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "b-grupo" || t.id === "b-op") { filtroBolsa.grupo = $("#b-grupo").value; filtroBolsa.op = $("#b-op").value; pintaBolsa(); }
  else if (t.dataset.mover) { const d = dem(+t.dataset.mover); d.etapa = +t.value; log(`${d.nombre} pasa a ${ETAPAS[d.etapa]}`); save(); }
  else if (t.dataset.estado) { const i = inm(+t.dataset.estado); i.estado = t.value; log(`${i.ref} marcado como ${t.value}`); save(); }
  else if (t.id === "fop" || t.id === "fest") { filtro.op = $("#fop").value; filtro.estado = $("#fest").value; pintaInmuebles(); }
});
document.addEventListener("input", e => { if (e.target.id === "q") { filtro.q = e.target.value; pintaInmuebles(); } else if (e.target.id === "b-q") { filtroBolsa.q = e.target.value; pintaBolsa(); } });

render();