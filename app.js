const ETAPAS = ["Nuevo", "Contactado", "Visita", "Oferta", "Cerrado"];
const eur = n => (Number(n) || 0).toLocaleString("es-ES") + " €";
const $ = s => document.querySelector(s);

// Datos de ejemplo; se guardan en el navegador (localStorage)
const DEMO = {
  leads: [
    { id: 1, nombre: "Lucía Moreno", tel: "600 111 222", interes: "Piso de 3 habitaciones", pres: 210000, etapa: 0 },
    { id: 2, nombre: "Carlos Ibáñez", tel: "611 333 444", interes: "Casa con jardín", pres: 340000, etapa: 1 },
    { id: 3, nombre: "Marta Ruiz", tel: "622 555 666", interes: "Ático con terraza", pres: 280000, etapa: 2 },
    { id: 4, nombre: "Pablo Serrano", tel: "633 777 888", interes: "Estudio para alquilar", pres: 95000, etapa: 3 }
  ],
  props: [
    { id: 1, titulo: "Piso luminoso en el centro", zona: "Centro", precio: 215000, hab: 3, estado: "disponible" },
    { id: 2, titulo: "Casa adosada con jardín", zona: "Zona Norte", precio: 335000, hab: 4, estado: "reservado" },
    { id: 3, titulo: "Ático con terraza", zona: "Ensanche", precio: 289000, hab: 2, estado: "disponible" }
  ]
};
let db;
try { db = JSON.parse(localStorage.getItem("proppulse")) || DEMO; } catch { db = DEMO; }
const guardar = () => { try { localStorage.setItem("proppulse", JSON.stringify(db)); } catch {} render(); };
const nextId = arr => arr.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let vista = "panel";
const TITULOS = { panel: "Panel", propiedades: "Propiedades", clientes: "Clientes" };

function render() {
  $("#titulo").textContent = TITULOS[vista];
  document.querySelectorAll("nav button").forEach(b => {
    if (b.dataset.view === vista) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  $("#vista").innerHTML = vista === "panel" ? panel() : vista === "propiedades" ? propiedades() : clientes();
  if (vista === "panel") activarArrastre();
}

function panel() {
  const abiertos = db.leads.filter(l => l.etapa < 4);
  const valor = abiertos.reduce((s, l) => s + (Number(l.pres) || 0), 0);
  const disp = db.props.filter(p => p.estado === "disponible").length;
  const stats = `<div class="stats">
    <div class="stat"><b>${abiertos.length}</b><span>Clientes en curso</span></div>
    <div class="stat"><b>${eur(valor)}</b><span>Presupuesto en juego</span></div>
    <div class="stat"><b>${disp}</b><span>Propiedades disponibles</span></div>
    <div class="stat"><b>${db.leads.filter(l => l.etapa === 4).length}</b><span>Operaciones cerradas</span></div></div>`;
  const cols = ETAPAS.map((nombre, i) => {
    const items = db.leads.filter(l => l.etapa === i).map(l => `
      <article class="lead" draggable="true" data-id="${l.id}">
        <strong>${esc(l.nombre)}</strong>
        <p>${esc(l.interes) || "Sin preferencia indicada"}</p>
        <div class="row"><span>${eur(l.pres)}</span><button data-borrar-lead="${l.id}" aria-label="Eliminar a ${esc(l.nombre)}">Eliminar</button></div>
      </article>`).join("");
    return `<div class="col" data-etapa="${i}"><h2>${nombre} <small>${db.leads.filter(l => l.etapa === i).length}</small></h2>${items}</div>`;
  }).join("");
  return stats + `<div class="board">${cols}</div>`;
}

function propiedades() {
  if (!db.props.length) return `<div class="empty">Aún no hay propiedades. Pulsa «Añadir propiedad» para crear la primera.</div>`;
  return `<table><thead><tr><th>Propiedad</th><th>Zona</th><th>Hab.</th><th>Precio</th><th>Estado</th><th></th></tr></thead><tbody>` +
    db.props.map(p => `<tr><td>${esc(p.titulo)}</td><td>${esc(p.zona)}</td><td>${p.hab ?? ""}</td><td>${eur(p.precio)}</td>
      <td><span class="tag ${p.estado}">${p.estado[0].toUpperCase() + p.estado.slice(1)}</span></td>
      <td><button class="del" data-borrar-prop="${p.id}" aria-label="Eliminar ${esc(p.titulo)}">Eliminar</button></td></tr>`).join("") + `</tbody></table>`;
}

function clientes() {
  if (!db.leads.length) return `<div class="empty">Aún no hay clientes. Pulsa «Añadir cliente» para crear el primero.</div>`;
  return `<table><thead><tr><th>Nombre</th><th>Teléfono</th><th>Busca</th><th>Presupuesto</th><th>Etapa</th><th></th></tr></thead><tbody>` +
    db.leads.map(l => `<tr><td>${esc(l.nombre)}</td><td>${esc(l.tel)}</td><td>${esc(l.interes)}</td><td>${eur(l.pres)}</td>
      <td><span class="tag">${ETAPAS[l.etapa]}</span></td>
      <td><button class="del" data-borrar-lead="${l.id}" aria-label="Eliminar a ${esc(l.nombre)}">Eliminar</button></td></tr>`).join("") + `</tbody></table>`;
}

// Arrastrar clientes entre etapas
function activarArrastre() {
  document.querySelectorAll(".lead").forEach(el =>
    el.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", el.dataset.id)));
  document.querySelectorAll(".col").forEach(col => {
    col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("over"); });
    col.addEventListener("dragleave", () => col.classList.remove("over"));
    col.addEventListener("drop", e => {
      e.preventDefault();
      const lead = db.leads.find(l => l.id === Number(e.dataTransfer.getData("text/plain")));
      if (lead) { lead.etapa = Number(col.dataset.etapa); guardar(); }
    });
  });
}

// Navegación y acciones
document.querySelectorAll("nav button").forEach(b => b.addEventListener("click", () => { vista = b.dataset.view; render(); }));
document.addEventListener("click", e => {
  const l = e.target.dataset.borrarLead, p = e.target.dataset.borrarProp;
  if (l) { db.leads = db.leads.filter(x => x.id !== Number(l)); guardar(); }
  if (p) { db.props = db.props.filter(x => x.id !== Number(p)); guardar(); }
  if (e.target.hasAttribute("data-cerrar")) e.target.closest("dialog").close();
});

$("#btn-lead").addEventListener("click", () => $("#dlg-lead").showModal());
$("#btn-prop").addEventListener("click", () => $("#dlg-prop").showModal());

$("#guardar-lead").addEventListener("click", () => {
  const nombre = $("#l-nombre").value.trim();
  if (!nombre) return $("#l-nombre").focus();
  db.leads.push({ id: nextId(db.leads), nombre, tel: $("#l-tel").value, interes: $("#l-interes").value, pres: Number($("#l-pres").value) || 0, etapa: 0 });
  ["#l-nombre", "#l-tel", "#l-interes", "#l-pres"].forEach(s => $(s).value = "");
  $("#dlg-lead").close(); guardar();
});

$("#guardar-prop").addEventListener("click", () => {
  const titulo = $("#p-titulo").value.trim();
  if (!titulo) return $("#p-titulo").focus();
  db.props.push({ id: nextId(db.props), titulo, zona: $("#p-zona").value, precio: Number($("#p-precio").value) || 0, hab: Number($("#p-hab").value) || 0, estado: $("#p-estado").value });
  ["#p-titulo", "#p-zona", "#p-precio", "#p-hab"].forEach(s => $(s).value = "");
  $("#dlg-prop").close(); guardar();
});

render();