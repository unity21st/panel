/* Panel de control 21st — Herramienta de Debrief
   Arma el informe de debrief (el que reconoce la Herramienta de ascensos) para pegarlo en el canal de felicitaciones.
   No guarda nada en la base: solo genera el texto, lo copia y lleva al canal. El borrador queda en este navegador. */

const CANAL_DEBRIEF = 'https://discord.com/channels/656914030073610282/758707572579893268';
const CANAL_FALTANTES = 'https://discord.com/channels/656914030073610282/692111366991118387';
const CLAVE_DEBRIEF = 'bd21_debrief_v1';
const RAMAS_DEBRIEF = { asalto: 'Asalto', apoyo: 'Apoyo', recon: 'Reconocimiento' };
// Títulos: los mismos que detecta la Herramienta de ascensos (las trys no suman en ascensos)
const TIPOS_DEBRIEF = [
  { id: 'ent_21',  nombre: 'Entrenamiento 21st',      titulo: () => 'REGISTRO DE ENTRENAMIENTO' },
  { id: 'ent_esp', nombre: 'Capacitación élite',      titulo: r => `REGISTRO DE CAPACITACIÓN ${RAMAS_DEBRIEF[r].toUpperCase()}`, rama: true },
  { id: 'ent_bu',  nombre: 'Entrenamiento BU',        titulo: () => 'REGISTRO DE ENTRENAMIENTO BU' },
  { id: 'rol_pj',  nombre: 'Rol de PJ',               titulo: () => 'REGISTRO DE OPERATIVO' },
  { id: 'mision',  nombre: 'Misión',                  titulo: () => 'REGISTRO DE MISIÓN', sinResponsables: true },
  { id: 'minirol', nombre: 'Minirol',                 titulo: () => 'REGISTRO DE MINIROL' },
];

/* Participantes: cada renglón "RANGO Nombre" (con o sin < >). Se reconoce el rango para ordenar de mayor a menor. */
function rangoDeRenglon(t) {
  const partes = t.split(/\s+/);
  for (let n = Math.min(3, partes.length - 1); n >= 1; n--) {
    const i = indiceRango(partes.slice(0, n).join(' '));
    if (i >= 0) return i;
  }
  return -1;
}
const limpiarRenglon = t => String(t || '').replace(/^[\s\-–•*]+/, '').replace(/^<\s*|\s*>$/g, '').replace(/\s+/g, ' ').trim();
const renglones = txt => String(txt || '').split(/\r?\n/).map(limpiarRenglon).filter(Boolean);

async function vistaDebrief(cont) {
  const miembros = await api.listarMiembros();
  const porId = new Map(miembros.map(m => [m.id, m]));
  const yo = porId.get(estado.perfil.miembro_id);
  const activos = ordenarMiembros(miembros.filter(m => m.activo));
  const etiqueta = m => `${m.grado || ''} ${m.nombre}`.trim();
  const mencion = m => { const d = String(m.discord_id || '').trim().replace(/^@+/, '');
    return /^\d{15,21}$/.test(d) ? `<@${d}>` : d ? '@' + d : etiqueta(m); };

  let b = {};
  try { b = JSON.parse(localStorage.getItem(CLAVE_DEBRIEF) || '{}') || {}; } catch {}
  const resp = (Array.isArray(b.resp) ? b.resp : yo ? [yo.id] : []).filter(id => porId.has(id));
  let tipo = TIPOS_DEBRIEF.some(t => t.id === b.tipo) ? b.tipo : 'ent_21';

  cont.innerHTML = `
    <div class="formu-pagina"><section class="tarjeta formu-tarjeta">
      <header class="nom-cabecera"><span class="nom-icono">${iconoMenu('debrief')}</span>
        <div><h2>Herramienta de Debrief</h2><p>Armá el informe, copialo y pegalo en el canal de felicitaciones. No se guarda en la web.</p></div></header>
      <form id="form-deb">
        <div class="campo"><span>¿Qué actividad fue?</span>
          <div class="tipos-act" id="deb-tipos" role="radiogroup" aria-label="Tipo de actividad">${TIPOS_DEBRIEF.map(t =>
            `<button type="button" role="radio" data-tipo="${t.id}" style="--c:${COLOR_TIPO_ACT[t.id] || 'var(--acento)'}"><i></i>${esc(t.nombre)}</button>`).join('')}</div></div>
        <label class="campo" id="deb-campo-rama" hidden><span>Rama</span>
          <select name="rama"><option value="">— Elegir —</option>${Object.entries(RAMAS_DEBRIEF).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
        <div class="fila-campos">
          <label class="campo"><span>Lugar</span><input name="lugar" maxlength="80" autocomplete="off"></label>
          <div class="campo"><span>Fecha</span><input name="fecha"></div>
        </div>
        <div class="campo" id="deb-campo-resp"><span>Responsables <small class="tenue">(entrenadores o realizadores; van con tag de Discord)</small></span>
          <div class="deb-resp"><span id="deb-chips" class="deb-chips"></span>
            <input id="deb-buscar" class="entrada" list="deb-miembros" placeholder="Agregar responsable…" autocomplete="off">
            <datalist id="deb-miembros">${activos.map(m => `<option value="${esc(etiqueta(m))}"></option>`).join('')}</datalist></div></div>
        <label class="campo"><span>Felicitaciones <small class="tenue">(una por renglón; vacío = Ninguna)</small></span>
          <textarea name="felic" rows="3" maxlength="3000"></textarea></label>
        <label class="campo"><span>Observaciones <small class="tenue">(una por renglón; vacío = Ninguna)</small></span>
          <textarea name="obs" rows="3" maxlength="3000"></textarea></label>
        <div class="campo"><span class="deb-cab-part">Participantes <small class="tenue">(uno por renglón: rango y nombre)</small>
            <button type="button" class="btn chico" id="deb-ordenar">Ordenar por rango</button></span>
          <textarea name="part" rows="8" maxlength="5000" class="mono"></textarea></div>
        <div class="deb-acciones">
          <button type="submit" class="btn primario">Generar y copiar informe</button>
          <a class="btn primario" id="deb-canal" href="${CANAL_DEBRIEF}" target="_blank" rel="noopener" hidden>Ir al canal de felicitaciones</a>
          <button type="button" class="btn" id="deb-limpiar">Empezar de nuevo</button>
        </div>
        <textarea id="deb-salida" class="mono" rows="14" readonly hidden aria-label="Informe generado"></textarea>
      </form>
    </section></div>`;

  const f = $('#form-deb');
  f.lugar.value = b.lugar || ''; f.fecha.value = b.fecha || fechaISO(new Date()); selectorFecha(f.fecha, { max: fechaISO(new Date()) }); f.rama.value = b.rama || '';
  f.felic.value = b.felic || ''; f.obs.value = b.obs || ''; f.part.value = b.part || '';
  const guardar = () => { try { localStorage.setItem(CLAVE_DEBRIEF, JSON.stringify({ tipo, resp, rama: f.rama.value, lugar: f.lugar.value,
    fecha: f.fecha.value, felic: f.felic.value, obs: f.obs.value, part: f.part.value })); } catch {} };
  const desactualizar = () => { $('#deb-canal').hidden = true; $('#deb-salida').hidden = true; };
  f.addEventListener('input', () => { guardar(); desactualizar(); });

  function pintarTipo() {
    $$('#deb-tipos [data-tipo]').forEach(x => { const on = x.dataset.tipo === tipo; x.classList.toggle('activo', on); x.setAttribute('aria-checked', on); });
    $('#deb-campo-rama').hidden = !TIPOS_DEBRIEF.find(t => t.id === tipo).rama;
    $('#deb-campo-resp').hidden = !!TIPOS_DEBRIEF.find(t => t.id === tipo).sinResponsables;
  }
  $('#deb-tipos').onclick = ev => { const x = ev.target.closest('[data-tipo]'); if (!x) return; tipo = x.dataset.tipo; pintarTipo(); guardar(); desactualizar(); };

  function pintarResp() {
    $('#deb-chips').innerHTML = resp.map(id => `<span class="chip-acomp">${esc(etiqueta(porId.get(id)))}<button type="button" data-quitar="${id}" aria-label="Quitar">×</button></span>`).join('');
  }
  $('#deb-chips').onclick = ev => { const x = ev.target.closest('[data-quitar]'); if (!x) return;
    resp.splice(resp.indexOf(+x.dataset.quitar), 1); pintarResp(); guardar(); desactualizar(); };
  const buscar = $('#deb-buscar');
  const agregar = () => {
    const v = buscar.value.trim().toLowerCase(); if (!v) return;
    const m = activos.find(x => etiqueta(x).toLowerCase() === v) || activos.filter(x => etiqueta(x).toLowerCase().includes(v)).at(0);
    if (!m) return aviso('No encontré a ese miembro.', 'error');
    if (!resp.includes(m.id)) resp.push(m.id);
    buscar.value = ''; pintarResp(); guardar(); desactualizar();
  };
  buscar.addEventListener('change', agregar);
  buscar.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); agregar(); } });

  $('#deb-ordenar').onclick = () => {
    const lista = renglones(f.part.value).map((t, i) => ({ t, i, r: rangoDeRenglon(t) }));
    lista.sort((a, c) => (c.r - a.r) || (a.i - c.i));   // mayor rango arriba; sin rango reconocido, al final
    f.part.value = lista.map(x => `<${x.t}>`).join('\n');
    const sin = lista.filter(x => x.r < 0).length;
    aviso(sin ? `Ordenado. ${plural(sin, 'renglón quedó', 'renglones quedaron')} al final porque no reconocí el rango.` : 'Participantes ordenados por rango.');
    guardar(); desactualizar();
  };

  $('#deb-limpiar').onclick = async () => {
    if (!await confirmar('Empezar de nuevo', 'Se borra todo lo que cargaste en el debrief.', 'Borrar')) return;
    try { localStorage.removeItem(CLAVE_DEBRIEF); } catch {}
    vistaDebrief(cont);
  };

  const lista = txt => { const r = renglones(txt); return r.length ? r.map(x => `- ${x}`).join('\n') : `- Ninguna.`; };
  function texto() {
    const t = TIPOS_DEBRIEF.find(x => x.id === tipo), [a, m, d] = f.fecha.value.split('-');
    return ['```prolog', `${t.titulo(f.rama.value)} [${f.lugar.value.trim().replace(/\s+/g, ' ').toUpperCase()} | ${d}/${m}/${a}]`, '```',
      ...(t.sinResponsables ? [] : [`**__Responsables:__** ${resp.map(id => mencion(porId.get(id))).join(' ')}`]),
      '**__Informe:__** ', '',
      '━━━━━━━━ Felicitaciones ━━━━━━━━', '', lista(f.felic.value), '',
      '━━━━━━━━ Observaciones ━━━━━━━━', '', lista(f.obs.value), '',
      '```md', '━━━━━━━━ PARTICIPANTES ━━━━━━━━', ...renglones(f.part.value).map(x => `<${x}>`), '```',
      `Si falta alguno me taguean en ${CANAL_FALTANTES}`].join('\n');
  }
  f.onsubmit = async ev => {
    ev.preventDefault();
    const t = TIPOS_DEBRIEF.find(x => x.id === tipo);
    const falta = t.rama && !f.rama.value ? 'Elegí la rama.' : !f.lugar.value.trim() ? 'Poné el lugar.' : !f.fecha.value ? 'Poné la fecha.'
      : !t.sinResponsables && !resp.length ? 'Agregá al menos un responsable.' : !renglones(f.part.value).length ? 'Poné los participantes.' : '';
    if (falta) return aviso(falta, 'error');
    const txt = texto(), sal = $('#deb-salida');
    sal.value = txt; sal.hidden = false; $('#deb-canal').hidden = false;
    try { await navigator.clipboard.writeText(txt); aviso('Informe copiado. Tocá "Ir al canal de felicitaciones" y pegalo con Ctrl+V.'); }
    catch { sal.select(); aviso('No se pudo copiar solo: copiá el texto de abajo (Ctrl+C).', 'error'); }
  };

  pintarTipo(); pintarResp();
}
