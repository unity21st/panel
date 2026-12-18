/* Panel de control 21st — Usuarios y rangos */
const cuentaTxt = p => p.discord_usuario ? '@' + p.discord_usuario : p.email || 'sin Discord';
const fotoDiscordOk = u => /^https:\/\/cdn\.discordapp\.com\/[^'"\s<>]+$/.test(u || '');
// Foto de Discord (o la inicial si no tiene)
const avatarCuenta = (p, clase = 'chico') => fotoDiscordOk(p.discord_avatar)
  ? `<span class="avatar ${clase} con-foto-discord"><img src="${esc(p.discord_avatar)}" alt=""></span>`
  : `<span class="avatar ${clase}">${esc((p.discord_nombre || p.nombre || '?').trim().charAt(0).toUpperCase())}</span>`;
// "hace 5 min", "hace 3 días"…
function haceCuanto(f) {
  if (!f) return '';
  const s = Math.max(0, (Date.now() - new Date(f)) / 1000), d = Math.floor(s / 86400);
  return s < 60 ? 'recién' : s < 3600 ? `hace ${Math.floor(s / 60)} min` : s < 86400 ? `hace ${Math.floor(s / 3600)} h`
    : d < 30 ? `hace ${d} día${d === 1 ? '' : 's'}` : 'el ' + new Date(f).toLocaleDateString('es-AR');
}
const fechaLarga = f => f ? new Date(f).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '';
// Steam declarado -> link al perfil de Steam
const steam64De = s => { s = String(s || '').trim(); return /^7656119\d{10}$/.test(s) ? s : steamA64(s); };
const steamHtml = s => {
  if (!s) return '<span class="tenue">No declaró</span>';
  const s64 = steam64De(s);
  return s64 ? `<a class="mono" href="https://steamcommunity.com/profiles/${esc(s64)}" target="_blank" rel="noopener noreferrer" title="Abrir el perfil de Steam">${esc(s)} ↗</a>` : `<span class="mono">${esc(s)}</span>`;
};
// Cuenta: foto, nombre y Discord en dos renglones
const celdaCuenta = (p, yo = false) => `<div class="usr-cuenta">${avatarCuenta(p)}<div class="usr-cuenta-txt">
  <strong>${esc(p.discord_nombre || p.nombre)}${yo ? ' <span class="etiqueta">vos</span>' : ''}</strong>
  ${p.discord_id
    ? `<small title="Discord ID ${esc(p.discord_id)}"><span class="usr-ok">✓</span> @${esc(p.discord_usuario)}</small>`
    : `<small class="usr-sin-discord" title="${esc(p.email || '')} — la próxima vez que entre le va a pedir vincular su Discord">⚠ Falta vincular Discord</small>`}
  </div></div>`;

/* ============================================================ USUARIOS */
async function vistaUsuarios(cont) {
  if (!esAdmin() && miRango() < 7) { cont.innerHTML = '<div class="vacio">Solo los mariscales y el Administrador Web pueden ver esta sección.</div>'; return; }
  // Mariscal: igual que el Administrador Web, salvo que no borra ni suspende cuentas aprobadas de Comandante (6) para arriba,
  // no toca cuentas de Mariscal o Administrador Web (ni la propia) y no da a mano esos rangos. La base lo vuelve a controlar.
  const soyAdmin = esAdmin(), yoId = estado.perfil.id;
  const intocable = p => !soyAdmin && (p.id === yoId || p.rango >= 7);
  let [perfiles, miembros, tropas] = await Promise.all([api.listarPerfiles(), api.listarMiembros(), api.listarTropas().catch(() => [])]);
  estado.ajustes = await api.obtenerAjustes();
  const vinculables = ordenarMiembros(miembros.filter(m => m.activo));
  const activos = ordenarMiembros(miembros.filter(m => m.activo));
  // Para aprobar: la Legión y también las tropas (si una tropa llegó a élite o a Sargento, pasa a la Legión al aprobarla)
  const tropasActivas = ordenarMiembros(tropas.filter(t => t.activo)).map(t => ({ ...t, tropa: true }));
  const candidatos = [...activos, ...tropasActivas];
  const aprobada = p => !p.estado || p.estado === 'aprobada';
  const grupos = () => ({
    cuentas: perfiles.filter(aprobada),
    pendientes: perfiles.filter(p => p.estado === 'pendiente').sort((a, b) => String(a.creado_en).localeCompare(String(b.creado_en))),
    datos: perfiles.filter(p => p.estado === 'datos'),
    rechazadas: perfiles.filter(p => p.estado === 'rechazada'),
  });
  const pedida = estado.params?.get('ver');
  let pestana = ['cuentas', 'pendientes', 'datos', 'rechazadas'].includes(pedida) ? pedida : (grupos().pendientes.length ? 'pendientes' : 'cuentas');
  let filtro = { texto: '', sinDiscord: estado.params?.get('filtro') === 'sindiscord', suspendidas: estado.params?.get('filtro') === 'suspendidas' };
  const suspendible = p => p.id !== yoId && p.rango < RANGO_ADMIN && (soyAdmin || p.rango < 6);
  const borrable = p => p.id !== yoId && (soyAdmin || !aprobada(p) || p.rango < 6);

  cont.innerHTML = `
    <div class="usr-resumen" id="usr-resumen"></div>
    <div class="pestanas-vista" id="usr-pestanas"></div>
    <div id="usr-cuerpo"></div>`;

  /* ---------- resumen y pestañas */
  function pintarResumen() {
    const g = grupos(), sinDc = g.cuentas.filter(p => !p.discord_id).length, susp = g.cuentas.filter(p => p.suspendida).length;
    const tile = (n, txt, ver, clase = '', extra = '') => `<a class="usr-tile ${clase}" href="#/usuarios?ver=${ver}${extra}"><span class="usr-tile-n">${n}</span><span class="usr-tile-t">${txt}</span></a>`;
    $('#usr-resumen').innerHTML =
      tile(g.cuentas.length, 'Cuentas activas', 'cuentas')
      + tile(g.pendientes.length, 'Esperando aprobación', 'pendientes', g.pendientes.length ? 'alerta' : '')
      + tile(sinDc, 'Sin Discord vinculado', 'cuentas', sinDc ? 'amarillo' : '', '&filtro=sindiscord')
      + (susp ? tile(susp, 'Suspendidas', 'cuentas', 'alerta', '&filtro=suspendidas') : '')
      + tile(g.datos.length, 'Completando sus datos', 'datos')
      + tile(g.rechazadas.length, 'Rechazadas', 'rechazadas');
    const tab = (id, txt, n) => `<a href="#/usuarios?ver=${id}" class="${pestana === id ? 'activa' : ''}">${txt} <span class="etiqueta ${id === 'pendientes' && n ? 'admin' : ''}">${n}</span></a>`;
    $('#usr-pestanas').innerHTML = tab('pendientes', 'Pendientes de aprobación', g.pendientes.length) + tab('cuentas', 'Cuentas', g.cuentas.length)
      + tab('datos', 'Completando datos', g.datos.length) + tab('rechazadas', 'Rechazadas', g.rechazadas.length);
  }
  function pintar() {
    pintarResumen();
    const c = $('#usr-cuerpo');
    if (pestana === 'cuentas') {
      if (!$('#cuerpo-usuarios', c)) montarCuentas(c);
      pintarCuentas();
    } else c.innerHTML = pestana === 'pendientes' ? htmlPendientes() : pestana === 'datos' ? htmlDatos() : htmlRechazadas();
  }

  /* ---------- pestaña Cuentas (aprobadas) */
  const manual = p => p.rango_manual || p.rango >= RANGO_ADMIN;
  const opciones = p => {
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    const fijos = Object.entries(RANGOS).filter(([n]) => +n > 0)
      .map(([n, t]) => `<option value="${n}" ${(!m || manual(p)) && +n === p.rango ? 'selected' : ''} ${!soyAdmin && +n >= 7 ? 'disabled' : ''}>${n} · ${esc(t)}${m ? ' (a mano)' : ''}</option>`).join('');
    if (!m) return fijos;
    const auto = rangoWebDe(m.grado, m.elite);
    return `<option value="auto" ${manual(p) ? '' : 'selected'}>Automático · ${esc(nombreRango(auto))}</option>` + fijos;
  };
  const opcionesGrado = p => {
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    if (!m) return '';
    return [...RANGOS_LEGION].reverse().map(g => `<option ${normRango(g) === normRango(m.grado) ? 'selected' : ''}>${esc(g)}</option>`).join('');
  };
  const opcionesMiembro = p => `<option value="">— Sin vincular —</option>` + vinculables.map(m => {
    const otro = perfiles.find(x => x.id !== p.id && x.miembro_id === m.id);
    return `<option value="${m.id}" ${p.miembro_id === m.id ? 'selected' : ''} ${otro ? 'disabled' : ''}>${esc(m.grado)} ${esc(m.nombre)}${otro ? ` — cuenta ${esc(otro.nombre)}` : ''}</option>`;
  }).join('');
  function montarCuentas(c) {
    c.innerHTML = `
      <div class="usr-barra">
        <input class="entrada" id="usr-buscar" type="search" placeholder="Buscar por nombre, Discord o miembro…" value="${esc(filtro.texto)}">
        <label class="usr-check"><input type="checkbox" id="usr-sindc" ${filtro.sinDiscord ? 'checked' : ''}> Solo las que no vincularon Discord</label>
        <label class="usr-check"><input type="checkbox" id="usr-susp" ${filtro.suspendidas ? 'checked' : ''}> Solo suspendidas</label>
      </div>
      <div class="envoltorio-tabla"><table class="datos usr-tabla"><thead><tr><th data-ancho-min="230" data-sin-cortar>Cuenta</th><th>Rango web</th><th>Rango militar</th><th>Miembro vinculado</th><th>Registrada</th><th></th></tr></thead>
      <tbody id="cuerpo-usuarios"></tbody></table></div>
      <p class="vacio-chico" id="usr-sin-resultados" hidden>No hay cuentas que coincidan con la búsqueda.</p>
      <details class="usr-ayuda"><summary>¿Cómo funcionan los rangos y las cuentas?</summary>
        <ul>
          <li>Cada cuenta va vinculada a su miembro de la legión (élites y de Sargento para arriba). Un miembro solo puede tener una cuenta.</li>
          <li>El <strong>rango web</strong> es automático: sale del rango militar y cambia solo cuando asciende. Si le fijás uno a mano, queda fijo; para volver a lo automático elegí "Automático".</li>
          <li>El <strong>rango militar</strong> que cambies acá es el de su ficha en Miembros de la legión.</li>
          <li><strong>Suspender</strong> le saca a la cuenta el acceso a todo el panel: al entrar le aparece que su cuenta está suspendida. Su miembro sigue en la legión y en las planillas. Con <strong>Reactivar</strong> vuelve a entrar como antes.</li>
          <li>Las cuentas que dicen <strong>Falta vincular Discord</strong> son de antes del cambio: la próxima vez que entren, el panel les pide vincularlo y recién ahí se borra su mail.</li>
          <li>Borrar una cuenta solo le saca el acceso al panel: el miembro de la legión no se borra, queda sin cuenta.</li>
          ${soyAdmin ? '' : '<li>Como <strong>Mariscal</strong> podés aprobar, rechazar, vincular y cambiar rangos, pero no borrar ni suspender cuentas de Comandante para arriba, ni cambiar cuentas de Mariscal o Administrador Web (tampoco la tuya). Eso lo hace el Administrador Web.</li>'}
        </ul>
      </details>`;
    $('#usr-buscar', c).oninput = ev => { filtro.texto = ev.target.value; pintarCuentas(); };
    $('#usr-sindc', c).onchange = ev => { ev.stopPropagation(); filtro.sinDiscord = ev.target.checked; pintarCuentas(); };
    $('#usr-susp', c).onchange = ev => { ev.stopPropagation(); filtro.suspendidas = ev.target.checked; pintarCuentas(); };
  }
  function pintarCuentas() {
    const n = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const q = n(filtro.texto.trim());
    const lista = grupos().cuentas
      .filter(p => !filtro.sinDiscord || !p.discord_id)
      .filter(p => !filtro.suspendidas || p.suspendida)
      .filter(p => {
        if (!q) return true;
        const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
        return n([p.nombre, p.discord_nombre, p.discord_usuario, m?.nombre, m?.grado, nombreRango(p.rango)].join(' ')).includes(q);
      })
      .sort((a, b) => (b.rango - a.rango) || String(a.nombre).localeCompare(String(b.nombre)));
    $('#usr-sin-resultados').hidden = !!lista.length;
    $('#cuerpo-usuarios').innerHTML = lista.map(p => `<tr class="${p.suspendida ? 'usr-suspendida' : ''}">
      <td>${celdaCuenta(p, p.id === estado.perfil.id)}${p.suspendida ? `<span class="etiqueta usr-etq-susp" title="${p.suspendida_en ? 'Desde el ' + esc(fechaLarga(p.suspendida_en)) : ''}">⛔ Suspendida</span>` : ''}</td>
      <td><select class="entrada" style="height:32px;max-width:220px" data-rango="${p.id}" ${intocable(p) ? 'disabled' : ''}>${opciones(p)}</select></td>
      <td>${p.miembro_id ? `<select class="entrada" style="height:32px;max-width:110px" data-grado="${p.id}" ${intocable(p) ? 'disabled' : ''}>${opcionesGrado(p)}</select>` : '<span class="tenue">—</span>'}</td>
      <td><select class="entrada" style="height:32px;max-width:240px" data-miembro="${p.id}" ${intocable(p) ? 'disabled' : ''}>${opcionesMiembro(p)}</select></td>
      <td style="color:var(--texto-2)" title="${esc(fechaLarga(p.creado_en))}">${p.creado_en ? new Date(p.creado_en).toLocaleDateString('es-AR') : ''}</td>
      <td class="usr-acciones">${suspendible(p) ? (p.suspendida
          ? `<button class="btn chico" data-suspender="${p.id}" data-valor="0" title="Devolverle el acceso al panel">Reactivar</button>`
          : `<button class="btn chico" data-suspender="${p.id}" data-valor="1" title="Sacarle el acceso a todo el panel">Suspender</button>`) : ''}
        ${!borrable(p) ? '' : `<button class="btn chico peligro" data-borrar-cuenta="${p.id}" title="Borrar la cuenta">Borrar</button>`}</td></tr>`).join('');
  }
  async function cambioEnTabla(sel) {
    if (sel.dataset.miembro) {
      const p = perfiles.find(x => String(x.id) === sel.dataset.miembro);
      const nuevo = sel.value ? +sel.value : null;
      try {
        await api.vincularMiembro(p.id, nuevo); p.miembro_id = nuevo;
        const mv = miembros.find(m => m.id === nuevo);
        if (mv && p.rango < RANGO_ADMIN) p.rango = rangoWebDe(mv.grado, mv.elite);   // la base lo pone sola
        if (p.id === estado.perfil.id) estado.perfil.miembro_id = nuevo;
        aviso(nuevo ? `${p.nombre} quedó vinculada a ${miembros.find(m => m.id === nuevo)?.nombre}.` : `${p.nombre} quedó sin vincular.`);
        pintar();
      } catch (e) { fallo(e); pintar(); }
      return;
    }
    if (sel.dataset.grado) {
      const p = perfiles.find(x => String(x.id) === sel.dataset.grado), m = miembros.find(x => x.id === p.miembro_id);
      const grado = sel.value;
      if (!esDeLegion({ grado, elite: m.elite })) { aviso('En la Legión solo hay élites o de Sargento (SGT) para arriba. Para un rango más bajo, primero marcale la élite en Miembros de la legión.', 'error'); pintar(); return; }
      try {
        const g = await api.guardarMiembro({ id: m.id, grado, categoria: categoriaDeRango(grado) || m.categoria });
        Object.assign(m, g || { grado });
        perfiles = await api.listarPerfiles();   // el rango web automático cambia solo
        aviso(`${m.nombre}: rango militar ${grado}.`);
        if (p.id === estado.perfil.id) entrarApp({ ...estado.perfil, ...perfiles.find(x => x.id === p.id) });
        pintar();
      } catch (e) { fallo(e); pintar(); }
      return;
    }
    if (!sel.dataset.rango) return;
    const p = perfiles.find(x => String(x.id) === sel.dataset.rango);
    const auto = sel.value === 'auto', nuevo = auto ? null : +sel.value;
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    const final = auto ? rangoWebDe(m.grado, m.elite) : nuevo;
    const admins = perfiles.filter(x => aprobada(x) && x.rango >= RANGO_ADMIN).length;
    if (p.rango >= RANGO_ADMIN && final < RANGO_ADMIN && admins <= 1) { aviso(`Tiene que quedar al menos una cuenta con ${nombreRango(RANGO_ADMIN)}.`, 'error'); pintar(); return; }
    if (p.id === estado.perfil.id && final < RANGO_ADMIN && !await confirmar('Quitarte el rango', `Vas a dejar de tener ${nombreRango(RANGO_ADMIN)} y perderás acceso a esta sección.`, 'Continuar')) { pintar(); return; }
    try {
      const r = await api.cambiarRango(p.id, nuevo);
      Object.assign(p, r || { rango: final, rango_manual: !auto });
      aviso(`${p.nombre}: ${nombreRango(p.rango)}${auto ? ' (automático)' : ' (fijado a mano)'}.`);
      if (p.id === estado.perfil.id) { estado.perfil.rango = p.rango; entrarApp(estado.perfil); }
      pintar();
    } catch (e) { fallo(e); pintar(); }
  }
  // Borrar cuentas (aprobadas, rechazadas o que no completaron sus datos)
  const borrarCuenta = async p => {
    if (!await confirmar('Borrar cuenta', `¿Borrar la cuenta de ${p.nombre} (${cuentaTxt(p)})? No se puede deshacer. `
      + `El miembro de la legión no se borra (queda sin cuenta), pero sí se borran los temas y comentarios del foro y los avisos de inactividad que cargó esa cuenta.`, 'Borrar')) return;
    try {
      await api.borrarCuenta(p.id);
      perfiles = perfiles.filter(x => x.id !== p.id);
      aviso(`Cuenta de ${p.nombre} borrada.`); pintar(); actualizarPendientes();
    } catch (e) { fallo(e); }
  };

  /* ---------- pestaña Pendientes de aprobación */
  const normNombre = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const sugerido = p => {
    const libres = candidatos.filter(m => !perfiles.some(x => x.id !== p.id && x.miembro_id === m.id && aprobada(x)));
    { const dn = s => String(s || '').trim().replace(/^@+/, '').toLowerCase();
      const claves = [p.discord_id, p.discord_usuario, p.decl_discord].map(dn).filter(Boolean);
      const m = libres.find(m => dn(m.discord_id) && claves.includes(dn(m.discord_id))); if (m) return m; }
    { const s64 = steam64De(p.decl_steam);
      const m = s64 && libres.find(m => m.steam_id64 === s64 || steamA64(m.steam_id) === s64); if (m) return m; }
    for (const nombre of [p.decl_clon, p.nombre]) {
      const n = normNombre(nombre); if (!n) continue;
      const m = libres.find(m => normNombre(m.nombre) === n || normNombre(m.nombre_iconico) === n)
        || (n.length >= 4 ? libres.find(m => normNombre(m.nombre).startsWith(n) || n.startsWith(normNombre(m.nombre))) : null);
      if (m) return m;
    }
    return null;
  };
  const elegidos = new Map();   // perfilId -> { miembro ('' | id | 'nuevo'), grado, elite }
  // Rango en la legión que se propone: el del miembro; si es una tropa o nuevo, el que declaró (porque ascendió)
  const gradoPropuesto = (p, m) => (m && !m.tropa) ? m.grado : (RANGOS_LEGION.includes(p.decl_grado) ? p.decl_grado : (m?.grado || ''));
  function datosDe(p) {
    if (!elegidos.has(p.id)) {
      const m = sugerido(p);
      elegidos.set(p.id, { miembro: m ? m.id : (p.decl_clon ? 'nuevo' : ''), grado: gradoPropuesto(p, m), elite: m?.elite || '', sugerido: m?.id || null });
    }
    return elegidos.get(p.id);
  }
  const identidad = (p, conId = true) => `<div class="pend-id">${avatarCuenta(p, 'grande')}
    <div class="pend-id-txt">
      <strong>${esc(p.discord_nombre || p.nombre)}</strong>
      ${p.discord_id
        ? `<small>@${esc(p.discord_usuario)}${conId ? ` · <span class="mono" title="Discord ID">${esc(p.discord_id)}</span>` : ''}</small><b class="chip-discord-ok">✓ Discord verificado</b>`
        : `<small>${esc(p.email || '')}</small><b class="usr-sin-discord">⚠ Sin Discord vinculado</b>`}
    </div>
    <span class="pend-fecha" title="${esc(fechaLarga(p.creado_en))}">Se registró ${haceCuanto(p.creado_en)}</span></div>`;
  const declarado = p => `<dl class="pend-decl">
      <div><dt>Rango que declaró</dt><dd>${esc(p.decl_grado || '—')}</dd></div>
      <div><dt>Nombre de clon</dt><dd>${esc(p.decl_clon || '—')}</dd></div>
      <div><dt>Nombre Jedi</dt><dd>${p.decl_jedi ? esc(p.decl_jedi) : '<span class="tenue">No tiene</span>'}</dd></div>
      <div><dt>Steam ID</dt><dd>${steamHtml(p.decl_steam)}</dd></div>
    </dl>`;
  function tarjetaPendiente(p) {
    const d = datosDe(p);
    const opcion = m => {
      const otro = perfiles.find(x => x.id !== p.id && x.miembro_id === m.id && aprobada(x));
      return `<option value="${m.id}" ${+d.miembro === m.id ? 'selected' : ''} ${otro ? 'disabled' : ''}>${esc(m.grado)} ${esc(m.nombre)}${m.elite ? ` (${esc(m.elite)})` : ''}${otro ? ` — ya es de ${esc(otro.nombre)}` : ''}</option>`;
    };
    const optsM = `<option value="">— Elegí su nombre en la legión —</option>`
      + (p.decl_clon ? `<option value="nuevo" ${d.miembro === 'nuevo' ? 'selected' : ''}>➕ Agregar como miembro nuevo: ${esc(p.decl_clon)}</option>` : '')
      + `<optgroup label="Legión">${activos.map(opcion).join('')}</optgroup>`
      + (tropasActivas.length ? `<optgroup label="Tropas (pasa a la Legión al aprobar)">${tropasActivas.map(opcion).join('')}</optgroup>` : '');
    const optsE = `<option value="">No</option>` + Object.entries(ELITES).map(([k, t]) => `<option value="${k}" ${d.elite === k ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const optsG = `<option value="">—</option>` + [...RANGOS_LEGION].reverse().map(g => `<option ${g === d.grado ? 'selected' : ''}>${esc(g)}</option>`).join('');
    const permiso = d.grado ? nombreRango(rangoWebDe(d.grado, d.elite)) : '—';
    const valido = !d.grado || esDeLegion({ grado: d.grado, elite: d.elite });
    const m = d.miembro && d.miembro !== 'nuevo' ? candidatos.find(x => x.id === d.miembro) : null;
    const nota = d.miembro === 'nuevo'
      ? `<p class="pend-nota nuevo">No lo encontré en la legión: al aprobar se agrega como miembro nuevo con lo que declaró.</p>`
      : m && d.sugerido === m.id ? `<p class="pend-nota ok">✓ Coincide con <b>${esc(m.grado)} ${esc(m.nombre)}</b>${m.tropa ? ' (está en tropas)' : ''}.</p>`
      : m ? `<p class="pend-nota">Elegido a mano: <b>${esc(m.grado)} ${esc(m.nombre)}</b>.</p>`
      : `<p class="pend-nota nuevo">Elegí a qué miembro de la legión corresponde.</p>`;
    const difiere = m && p.decl_grado && normRango(p.decl_grado) !== normRango(m.grado)
      ? `<p class="pend-nota aviso">Declaró <b>${esc(p.decl_grado)}</b> pero en la legión figura como <b>${esc(m.grado || '—')}</b>. Se aprueba con el rango que elijas abajo.</p>` : '';
    return `<article class="pend-card" data-pend="${p.id}">
      ${identidad(p)}
      <div class="pend-cuerpo">
        <section><h4>Lo que declaró</h4>${declarado(p)}</section>
        <section><h4>Aprobación</h4>
          ${nota}${difiere}
          <div class="pend-campos">
            <label class="campo ancho-total"><span>Nombre en la legión</span><select class="entrada" data-campo="miembro">${optsM}</select></label>
            <label class="campo"><span>Rango en la legión</span><select class="entrada" data-campo="grado" ${d.miembro ? '' : 'disabled'}>${optsG}</select></label>
            <label class="campo"><span>Élite</span><select class="entrada" data-campo="elite" ${d.miembro ? '' : 'disabled'}>${optsE}</select></label>
          </div>
          <div class="pend-pie">
            <div class="pend-permiso ${valido ? '' : 'invalido'}">${valido ? `Entra como <b>${esc(permiso)}</b> <small>(automático)</small>` : 'Solo élites o de SGT para arriba'}</div>
            <div class="pend-acciones">
              <button class="btn" data-accion="rechazar">Rechazar</button>
              <button class="btn primario" data-accion="aprobar" ${valido && d.miembro && d.grado ? '' : 'disabled'}>✓ Aprobar</button>
            </div>
          </div>
        </section>
      </div>
    </article>`;
  }
  function htmlPendientes() {
    const pend = grupos().pendientes;
    if (!pend.length) return `<div class="usr-vacio"><span>✓</span><strong>No hay cuentas esperando aprobación</strong><p>Cuando alguien se registre con Discord y mande sus datos, aparece acá (y en el menú se ve un número).</p></div>`;
    return `<p class="ayuda usr-intro">Estas cuentas ya vincularon su Discord y mandaron sus datos. Revisá lo que declararon, confirmá a qué miembro de la legión corresponde cada una y su rango, y aprobalas. Si el rango no coincide, se actualiza en Miembros de la legión.</p>`
      + pend.map(tarjetaPendiente).join('');
  }

  /* ---------- pestañas Completando datos y Rechazadas */
  const filaSimple = (p, detalle, botones) => `<div class="usr-fila">
      ${identidad(p, false)}
      ${detalle ? `<div class="usr-fila-detalle">${detalle}</div>` : ''}
      <div class="usr-fila-botones">${botones}</div>
    </div>`;
  function htmlDatos() {
    const l = grupos().datos;
    if (!l.length) return `<div class="usr-vacio"><span>✎</span><strong>Nadie está a mitad del registro</strong><p>Acá aparecen las cuentas que entraron con Discord pero todavía no mandaron sus datos de la legión.</p></div>`;
    return `<p class="ayuda usr-intro">Entraron con Discord pero todavía no mandaron sus datos (rango, nombre de clon, Jedi y Steam ID). Cuando los manden, pasan solas a Pendientes de aprobación.</p>`
      + l.map(p => filaSimple(p, '<span class="tenue">Todavía no mandó sus datos.</span>',
        `<button class="btn chico" data-accion-sd="rechazar" data-id="${p.id}">Rechazar</button>
         <button class="btn chico peligro" data-borrar-pend="${p.id}">Borrar</button>`)).join('');
  }
  function htmlRechazadas() {
    const l = grupos().rechazadas;
    if (!l.length) return `<div class="usr-vacio"><span>✕</span><strong>No hay cuentas rechazadas</strong><p>Si rechazás una cuenta, queda acá: la podés volver a pendientes o borrar.</p></div>`;
    return `<p class="ayuda usr-intro">Estas cuentas no pueden entrar al panel. Si fue un error, volvelas a pendientes para aprobarlas; si no, podés borrarlas.</p>`
      + l.map(p => filaSimple(p, p.decl_clon ? declarado(p) : '<span class="tenue">No llegó a mandar sus datos.</span>',
        `<button class="btn chico" data-reabrir="${p.id}">${p.decl_clon ? 'Volver a pendientes' : 'Dejar que complete sus datos'}</button>
         <button class="btn chico peligro" data-borrar-pend="${p.id}">Borrar</button>`)).join('');
  }

  /* ---------- eventos */
  const cuerpo = $('#usr-cuerpo');
  cuerpo.onchange = ev => {
    const caja = ev.target.closest('[data-pend]');
    if (!caja) return cambioEnTabla(ev.target);
    const p = perfiles.find(x => String(x.id) === caja.dataset.pend), d = datosDe(p), campo = ev.target.dataset.campo;
    if (campo === 'miembro') {
      const v = ev.target.value;
      d.miembro = v === 'nuevo' ? 'nuevo' : v ? +v : '';
      const m = candidatos.find(m => m.id === d.miembro);
      d.grado = gradoPropuesto(p, m); d.elite = m?.elite || '';
    } else if (campo === 'grado') d.grado = ev.target.value;
    else if (campo === 'elite') d.elite = ev.target.value;
    caja.outerHTML = tarjetaPendiente(p);
  };
  cuerpo.onclick = async ev => {
    const su = ev.target.closest('[data-suspender]');
    if (su) {
      const p = perfiles.find(x => String(x.id) === su.dataset.suspender), suspender = su.dataset.valor === '1';
      if (suspender && !await confirmar('Suspender cuenta', `¿Suspender la cuenta de ${p.nombre} (${cuentaTxt(p)})? Pierde el acceso a todo el panel y al entrar le va a aparecer que su cuenta está suspendida. Su miembro sigue en la legión y en las planillas. La podés reactivar cuando quieras.`, 'Suspender')) return;
      su.disabled = true;
      try {
        await api.suspenderCuenta(p.id, suspender);
        p.suspendida = suspender; p.suspendida_en = suspender ? new Date().toISOString() : null;
        aviso(suspender ? `Cuenta de ${p.nombre} suspendida.` : `Cuenta de ${p.nombre} reactivada.`); pintar();
      } catch (e) { fallo(e); su.disabled = false; }
      return;
    }
    const bc = ev.target.closest('[data-borrar-cuenta]');
    if (bc) return borrarCuenta(perfiles.find(x => String(x.id) === bc.dataset.borrarCuenta));
    const bp = ev.target.closest('[data-borrar-pend]');
    if (bp) return borrarCuenta(perfiles.find(x => String(x.id) === bp.dataset.borrarPend));
    const sd = ev.target.closest('[data-accion-sd]');
    if (sd) {
      const p = perfiles.find(x => String(x.id) === sd.dataset.id);
      if (!await confirmar('Rechazar cuenta', `¿Rechazar la cuenta de ${p.nombre} (${cuentaTxt(p)})? No va a poder entrar al panel.`, 'Rechazar')) return;
      try { await api.cambiarEstadoCuenta(p.id, 'rechazada'); p.estado = 'rechazada'; aviso(`Cuenta de ${p.nombre} rechazada.`); pintar(); } catch (e) { fallo(e); }
      return;
    }
    const reabrir = ev.target.closest('[data-reabrir]');
    if (reabrir) {
      const p = perfiles.find(x => String(x.id) === reabrir.dataset.reabrir);
      const nuevo = p.decl_clon ? 'pendiente' : 'datos';
      try { await api.cambiarEstadoCuenta(p.id, nuevo); p.estado = nuevo; aviso(nuevo === 'pendiente' ? `${p.nombre} volvió a pendientes.` : `${p.nombre} ya puede completar sus datos.`); pintar(); actualizarPendientes(); }
      catch (e) { fallo(e); }
      return;
    }
    const b = ev.target.closest('[data-accion]'); if (!b) return;
    const p = perfiles.find(x => String(x.id) === b.closest('[data-pend]').dataset.pend), d = datosDe(p);
    if (b.dataset.accion === 'rechazar') {
      if (!await confirmar('Rechazar cuenta', `¿Rechazar la cuenta de ${p.nombre} (${cuentaTxt(p)})? No va a poder entrar al panel. Después la podés volver a pendientes.`, 'Rechazar')) return;
      try { await api.cambiarEstadoCuenta(p.id, 'rechazada'); p.estado = 'rechazada'; aviso(`Cuenta de ${p.nombre} rechazada.`); pintar(); actualizarPendientes(); }
      catch (e) { fallo(e); }
      return;
    }
    const esNuevo = d.miembro === 'nuevo';
    const m = esNuevo ? null : candidatos.find(x => x.id === d.miembro);
    if (!esNuevo && !m) return aviso('Elegí a qué miembro de la legión corresponde la cuenta.', 'error');
    if (!d.grado) return aviso('Elegí el rango en la legión.', 'error');
    if (!esDeLegion({ grado: d.grado, elite: d.elite || m?.elite })) return aviso('Solo se aprueban cuentas de élites o de Sargento (SGT) para arriba.', 'error');
    const permiso = nombreRango(rangoWebDe(d.grado, d.elite || m?.elite));
    const cambiaGrado = m && normRango(d.grado) !== normRango(m.grado);
    const texto = esNuevo
      ? `Se agrega a ${d.grado} ${p.decl_clon} como miembro nuevo de la legión y ${p.nombre} va a poder entrar al panel como ${permiso}.`
      : `${p.nombre} va a poder entrar al panel como ${permiso}, vinculada a ${d.grado} ${m.nombre}.`
        + (m.tropa ? ` ${m.nombre} pasa de tropas a la Legión, con todo su historial.` : '')
        + (cambiaGrado ? ` Su rango en la legión cambia de ${m.grado || '—'} a ${d.grado}.` : '');
    if (!await confirmar('Aprobar cuenta', texto, 'Aprobar')) return;
    b.disabled = true;
    try {
      const r = await api.aprobarCuenta(p.id, { miembro_id: esNuevo ? null : m.id, grado: d.grado, elite: d.elite });
      elegidos.delete(p.id);
      aviso(`Cuenta de ${p.nombre} aprobada y vinculada a ${d.grado} ${esNuevo ? p.decl_clon : m.nombre}.`);
      if (r) Object.assign(p, r);
      actualizarPendientes(); navegar();
    } catch (e) { fallo(e); b.disabled = false; }
  };
  // Si alguien se registra o manda sus datos mientras está abierta la sección, aparece sola
  if (!MODO_DEMO) alSalir(cont, api.suscribir('perfiles', async () => {
    try {
      perfiles = await api.listarPerfiles();
      if (pestana === 'pendientes' && cuerpo.contains(document.activeElement) && document.activeElement.tagName === 'SELECT') return pintarResumen();
      pintar();
    } catch {}
  }));

  pintar();
}
