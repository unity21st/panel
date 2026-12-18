/* Panel de control 21st — Perfil de un miembro y configuración de la cuenta */

/* ============================================================ PERFIL DE UN MIEMBRO */
const MINUTOS_ANULAR = 10;
const TXT_SIN_PERMISO_PERFIL = 'No posees los permisos suficientes para acceder a este perfil.';

// Links a perfiles sin permiso: ni siquiera se entra, solo sale el aviso.
// Se usa una lista liviana de miembros (id y categoría) que se actualiza cada 5 minutos.
let cachePermisoPerfil = null, cachePermisoPerfilEn = 0;
function personasParaPermiso() {
  if (!cachePermisoPerfil || Date.now() - cachePermisoPerfilEn > 5 * 60e3) {
    cachePermisoPerfilEn = Date.now();
    cachePermisoPerfil = api.listarPersonas().then(ps => new Map(ps.map(p => [p.id, p]))).catch(e => { cachePermisoPerfil = null; throw e; });
  }
  return cachePermisoPerfil;
}
document.addEventListener('click', async ev => {
  const a = ev.target.closest?.('a[href^="#/perfil?"]');
  if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0 || !estado.perfil) return;
  if (esAdmin() || miRango() >= 6) return;   // Comandancia ve todos los perfiles
  const id = +new URLSearchParams(a.getAttribute('href').split('?')[1]).get('id');
  if (!id || id === estado.perfil.miembro_id) return;
  ev.preventDefault();
  let m;
  try { m = (await personasParaPermiso()).get(id); } catch { m = null; }
  if (m && !puedeVerPerfil(m)) return aviso(TXT_SIN_PERMISO_PERFIL, 'error');
  location.hash = a.getAttribute('href');
}, true);
// Al pasar el mouse por un link a un perfil ya se trae la lista, así el clic responde al instante
document.addEventListener('pointerover', ev => {
  if (estado.perfil && !esAdmin() && miRango() < 6 && ev.target.closest?.('a[href^="#/perfil?"]')) personasParaPermiso().catch(() => {});
});
// Lo único que cuenta como actividad en el total de Revisión de actividad (las trys de 21st y de especialización no)
const TIPOS_QUE_COMPUTAN = ['try_bu', 'ent_bu', 'ent_21', 'ent_esp', 'rol_pj', 'minirol'];   // igual que en la función anular_actividad de la base
// Resumen mensual del perfil, en dos paneles. Cada número suma estas columnas de las planillas del mes.
// "maximo": la misma actividad se anota en dos planillas (por ejemplo Oficiales y BU, u Oficiales y Élites); se cuenta una sola vez.
// "si": cuándo se muestra el ítem (recibe el contexto del mes y su total).
const OFI_SUB = cols => ({ oficiales: cols, suboficiales: cols });
const CON_BU = (x, n) => x.bu || n > 0;
const GRUPOS_PERFIL = [
  { id: 'actividad', titulo: 'Actividad del mes', ayuda: 'Como realizador. Esto es lo que suma a la actividad total.', total: 'Actividad total', items: [
    { titulo: 'Entrenamientos 21st', color: '#c026d3', cols: { ...OFI_SUB(['ents_21']), cabos: ['ents'], soldados: ['ents'] } },
    { titulo: 'Capacitaciones', color: '#38bdf8', cols: { bu: ['cap_ent'], cabos: ['caps'], soldados: ['caps'] },
      maximo: [OFI_SUB(['ents_esp']), { elites: ['n_cap'] }] },
    { titulo: 'Roles de PJ', color: '#e879f9', cols: { ...OFI_SUB(['roles_pj']), cabos: ['roles_pj'], soldados: ['roles_pj'] } },
    { titulo: 'Miniroles', color: '#facc15', cols: OFI_SUB(['minirol']) },
    { titulo: 'Organización Try BU', color: '#7c3aed', maximo: [{ oficiales: ['try_bu'] }, { bu: ['try_org'] }], si: (x, n) => x.cats.has('oficiales') || CON_BU(x, n) },
    { titulo: 'Entrenamientos BU', color: '#a78bfa', maximo: [OFI_SUB(['ents_bu']), { bu: ['ent_bu_ent'] }], si: (x, n) => x.cats.has('oficiales') || x.cats.has('suboficiales') || CON_BU(x, n) },
  ] },
  { id: 'extra', titulo: 'Actividad extra', ayuda: 'No suma a la actividad total.', items: [
    { titulo: 'Trys de la legión', color: '#94a3b8', cols: OFI_SUB(['try_21']) },
    { titulo: 'Trys de especialización', color: '#38bdf8', maximo: [OFI_SUB(['try_esp']), { elites: ['n_trys'] }], si: (x, n) => x.elite || x.cmd || n > 0 },
    { titulo: 'Misiones', color: '#facc15', cols: { bu: ['misiones'], elites: ['misiones'] }, si: (x, n) => x.bu || x.elite || n > 0 },
    { titulo: 'Participación en ent. BU', color: '#a78bfa', cols: { bu: ['ent_bu_part'] }, si: CON_BU },
    { titulo: 'Ayudas en Try BU', color: '#7c3aed', cols: { bu: ['try_ayuda'] }, si: CON_BU },
  ] },
];
// "2 años y 3 meses" desde el ingreso
function antiguedad(desde) {
  const h = new Date();
  let meses = (h.getFullYear() - desde.getFullYear()) * 12 + h.getMonth() - desde.getMonth() - (h.getDate() < desde.getDate() ? 1 : 0);
  if (meses < 1) return 'menos de un mes';
  const a = Math.floor(meses / 12); meses %= 12;
  return [a ? plural(a, 'año', 'años') : '', meses ? plural(meses, 'mes', 'meses') : ''].filter(Boolean).join(' y ');
}

/* Configuración de la propia cuenta: modelo del escalafón, datos de la cuenta y seguridad */
function abrirConfigPerfil(m) {
  const p = estado.perfil;
  const fila = (t, v) => `<div class="config-fila"><span>${t}</span><strong>${v}</strong></div>`;
  abrirModal('Configuración', `
    <div class="config-pestanas" role="tablist">
      <button type="button" role="tab" class="activa" data-pest="modelo">Modelo</button>
      <button type="button" role="tab" data-pest="cuenta">Cuenta</button>
      <button type="button" role="tab" data-pest="seguridad">Seguridad</button>
    </div>
    <section class="config-panel" data-panel="modelo">
      <p class="config-ayuda">Elegí el retrato que se ve en el Escalafón, en tu perfil y en el menú.</p>
      <div class="modelo-opciones" id="modelo-opciones" data-listo="1"></div>
    </section>
    <section class="config-panel" data-panel="cuenta" hidden>
      ${fila('Discord', chipDiscord(p))}
      ${fila('Usuario', esc(p.nombre || ''))}
      ${fila('Rango en la web', esc(nombreRango(p.rango)))}
      ${fila('Miembro vinculado', `${esc(m.grado)} ${esc(m.nombre)}`)}
      ${p.creado_en ? fila('Cuenta creada', new Date(p.creado_en).toLocaleDateString('es-AR')) : ''}
      <p class="config-ayuda">Para cambiar el Discord o el miembro vinculado, pedíselo a un administrador.</p>
    </section>
    <section class="config-panel" data-panel="seguridad" hidden>
      <div class="config-bloque">
        <h4>Sesiones abiertas</h4>
        <p class="config-ayuda">Cierra tu sesión en todas las computadoras y celulares donde entraste, incluida esta. Útil si entraste desde una PC que no es tuya.</p>
        <button type="button" class="btn peligro" id="btn-salir-todos">Cerrar sesión en todos lados</button>
      </div>
    </section>`, c => {
    c.closest('.modal').classList.add('modal-config');
    pintarOpcionesModelo(m);
    c.querySelector('.config-pestanas').onclick = ev => {
      const b = ev.target.closest('[data-pest]'); if (!b) return;
      $$('[data-pest]', c).forEach(x => x.classList.toggle('activa', x === b));
      $$('[data-panel]', c).forEach(x => { x.hidden = x.dataset.panel !== b.dataset.pest; });
    };
    $('#btn-salir-todos', c).onclick = async () => {
      if (!await confirmar('Cerrar sesión en todos lados', 'Se va a cerrar tu sesión en todos los dispositivos, incluido este. Después tenés que volver a entrar con Discord.', 'Cerrar sesión')) return;
      try { await api.salirDeTodos(); } catch {}
      estado.perfil = null; location.hash = ''; mostrarAcceso();
    };
  });
}

async function vistaPerfil(cont) {
  const idParam = estado.params?.get('id');
  const miembroId = idParam ? +idParam : estado.perfil.miembro_id;
  if (!miembroId) {
    cont.innerHTML = `<div class="vacio">Tu cuenta todavía no está vinculada a un miembro de la legión.<br>Pedile a un administrador que la vincule en <strong>Usuarios y rangos</strong>,
      o entrá a <a href="#/miembros">Miembros de la legión</a> y tocá el nombre de alguien para ver su perfil.</div>`;
    return;
  }
  const [miembros, registros, actividades, tipos, perfiles, idsBU] = await Promise.all([
    api.listarPersonas(), api.listarRegistrosMiembro(miembroId), api.listarActividadesMiembro(miembroId),
    api.listarTiposActividad(), esAdmin() ? api.listarPerfiles() : Promise.resolve([]), idsBUActual(),
  ]);
  const porId = new Map(miembros.map(m => [m.id, m]));
  const m = porId.get(miembroId);
  if (!m) { cont.innerHTML = '<div class="vacio">Ese miembro no existe o fue borrado.</div>'; return; }
  if (!puedeVerPerfil(m)) {
    // Solo se llega acá pegando el link a mano: los clics en el panel ya se frenan antes de entrar
    cont.innerHTML = `<div class="sin-acceso tarjeta"><h2>Sin permisos</h2><p>${TXT_SIN_PERMISO_PERFIL}</p>
      <a class="btn" href="#/perfil">Ir a mi perfil</a></div>`;
    return;
  }
  const etiqueta = id => { const x = porId.get(id); return x ? `${x.grado} ${x.nombre}` : `#${id}`; };
  const tipoNombre = id => tipos.find(t => t.id === id)?.nombre || id;
  const cuenta = perfiles.find(p => p.miembro_id === m.id);
  if (!cont.isConnected) return;   // se cambió de página mientras cargaba
  $('#titulo-seccion').textContent = `Perfil · ${m.grado} ${m.nombre}`;
  document.title = `${m.grado} ${m.nombre} · ${NOMBRE_SITIO}`;

  // Agrupar celdas por hoja (registro + mes/período). Los períodos de Soldados/Cabos cuentan en el mes en que empiezan.
  const hojas = new Map();
  for (const r of registros) {
    if (r.valor === null || r.valor === '') continue;   // celdas vacías (por ejemplo, tras anular una actividad)
    const k = `${r.categoria}|${r.anio}|${r.mes}|${r.periodo || ''}`;
    if (!hojas.has(k)) hojas.set(k, { categoria: r.categoria, anio: r.anio, mes: r.mes, periodo: r.periodo || '', vals: {} });
    hojas.get(k).vals[r.columna] = r.valor;
  }
  for (const h of hojas.values()) {
    const cfg = CATEGORIAS[h.categoria];
    h.calc = cfg ? calcularFila(cfg, c => h.vals[c], m) : {};
  }

  const hoy = new Date();
  const sel = { anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 };

  const propio = m.id === estado.perfil.miembro_id;
  const dato = (titulo, valor, extra = '') => valor ? `<div class="perfil-meta-item"><span class="dato-etiqueta">${titulo}</span><strong>${valor}</strong>${extra}</div>` : '';
  const ingreso = m.fecha_ingreso ? new Date(m.fecha_ingreso + 'T00:00:00') : null;
  cont.innerHTML = `
    <section class="perfil-hero tarjeta">
      <div class="perfil-avatar con-retrato ${retratoDe(m, idsBU).tipo}" id="perfil-retrato">${imgRetrato(m, idsBU)}</div>
      <div class="perfil-principal">
        <div class="perfil-sobre">${esc(tituloCat(m.categoria))}${ELITES[m.elite] ? ` · ${esc(ELITES[m.elite])}` : ''}${idsBU.has(m.id) ? ' · Blackout Unit' : ''}</div>
        <h2 class="perfil-nombre">${esc(m.grado)} ${esc(m.nombre)}
          ${tieneIconico(m) ? `<span class="etiqueta admin" title="Nombre icónico">${esc(m.nombre_iconico)}</span>` : ''}
          ${ELITES[m.elite] ? `<span class="etiqueta admin" title="${esc(ELITES[m.elite])}">${esc(m.elite)}</span>` : ''}
          ${idsBU.has(m.id) ? '<span class="etiqueta bu" title="Miembro de la Blackout Unit">BU</span>' : ''}
</h2>
        <div class="perfil-meta">
          ${dato('Discord', m.discord_id ? `<span class="mono">${esc(m.discord_id)}</span>` : '')}
          ${dato('Ingreso', ingreso ? ingreso.toLocaleDateString('es-AR') : '', ingreso ? `<small>${esc(antiguedad(ingreso))}</small>` : '')}
          ${dato(antesDe(m).length === 1 ? 'Nombre anterior' : 'Nombres anteriores', esc(antesDe(m).join(', ')))}
          ${dato('Cuenta vinculada', cuenta && !propio ? esc(cuenta.nombre) : '')}
        </div>
      </div>
      <div class="perfil-acciones">
        ${propio ? `<button class="btn" id="btn-config-perfil"><span aria-hidden="true">⚙</span> Configuración</button>` : ''}
        <a class="btn chico" href="#/miembros">← Miembros</a>
      </div>
    </section>

    <section class="tarjeta perfil-bloque">
      <header class="perfil-bloque-cab">
        <div><h3>Resumen del mes</h3><p class="tenue" id="perfil-requisito"></p></div>
        <div class="perfil-mes">
          <div class="selector-anio">
            <button data-mov="-1" aria-label="Mes anterior">‹</button>
            <span id="txt-mes-perfil" style="min-width:140px"></span>
            <button data-mov="1" aria-label="Mes siguiente">›</button>
          </div>
          <button class="btn chico" id="btn-mes-actual">Mes actual</button>
        </div>
      </header>
      <div class="perfil-grupos" id="perfil-totales"></div>
    </section>

    <section class="tarjeta perfil-bloque">
      <header class="perfil-bloque-cab"><h3 id="titulo-actividades">Actividades registradas</h3><span class="perfil-cuenta" id="cuenta-actividades"></span></header>
      <div class="envoltorio-tabla"><table class="datos tabla-actividades"><thead><tr>
        <th>Fecha</th><th>Actividad</th><th>Rol</th><th data-ancho-min="150" data-sin-cortar>Con</th><th data-ancho-min="150" data-sin-cortar>Cargada por</th><th>Registrada el</th><th>Informe</th>
      </tr></thead><tbody id="perfil-actividades"></tbody></table></div>
    </section>

    <section class="tarjeta perfil-bloque" id="bloque-anuladas" hidden>
      <header class="perfil-bloque-cab"><div><h3 id="titulo-anuladas">Actividades anuladas</h3>
        <p class="tenue">No suman en las tablas. Se muestran solo para control.</p></div></header>
      <div class="envoltorio-tabla"><table class="datos tabla-actividades"><thead><tr>
        <th>Fecha</th><th>Actividad</th><th>Rol</th><th data-ancho-min="150" data-sin-cortar>Con</th><th data-ancho-min="150" data-sin-cortar>Cargada por</th><th>Anulada el</th><th>Informe</th>
      </tr></thead><tbody id="perfil-anuladas"></tbody></table></div>
    </section>`;
  if (propio) $('#btn-config-perfil').onclick = () => abrirConfigPerfil(m);

  // Una fila de actividad. En las anuladas, la penúltima columna muestra cuándo se anuló.
  function filaActividad(a) {
    const otros = a.participantes.filter(id => id !== m.id);
    const cuando = a.anulada ? a.anulada_en : a.creado_en;
    return `<tr>
      <td>${new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR')}${a.hora ? `<span class="sub">${esc(a.hora)}</span>` : ''}</td>
      <td><strong>${esc(tipoNombre(a.tipo))}${a.especializacion ? ` · ${esc(ESPECIALIZACIONES_TRY[a.especializacion] || a.especializacion)}` : ''}</strong>${a.notas ? `<span class="sub" title="${esc(a.notas)}">${esc(a.notas.slice(0, 60))}</span>` : ''}</td>
      <td>${a.autor_miembro === m.id ? 'Organizó' : 'Participó'}</td>
      <td style="white-space:normal;min-width:140px">${otros.length ? otros.map(id => `<a class="link-perfil" href="#/perfil?id=${id}">${esc(etiqueta(id))}</a>`).join(', ') : '<span class="tenue">—</span>'}</td>
      <td>${a.autor_miembro ? `<a class="link-perfil" href="#/perfil?id=${a.autor_miembro}">${esc(etiqueta(a.autor_miembro))}</a>` : '—'}</td>
      <td>${cuando ? new Date(cuando).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</td>
      <td class="acciones"><a class="btn chico" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Abrir en Discord ↗</a>${botonAnular(a)}</td>
    </tr>`;
  }

  // Quien cargó la actividad puede anularla desde su perfil durante los primeros minutos (la base lo vuelve a controlar)
  function minutosParaAnular(a) {
    if (a.anulada || a.autor_perfil !== estado.perfil.id) return 0;
    return Math.max(0, MINUTOS_ANULAR - (Date.now() - new Date(a.creado_en)) / 60000);
  }
  function botonAnular(a) {
    const min = minutosParaAnular(a);
    if (!min) return '';
    const txt = min < 1 ? 'menos de 1 min' : `${Math.ceil(min)} min`;
    return ` <button class="btn chico peligro" data-anular="${a.id}" title="Podés anularla durante ${MINUTOS_ANULAR} minutos desde que la cargaste">Anular (queda${min < 1 || Math.ceil(min) === 1 ? '' : 'n'} ${txt})</button>`;
  }

  function pintar() {
    const nombreMes = `${MESES[sel.mes - 1]} ${sel.anio}`;
    $('#txt-mes-perfil').textContent = nombreMes;
    $('#titulo-actividades').textContent = `Actividades de ${nombreMes}`;
    const delMes = [...hojas.values()].filter(h => h.anio === sel.anio && h.mes === sel.mes);

    // Totales
    const ctx = { cats: new Set(delMes.map(h => h.categoria)), cmd: m.categoria === 'comandantes', elite: !!ELITES[m.elite] || delMes.some(h => h.categoria === 'elites'),
      bu: delMes.some(h => h.categoria === 'bu') || (sel.anio === new Date().getFullYear() && sel.mes === new Date().getMonth() + 1 && idsBU.has(m.id)) };
    const totalDe = t => {
      let total = 0;
      for (const h of delMes) {
        if (t.calc?.[h.categoria]) total += numero(h.calc[t.calc[h.categoria]]);
        for (const c of t.cols?.[h.categoria] || []) total += numero(h.vals[c]);
      }
      if (t.maximo) total += Math.max(...t.maximo.map(g => delMes.reduce((s, h) => s + (g[h.categoria] || []).reduce((x, c) => x + numero(h.vals[c]), 0), 0)));
      return total;
    };
    const stat = (titulo, n, color, clase = '') => `<div class="perfil-stat ${clase} ${n ? '' : 'cero'}" style="--c:${color}">
      <span class="perfil-stat-n">${formatoNum(n)}</span><span class="perfil-stat-t">${esc(titulo)}</span></div>`;
    $('#perfil-totales').innerHTML = GRUPOS_PERFIL.map(g => {
      const items = g.items.map(t => ({ ...t, n: totalDe(t) })).filter(t => !t.si || t.si(ctx, t.n));
      const total = g.total ? stat(g.total, items.reduce((s, t) => s + t.n, 0), 'var(--acento)', 'destacado') : '';
      return `<div class="perfil-grupo perfil-grupo-${g.id}"><div class="perfil-grupo-cab"><h4>${esc(g.titulo)}</h4><small>${esc(g.ayuda)}</small></div>
        <div class="perfil-totales">${total}${items.map(t => stat(t.titulo, t.n, t.color)).join('')}</div></div>`;
    }).join('');

    // Requisito del mes (Oficiales / Suboficiales)
    const principal = delMes.find(h => h.calc?.requisitos);
    $('#perfil-requisito').innerHTML = principal ? `Requisito del mes en ${esc(CATEGORIAS[principal.categoria].titulo)}: <strong>${esc(principal.calc.requisitos)}</strong>` : 'Totales de las tablas del mes.';

    // Actividades del mes con su link
    const delMesActs = actividades.filter(a => +a.fecha.slice(0, 4) === sel.anio && +a.fecha.slice(5, 7) === sel.mes);
    const acts = delMesActs.filter(a => !a.anulada), anuladas = delMesActs.filter(a => a.anulada);
    const hayHistorial = delMes.length > 0;
    $('#bloque-anuladas').hidden = !anuladas.length;
    $('#cuenta-actividades').textContent = acts.length ? plural(acts.length, 'actividad', 'actividades') : '';
    $('#titulo-anuladas').textContent = `Actividades anuladas en ${nombreMes} (${anuladas.length})`;
    $('#perfil-anuladas').innerHTML = anuladas.map(filaActividad).join('');
    $('#perfil-actividades').innerHTML = acts.length ? acts.map(filaActividad).join('') : `<tr><td colspan="7" class="vacio">${hayHistorial
      ? 'Este mes no tiene actividades cargadas desde la página. Los números de arriba vienen del historial de los Excel, que no tiene informes.'
      : 'Sin actividades registradas en este mes.'}</td></tr>`;
  }

  $$('[data-mov]', cont).forEach(b => b.onclick = () => {
    const d = new Date(sel.anio, sel.mes - 1 + +b.dataset.mov, 1);
    sel.anio = d.getFullYear(); sel.mes = d.getMonth() + 1; pintar();
  });
  $('#btn-mes-actual').onclick = () => { sel.anio = hoy.getFullYear(); sel.mes = hoy.getMonth() + 1; pintar(); };
  $('#perfil-actividades').onclick = async ev => {
    const b = ev.target.closest('[data-anular]'); if (!b) return;
    const a = actividades.find(x => x.id == b.dataset.anular);
    if (!await confirmar('Anular actividad', `Se va a anular "${tipoNombre(a.tipo)}" del ${new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR')} y se descuenta de las tablas de ${a.participantes.length} participante${a.participantes.length === 1 ? '' : 's'}.`, 'Anular')) return;
    try { await api.anularActividad(a.id); aviso('Actividad anulada y descontada.'); navegar(); } catch (e) { fallo(e); }
  };
  // Mientras haya actividades que todavía se pueden anular, se actualiza el contador; al vencer, el botón desaparece
  if (actividades.some(a => minutosParaAnular(a) > 0)) {
    const reloj = setInterval(() => { if ($('#perfil-actividades')) pintar(); else clearInterval(reloj); }, 20000);
    alSalir(cont, () => clearInterval(reloj));
  }
  pintar();
}
