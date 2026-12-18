/* Panel de control 21st — Íconos del menú, estado, utilidades, acceso, cuenta pendiente y estructura de la app (navegación) */

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

/* Íconos de línea del menú (SVG). Si una sección no tiene, usa el símbolo de config.js */
const ICONOS_MENU = {
  inicio:       '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h5v-6h4v6h5V9"/>',
  perfil:       '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6"/>',
  escalafon:    '<path d="M12 3 4 7l8 4 8-4z"/><path d="m4 12 8 4 8-4M4 17l8 4 8-4"/>',
  calendario:   '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  reglamento:   '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7h6M9 11h6"/>',
  debrief:      '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  actividad:    '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  inactividad:  '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
  anuncios_cmd: '<path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  inactividades: '<path d="M15.5 14A7 7 0 1 1 8 5.5a5.2 5.2 0 0 0 7.5 8.5z"/><path d="M17 5h4M18 9h3M14 19h7"/>',
  foro:         '<rect x="8" y="7" width="8" height="13" rx="4"/><path d="M12 7V5M9.5 4.5 10.5 6M14.5 4.5 13.5 6M4 13h4M16 13h4M5 19l3-1.5M19 19l-3-1.5M5 8l3 2M19 8l-3 2"/>',
  suboficiales: '<path d="m5 9 7-4 7 4M5 14l7-4 7 4M5 19l7-4 7 4"/>',
  elites:       '<path d="M12 3l8 3v6c0 4.6-3.4 8-8 9-4.6-1-8-4.4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  bu:           '<path d="M9 2.5C4.3 4.6 4 11.2 9.6 14.2"/><path d="M15 2.5c4.7 2.1 5 8.7-.6 11.7"/><path d="M12 4.5c-1.9 3.2-1.9 8.3 0 12.8 1.9-4.5 1.9-9.6 0-12.8z"/><path d="M10.2 18.6c-3.6.1-6.4-1.5-7.9-4.4M13.8 18.6c3.6.1 6.4-1.5 7.9-4.4"/><path d="M10.8 21.3c-3 .1-5.4-.8-7-2.5M13.2 21.3c3 .1 5.4-.8 7-2.5"/>',
  ascensos:     '<path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/><path d="M5 20h14"/>',
  nombres:      '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4M13 20h7"/>',
  soldados:     '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>',
  cabos:        '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>',
  miembros:     '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 15.2c2 .6 3.2 2.2 3.7 4.8"/>',
  oficiales:    '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z"/>',
  revision:     '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>',
  logs:         '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" stroke-width="3"/>',
  admin:        '<path d="M12 3l7.5 3v5.5c0 4.4-3.1 8.3-7.5 9.5-4.4-1.2-7.5-5.1-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
  usuarios:     '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
};
const iconoMenu = (id, simbolo) => ICONOS_MENU[id]
  ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS_MENU[id]}</svg>`
  : esc(simbolo || '•');

const DIAS = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];

const estado = {
  perfil: null,
  ajustes: {},
  seccion: 'inicio',
  anio: new Date().getFullYear(),
  mes: new Date().getMonth() + 1,
  cal: { anio: new Date().getFullYear(), mes: new Date().getMonth() + 1 },
  limpiezas: [],
};

/* ------------------------------------------------------------ utilidades */
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const fechaISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/* Selector de fecha propio de la web (reemplaza el calendario del navegador).
   El valor queda en un input oculto en formato AAAA-MM-DD; al cambiar se dispara su "change". */
function selectorFecha(input, { min, max } = {}) {
  const caja = document.createElement('div');
  caja.className = 'sel-fecha';
  input.type = 'hidden';
  input.after(caja);
  caja.innerHTML = `<button type="button" class="sel-fecha-btn" aria-haspopup="dialog" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>
      <span class="sel-fecha-txt"></span><i aria-hidden="true">▾</i></button>
    <div class="sel-fecha-pop" role="dialog" aria-label="Elegir fecha" hidden></div>`;
  const btn = caja.firstElementChild, pop = caja.lastElementChild, txt = $('.sel-fecha-txt', caja);
  const aFecha = iso => new Date(iso + 'T00:00:00');
  let vista = aFecha(input.value || max || fechaISO(new Date()));
  vista.setDate(1);
  const mostrar = () => {
    txt.textContent = input.value ? aFecha(input.value).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase()) : 'Elegir fecha';
  };
  const mesISO = d => fechaISO(d).slice(0, 7);
  const pintar = () => {
    const a = vista.getFullYear(), m = vista.getMonth(), hoy = fechaISO(new Date());
    const hueco = (new Date(a, m, 1).getDay() + 6) % 7, dias = new Date(a, m + 1, 0).getDate();
    const puedeAnt = !min || mesISO(new Date(a, m, 0)) >= min.slice(0, 7), puedeSig = !max || mesISO(new Date(a, m + 1, 1)) <= max.slice(0, 7);
    let celdas = '<span></span>'.repeat(hueco);
    for (let d = 1; d <= dias; d++) {
      const iso = `${a}-${pad(m + 1)}-${pad(d)}`, fuera = (min && iso < min) || (max && iso > max);
      celdas += `<button type="button" data-dia="${iso}" ${fuera ? 'disabled' : ''} class="${iso === input.value ? 'elegido' : ''} ${iso === hoy ? 'hoy' : ''}">${d}</button>`;
    }
    pop.innerHTML = `<div class="sel-fecha-cab">
        <button type="button" data-mes="-1" aria-label="Mes anterior" ${puedeAnt ? '' : 'disabled'}>‹</button>
        <strong>${MESES[m]} ${a}</strong>
        <button type="button" data-mes="1" aria-label="Mes siguiente" ${puedeSig ? '' : 'disabled'}>›</button></div>
      <div class="sel-fecha-sem">${DIAS.map(d => `<span>${d.slice(0, 2)}</span>`).join('')}</div>
      <div class="sel-fecha-dias">${celdas}</div>`;
  };
  const abrir = si => {
    pop.hidden = !si; btn.setAttribute('aria-expanded', si);
    if (si) { vista = aFecha(input.value || max || fechaISO(new Date())); vista.setDate(1); pintar(); }
  };
  btn.onclick = () => abrir(pop.hidden);
  pop.onclick = ev => {
    const mv = ev.target.closest('[data-mes]');
    if (mv) { vista.setMonth(vista.getMonth() + +mv.dataset.mes); return pintar(); }
    const d = ev.target.closest('[data-dia]'); if (!d || d.disabled) return;
    input.value = d.dataset.dia; mostrar(); abrir(false); btn.focus();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change'));
  };
  const fuera = ev => { if (!pop.hidden && !caja.contains(ev.target)) abrir(false); };
  document.addEventListener('pointerdown', fuera);
  caja.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !pop.hidden) { ev.stopPropagation(); abrir(false); btn.focus(); } });
  estado.limpiezas.push(() => document.removeEventListener('pointerdown', fuera));
  mostrar();
  return { refrescar: mostrar, abrir: () => abrir(true) };
}
const esAdmin = () => (estado.perfil?.rango ?? 0) >= RANGO_ADMIN;
const miRango = () => estado.perfil?.rango ?? 0;
// Habilitación de herramientas: bloqueada para todos menos Mariscal y Administrador Web
const herramientaBloqueada = id => !!estado.bloqueadas?.has(id);
const sinPermisoBloqueada = id => herramientaBloqueada(id) && miRango() < RANGO_USA_BLOQUEADAS;
async function cargarBloqueadas() {
  try { estado.bloqueadas = new Set((await api.listarBloqueadas()).map(x => x.id)); }
  catch (e) { estado.bloqueadas = estado.bloqueadas || new Set(); fallo(e); }
}
const CANDADO = '<svg class="menu-candado" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const soyElite = () => !!ELITES[estado.miembro?.elite];
// Planillas de actividad: solo el Administrador Web las edita a mano (se llenan con lo que se registra). El resto de las secciones, comandante en adelante
const puedeEditarSeccion = id => esAdmin() || (!CATEGORIAS[id] && miRango() >= 6);
const puedeEditar = () => puedeEditarSeccion(estado.seccion);
// Qué actividades puede registrar cada rango (la base controla lo mismo en registrar_actividad)
function puedeTipoActividad(tipo, enBU) {
  const r = miRango();
  if (r < 2) return false;
  if (r >= 6) return true;
  switch (tipo) {
    case 'ent_esp': case 'try_esp': return soyElite();
    case 'ent_21': case 'rol_pj': case 'minirol': case 'try_21': return r >= 3;
    case 'ent_bu': return r >= 3 && enBU;
    case 'try_bu': return r >= 4;
    default: return false;
  }
}
// Qué actividades puede reclamar cada rango en el calendario
function puedeTipoEvento(nombre, enBU) {
  const r = miRango();
  if (r < 2) return false;
  if (r >= 6) return true;
  switch (nombre) {
    case 'Capacitación élite': return soyElite();
    case 'Entrenamiento 21': case 'Rol de PJ': case 'Mini rol': return r >= 3;
    case 'Entrenamiento BU': return r >= 4 || (r >= 3 && enBU);
    case 'Try Blackout Unit': case 'Misión': return r >= 4;
    default: return false;   // Reunión: comandante en adelante
  }
}
// Perfiles ajenos: oficial en adelante ve a élites, suboficiales y de ahí para abajo; comandante en adelante, a todos
const puedeVerPerfil = m => !!m && (m.id === estado.perfil.miembro_id || esAdmin() || miRango() >= 6
  || (miRango() >= 4 && !['oficiales', 'comandantes'].includes(m.categoria)));
const nombreRango = r => RANGOS[r] || `Rango ${r}`;
const colorTipo = t => (TIPOS_EVENTO.find(x => x.nombre === t) || { color: '#64748b' }).color;
// Cuándo termina una actividad del calendario: a su hora de fin (si es menor que la de inicio, al día siguiente);
// si no tiene hora de fin, al final del día. Las que ya terminaron no se muestran en el calendario.
function finEv(e) {
  const fin = /^\d{1,2}:\d{2}$/.test(e.hora_fin || '') ? e.hora_fin.padStart(5, '0') : '23:59';
  const d = new Date(`${e.fecha}T${fin}`);
  if (e.hora_fin && e.hora && fin <= String(e.hora).padStart(5, '0')) d.setDate(d.getDate() + 1);
  return d;
}
const terminoEv = e => finEv(e) < new Date();
// Rango [inicio, fin) de una actividad; si no tiene hora de fin se toma como de 2 horas (igual que la base)
function rangoEv(fecha, hora, horaFin) {
  if (!/^\d{1,2}:\d{2}/.test(hora || '')) return null;
  const ini = new Date(`${fecha}T${hora.slice(0, 5).padStart(5, '0')}`);
  let fin;
  if (/^\d{1,2}:\d{2}$/.test(horaFin || '')) { fin = new Date(`${fecha}T${horaFin.padStart(5, '0')}`); if (fin <= ini) fin.setDate(fin.getDate() + 1); }
  else fin = new Date(ini.getTime() + 2 * 3600e3);
  return [ini, fin];
}
const MAX_HORAS_EVENTO = 2;
const horarioEv = e => e.hora ? e.hora + (e.hora_fin ? ' a ' + e.hora_fin : '') : '';
const textoTipo = t => TIPOS_EVENTO.find(x => x.nombre === t)?.texto || '#fff';
// Nombre del tipo con la especialidad entre paréntesis, ej.: "Capacitación élite (Asalto)"
const nombreTipoEv = e => (e.tipo || 'Actividad') + (e.especialidad && ESPECIALIDADES_CAP[e.especialidad] ? ` (${ESPECIALIDADES_CAP[e.especialidad]})` : '');
const numero = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const formatoNum = n => Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');

function aviso(texto, tipo = '') {
  const el = document.createElement('div');
  el.className = 'aviso ' + tipo;
  el.textContent = texto;
  $('#avisos').appendChild(el);
  setTimeout(() => el.remove(), tipo === 'error' ? 5000 : 2600);
}
const fallo = e => { console.error(e); aviso(e.message || String(e), 'error'); };

function abrirModal(titulo, html, alMontar) {
  $('#modal-titulo').textContent = titulo;
  $('#modal-cuerpo').innerHTML = html;
  $('#modal-fondo').hidden = false;
  alMontar && alMontar($('#modal-cuerpo'));
  const primero = $('#modal-cuerpo input, #modal-cuerpo select, #modal-cuerpo textarea');
  primero && primero.focus();
}
function cerrarModal() { $('#modal-fondo').hidden = true; $('#modal-cuerpo').innerHTML = ''; $('#modal-fondo .modal').classList.remove('modal-config', 'modal-anuncio'); }

function confirmar(titulo, mensaje, textoBoton = 'Confirmar') {
  return new Promise(resolver => {
    abrirModal(titulo, `<p style="margin:0 0 18px;line-height:1.5">${esc(mensaje)}</p>
      <div class="modal-pie"><button class="btn" data-no>Cancelar</button><button class="btn primario" data-si>${esc(textoBoton)}</button></div>`,
      c => {
        $('[data-no]', c).onclick = () => { cerrarModal(); resolver(false); };
        $('[data-si]', c).onclick = () => { cerrarModal(); resolver(true); };
      });
  });
}

function descargar(nombre, contenido, tipo = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob(['﻿' + contenido], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const celdaCSV = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

/* ------------------------------------------------------------ acceso */
let modoAcceso = 'entrar';

function mostrarAcceso() {
  $('#app').hidden = true;
  $('#pantalla-espera').hidden = true;
  $('#pantalla-acceso').hidden = false;
}

/* ------------------------------------------------------------ cuenta pendiente de aprobación */
let limpiarEspera = null;
function mostrarEspera(perfil) {
  estado.perfil = null;
  $('#app').hidden = true;
  $('#pantalla-acceso').hidden = true;
  $('#pantalla-espera').hidden = false;
  const baja = perfil.estado === 'suspendida';
  const rechazada = perfil.estado === 'rechazada';
  const discord = !baja && !rechazada && perfil.sinDiscord;
  const datos = !baja && !discord && (perfil.estado === 'datos' || corrigiendoDatos);
  $('#espera-icono').textContent = rechazada || baja ? '✕' : discord ? '🔗' : datos ? '✎' : '⏳';
  $('#espera-titulo').textContent = baja ? 'Tu cuenta está suspendida' : rechazada ? 'Cuenta no aprobada'
    : discord ? 'Vinculá tu Discord' : datos ? 'Completá tus datos de la legión' : 'Cuenta pendiente de aprobación';
  $('#espera-texto').textContent = discord ? 'Para pedir acceso al panel, primero vinculá tu cuenta de Discord: así un administrador puede confirmar quién sos.'
    : baja
    ? 'El Administrador Web suspendió tu cuenta, así que por ahora no podés entrar al panel. Si creés que es un error, hablá con el Administrador Web.'
    : rechazada
    ? 'Un administrador no aprobó esta cuenta. Si creés que es un error, hablá con un administrador de la legión.'
    : datos ? 'Antes de pedir acceso al panel, declará tus datos in-game. Con esto un administrador te identifica y aprueba tu cuenta.'
    : 'Tus datos se enviaron. Un administrador tiene que aprobar tu cuenta y vincularla con tu nombre en la legión antes de que puedas entrar al panel. Esta pantalla se actualiza sola cuando te aprueben.';
  $('#espera-cuenta').textContent = [perfil.nombre, perfil.discord_usuario ? '@' + perfil.discord_usuario : ''].filter(Boolean).join(' · ');
  $('#espera-discord').hidden = !discord;
  $('#btn-vincular-discord').onclick = async ev => {
    ev.currentTarget.disabled = true;
    try { await api.vincularDiscord(); } catch (e) { fallo(e); ev.currentTarget.disabled = false; }
  };
  const f = $('#form-datos');
  f.hidden = !datos;
  $('#btn-espera-comprobar').hidden = datos || discord;
  $('#btn-espera-corregir').hidden = datos || discord || perfil.estado !== 'pendiente';
  $('#decl-resumen').hidden = datos || discord || rechazada || !perfil.decl_clon;
  if (!$('#decl-resumen').hidden) $('#decl-resumen').innerHTML = `
    <div><span class="dato-etiqueta">Rango</span><div>${esc(perfil.decl_grado)}</div></div>
    <div><span class="dato-etiqueta">Clon</span><div>${esc(perfil.decl_clon)}</div></div>
    <div><span class="dato-etiqueta">Jedi</span><div>${esc(perfil.decl_jedi || '—')}</div></div>
    <div><span class="dato-etiqueta">Steam ID</span><div class="mono">${esc(perfil.decl_steam || '—')}</div></div>
    <div><span class="dato-etiqueta">Discord</span><div>${perfil.discord_id ? chipDiscord(perfil) : `<span class="mono">${esc(perfil.decl_discord)}</span>`}</div></div>`;
  if (datos) {
    f.grado.innerHTML = '<option value="">— Elegí tu rango —</option>' + [...RANGOS_LEGION].reverse().map(g => `<option>${esc(g)}</option>`).join('');
    f.grado.value = perfil.decl_grado || ''; f.clon.value = perfil.decl_clon || perfil.nombre || '';
    f.jedi.value = perfil.decl_jedi || ''; f.steam.value = perfil.decl_steam || ''; $('#datos-discord').innerHTML = chipDiscord(perfil);
    $('#datos-error').hidden = true;
    f.onsubmit = async ev => {
      ev.preventDefault();
      const d = { grado: f.grado.value, clon: f.clon.value.trim(), jedi: f.jedi.value.trim(), steam: f.steam.value.trim().toUpperCase() };
      if (!steamA64(d.steam) && !/^7656119\d{10}$/.test(d.steam)) { $('#datos-error').textContent = 'El Steam ID no es válido. Poné el STEAM_0:X:XXXXX o el SteamID64 (7656119…).'; $('#datos-error').hidden = false; return; }
      $('#btn-datos').disabled = true;
      try { await api.completarDatosCuenta(d); corrigiendoDatos = false; aviso('Datos enviados. Ahora falta que un administrador apruebe tu cuenta.'); await comprobarEspera(false); }
      catch (e) { $('#datos-error').textContent = e.message; $('#datos-error').hidden = false; }
      finally { $('#btn-datos').disabled = false; }
    };
  }
  if (limpiarEspera) { try { limpiarEspera(); } catch {} limpiarEspera = null; }
  if (perfil.estado === 'pendiente' && !MODO_DEMO) limpiarEspera = api.suscribir('perfiles', () => comprobarEspera(false));
}
let corrigiendoDatos = false;
async function comprobarEspera(conAviso = true) {
  try {
    const p = await api.sesionActual();
    if (!p) return mostrarAcceso();
    if (p.sinDiscord || (p.estado && p.estado !== 'aprobada')) { mostrarEspera(p); if (conAviso && p.estado === 'pendiente') aviso('Tu cuenta todavía no fue aprobada.'); return; }
    if (limpiarEspera) { try { limpiarEspera(); } catch {} limpiarEspera = null; }
    $('#pantalla-espera').hidden = true;
    await entrarApp(p);
  } catch (e) { fallo(e); }
}

function iniciarAcceso() {
  // Pestañas de Discord: Iniciar sesión / Registrarse (las dos entran con Discord; si es la primera vez se crea la cuenta)
  $$('[data-dmodo]').forEach(b => b.onclick = () => {
    $$('[data-dmodo]').forEach(x => x.classList.toggle('activa', x === b));
    $$('[data-dpanel]').forEach(x => { x.hidden = x.dataset.dpanel !== b.dataset.dmodo; });
  });
  $$('.pestana[data-modo]').forEach(b => b.onclick = () => {
    modoAcceso = b.dataset.modo;
    $$('.pestana[data-modo]').forEach(x => x.classList.toggle('activa', x === b));
    $$('[data-solo="registrar"]').forEach(x => x.hidden = modoAcceso !== 'registrar');
    $('#btn-acceso').textContent = modoAcceso === 'registrar' ? 'Crear cuenta' : 'Entrar';
    $('[name=pass]').autocomplete = modoAcceso === 'registrar' ? 'new-password' : 'current-password';
    $('#acceso-error').hidden = true; $('#acceso-info').hidden = true;
  });

  // Solo en modo demo (cuentas locales de prueba): en el panel real se entra únicamente con Discord
  $('#form-acceso').onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target, btn = $('#btn-acceso');
    const email = f.email.value.trim(), pass = f.pass.value, nombre = f.nombre.value.trim();
    $('#acceso-error').hidden = true; $('#acceso-info').hidden = true;
    if (modoAcceso === 'registrar' && !nombre) return mostrarErrorAcceso('Poné tu nombre.');
    btn.disabled = true;
    try {
      const perfil = modoAcceso === 'registrar' ? await api.registrar(email, pass, nombre) : await api.entrar(email, pass);
      if (perfil) { f.reset(); await entrarApp(perfil); }
    } catch (e) { mostrarErrorAcceso(e.message); }
    finally { btn.disabled = false; }
  };
  $$('.btn-entrar-discord').forEach(b => b.onclick = async ev => {
    const btn = ev.currentTarget; btn.disabled = true;
    try { await api.entrarConDiscord(); } catch (e) { fallo(e); btn.disabled = false; }
  });
}
/* Discord verificado: foto, nombre y usuario (lo que devolvió Discord, no lo que escribió la persona) */
function chipDiscord(p, conId = false) {
  if (!p.discord_id) return '<span class="tenue">Sin Discord vinculado</span>';
  const foto = /^https:\/\/cdn\.discordapp\.com\/[^'"\s<>]+$/.test(p.discord_avatar || '') ? `<img src="${esc(p.discord_avatar)}" alt="">` : '';
  return `<span class="chip-discord" title="Discord ID ${esc(p.discord_id)}">${foto}<span><strong>${esc(p.discord_nombre || p.discord_usuario)}</strong>`
    + `<small>@${esc(p.discord_usuario)}${conId ? ` · <span class="mono">${esc(p.discord_id)}</span>` : ''}</small></span><b class="chip-discord-ok">✓ Verificado</b></span>`;
}
// Al volver de Discord con un error (canceló, o ese Discord ya es de otra cuenta), se avisa y se limpia la dirección
function errorDeDiscord() {
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.replace(/^#\/?/, ''));
  const m = q.get('error_description') || h.get('error_description') || q.get('error') || h.get('error');
  if (!m) return;
  history.replaceState(null, '', location.pathname);
  const t = decodeURIComponent(m.replace(/\+/g, ' '));
  aviso(/already linked|already exists|already registered/i.test(t) ? 'Ese Discord ya está vinculado a otra cuenta del panel.'
    : /access_denied|denied|cancel/i.test(t) ? 'No se autorizó en Discord. Probá de nuevo.'
    : /manual linking/i.test(t) ? 'Vincular Discord todavía no está habilitado. Avisale al Administrador Web.'
    : 'No se pudo conectar con Discord: ' + t, 'error');
}

function mostrarErrorAcceso(m) { $('#acceso-error').textContent = m; $('#acceso-error').hidden = false; }

/* ------------------------------------------------------------ app */
async function entrarApp(perfil) {
  if (perfil.sinDiscord || (perfil.estado && perfil.estado !== 'aprobada')) return mostrarEspera(perfil);
  estado.perfil = perfil;
  try { estado.ajustes = await api.obtenerAjustes(); } catch (e) { fallo(e); }
  await cargarBloqueadas();
  $('#pantalla-acceso').hidden = true;
  $('#app').hidden = false;
  $('#usuario-nombre').textContent = perfil.nombre;
  $('#usuario-rango').textContent = nombreRango(perfil.rango);
  $('#usuario-avatar').textContent = (perfil.nombre || '?').trim().charAt(0).toUpperCase();
  estado.miembro = null;
  if (perfil.miembro_id) {
    try {
      const m = (await api.listarMiembros()).find(x => x.id === perfil.miembro_id);
      if (m) { estado.miembro = m; $('#usuario-rango').textContent = `${nombreRango(perfil.rango)} · ${m.grado} ${m.nombre}`; pintarAvatarUsuario(m); }
    } catch {}
  }
  iniciarReloj();
  iniciarNotificaciones();
  pintarMenu();
  navegar();
  actualizarPendientes();
  if ((esAdmin() || miRango() >= 7) && !estado.subPendientes && !MODO_DEMO) estado.subPendientes = api.suscribir('perfiles', () => actualizarPendientes());
  // Si un Mariscal o el Administrador Web bloquea o desbloquea algo, el menú se actualiza al momento
  if (!estado.subBloqueadas) estado.subBloqueadas = api.suscribir('herramientas_bloqueadas', async () => {
    const antes = sinPermisoBloqueada(estado.seccion);
    await cargarBloqueadas(); if (!estado.perfil) return;
    pintarMenu();
    $$('.menu-item').forEach(a => a.classList.toggle('activo', a.dataset.id === (SECCIONES.find(s => s.id === estado.seccion)?.padre || estado.seccion)));
    if (antes !== sinPermisoBloqueada(estado.seccion)) navegar();
  });
}

async function actualizarPendientes() {
  if (!esAdmin() && miRango() < 7) return;
  try {
    const n = (await api.listarPerfiles()).filter(p => p.estado === 'pendiente').length;
    const a = $('.menu-item[data-id="admin"]');
    if (!a) return;
    a.querySelector('.menu-contador')?.remove();
    if (n) a.insertAdjacentHTML('beforeend', `<span class="menu-contador" title="${n} cuenta${n === 1 ? '' : 's'} pendiente${n === 1 ? '' : 's'} de aprobación">${n}</span>`);
  } catch {}
}

// Hora de Argentina en la barra de arriba. Se toma la hora del servidor (no la de la compu, que puede estar mal)
// y se corrige la diferencia; se vuelve a sincronizar cada 10 minutos.
let relojArg = null, desfaseReloj = 0;
async function sincronizarReloj() {
  try {
    const t0 = Date.now(), srv = await api.horaServidor(), t1 = Date.now();
    if (t1 - t0 < 5000) desfaseReloj = srv - (t0 + t1) / 2;   // se descuenta la mitad del viaje de ida y vuelta
  } catch {}
}
const ahoraReal = () => new Date(Date.now() + desfaseReloj);
// Rango y categoría de un miembro en una fecha: un cambio de rango rige desde el mes siguiente (historial_rangos)
function miembroEnFecha(m, historial, fechaISO) {
  let h = null;
  for (const x of historial) if (x.miembro_id === m.id && x.desde <= fechaISO && (!h || x.desde > h.desde)) h = x;
  return h && (h.categoria !== m.categoria || h.grado !== m.grado) ? { ...m, categoria: h.categoria, grado: h.grado || m.grado } : m;
}
function iniciarReloj() {
  const el = $('#reloj-arg'); if (!el || relojArg) return;
  const fmt = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const pintar = () => { el.innerHTML = `<span class="reloj-hora">${fmt.format(ahoraReal())}</span><span class="reloj-zona">ARG</span>`; };
  pintar(); relojArg = setInterval(pintar, 1000);
  sincronizarReloj().then(pintar); setInterval(sincronizarReloj, 10 * 60e3);
}

function seccionesVisibles() {
  return SECCIONES.filter(s => !s.oculta && estado.perfil.rango >= s.rangoMinimo);
}

function pintarMenu() {
  let html = '', grupo = null;
  for (const s of seccionesVisibles().filter(s => s.enMenu !== false)) {
    if (s.grupo !== grupo) { grupo = s.grupo; if (grupo) html += `<div class="menu-grupo">${esc(grupo)}</div>`; }
    const hab = SECCIONES_HABILITADAS.includes(s.id), bloq = herramientaBloqueada(s.id);
    const titulo = bloq ? (miRango() >= RANGO_USA_BLOQUEADAS ? 'Bloqueada: solo la pueden usar Mariscales y el Administrador Web' : 'Herramienta bloqueada') : hab ? 'Ya se puede usar' : '';
    html += `<a class="menu-item${hab ? ' habilitada' : ''}${bloq ? ' bloqueada' : ''}" href="#/${s.id}" data-id="${s.id}"${titulo ? ` title="${titulo}"` : ''}><span class="menu-icono">${iconoMenu(s.id, s.icono)}</span>${esc(s.titulo)}${bloq ? CANDADO : ''}</a>`;
  }
  $('#menu').innerHTML = html;
}

function navegar() {
  if (!estado.perfil) return;
  const [id, consulta] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('?');
  estado.params = new URLSearchParams(consulta || '');
  const sec = seccionesVisibles().find(s => s.id === id) || seccionesVisibles()[0];
  if (!sec) {
    $('#titulo-seccion').textContent = 'Sin acceso';
    $('#contenido').innerHTML = `<div class="sin-acceso tarjeta"><h2>Sin acceso al panel</h2>
      <p>El panel de control es para élites y para sargentos en adelante. Tu cuenta (${esc(nombreRango(miRango()))}) todavía no tiene acceso.</p>
      <p class="tenue">Si ascendiste o te asignaron una élite, pedile a un administrador que actualice tu cuenta. Para salir, usá el botón de abajo a la izquierda.</p></div>`;
    return;
  }
  estado.seccion = sec.id;
  estado.limpiezas.forEach(f => { try { f(); } catch {} });
  estado.limpiezas = [];
  $$('.menu-item').forEach(a => a.classList.toggle('activo', a.dataset.id === (sec.padre || sec.id)));
  $('#titulo-seccion').textContent = sec.titulo;
  document.title = `${sec.titulo} · ${NOMBRE_SITIO}`;
  $('#app').classList.remove('menu-abierto');
  if (sinPermisoBloqueada(sec.id)) {
    $('#btn-ordenar').hidden = true;
    $('#contenido').innerHTML = `<div class="vista"><div class="sin-acceso tarjeta herr-bloqueada">${CANDADO}<h2>Herramienta bloqueada</h2>
      <p>${esc(sec.titulo)} todavía no está habilitada para su uso.</p>
      <p class="tenue">Cuando la Comandancia la habilite, vas a poder entrar desde el menú.</p></div></div>`;
    return;
  }
  const ordenable = esAdmin() && SECCIONES_ORDENABLES.includes(sec.id);
  $('#btn-ordenar').hidden = !ordenable;
  document.body.classList.toggle('ordenando', ordenable && estado.ordenando);
  $('#btn-ordenar').classList.toggle('activo', !!estado.ordenando);
  // Cada página se dibuja en su propio contenedor. Si se cambia de página antes de que termine de cargar,
  // la anterior queda dibujando en un contenedor que ya no está en pantalla y no pisa a la nueva.
  const zona = $('#contenido');
  const cont = document.createElement('div');
  cont.className = 'vista';
  cont.innerHTML = '<div class="vacio">Cargando…</div>';
  zona.replaceChildren(cont);
  zona.scrollTop = 0;

  const vistas = { inicio: vistaInicio, actividad: vistaActividad, perfil: vistaPerfil, reglamento: vistaReglamento, calendario: vistaCalendario, miembros: vistaMiembros, usuarios: c => vistaPanelAdmin(c, 'usuarios'), admin: c => vistaPanelAdmin(c), foro: vistaForo, inactividad: vistaInactividad, inactividades: vistaInactividadesCmd, ascensos: vistaAscensos, revision: vistaRevision, nombres: vistaNombres, escalafon: vistaEscalafon, anuncios: vistaAnuncios, debrief: vistaDebrief, anuncios_cmd: vistaAnunciosCmd, logs: c => vistaPanelAdmin(c, 'logs'), herramientas: c => vistaPanelAdmin(c, 'herramientas') };
  const vista = CATEGORIAS[sec.id] ? () => vistaRegistro(sec.id, cont) : vistas[sec.id];
  Promise.resolve(vista(cont)).catch(e => {
    if (!cont.isConnected) return;   // era una página que ya se dejó: su error no importa
    cont.innerHTML = `<div class="vacio">No se pudo cargar: ${esc(e.message)}</div>`; fallo(e);
  });
}
// Registra algo para deshacer al salir de la página (suscripciones, relojes). Si la página ya se dejó, se deshace en el momento.
function alSalir(cont, fn) {
  if (cont.isConnected) estado.limpiezas.push(fn);
  else { try { fn(); } catch {} }
}
