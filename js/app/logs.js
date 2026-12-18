/* Panel de control 21st — Logs del panel (dentro del Panel de administrador, Mariscal en adelante)
   Lo arma la base sola (trigger anotar_log): actividades, miembros, calendario, inactividades, cuentas, anuncios y reglamento. */

const COLOR_SECCION_LOG = { Actividades: '#c026d3', Miembros: '#5b9cf5', Calendario: '#3cc9a0', Inactividades: '#a78bfa',
  Cuentas: '#f5b942', Anuncios: '#e5484d', Reglamento: '#94a3b8' };

async function vistaLogs(cont) {
  let logs = [], hayMas = false;
  const POR_PAGINA = 300;
  const filtro = { texto: '', seccion: '' };
  cont.innerHTML = `
    <section class="tarjeta logs-tarjeta">
      <header class="nom-cabecera"><span class="nom-icono">${iconoMenu('logs')}</span>
        <div><h2>Logs del panel</h2><p>Quién hizo qué y cuándo: actividades, miembros, calendario, inactividades, cuentas, anuncios y reglamento.</p></div></header>
      <div class="herramientas">
        <input class="entrada" id="logs-buscar" placeholder="Buscar por persona, acción o detalle…" style="max-width:320px">
        <select class="entrada" id="logs-seccion" style="max-width:200px"><option value="">Todas las secciones</option>
          ${Object.keys(COLOR_SECCION_LOG).map(s => `<option>${esc(s)}</option>`).join('')}</select>
        <span class="espacio"></span>
        <button class="btn chico" id="logs-actualizar">↻ Actualizar</button>
      </div>
      <div id="logs-lista"><div class="vacio">Cargando…</div></div>
      <div class="logs-pie"><button class="btn" id="logs-mas" hidden>Cargar más</button></div>
    </section>`;

  const fechaLog = f => new Date(f).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  function pintar() {
    const q = filtro.texto.trim().toLowerCase();
    const lista = logs.filter(l => (!filtro.seccion || l.seccion === filtro.seccion)
      && (!q || `${l.quien} ${l.accion} ${l.detalle}`.toLowerCase().includes(q)));
    $('#logs-lista').innerHTML = !lista.length ? '<div class="vacio">No hay registros con ese filtro.</div>' : `
      <div class="envoltorio-tabla"><table class="datos tabla-logs"><thead><tr><th>Fecha</th><th>Quién</th><th>Sección</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>
      ${lista.map(l => `<tr>
        <td class="mono logs-fecha" title="${esc(new Date(l.creado_en).toISOString())}">${esc(fechaLog(l.creado_en))}</td>
        <td><strong>${esc(l.quien)}</strong></td>
        <td><span class="tag-act" style="--c:${COLOR_SECCION_LOG[l.seccion] || '#8a92a1'}">${esc(l.seccion)}</span></td>
        <td>${esc(l.accion)}</td>
        <td class="logs-detalle">${esc(l.detalle)}</td></tr>`).join('')}
      </tbody></table></div>`;
    $('#logs-mas').hidden = !hayMas;
  }
  async function cargar(mas = false) {
    try {
      const nuevos = await api.listarLogs({ desde: mas && logs.length ? logs[logs.length - 1].creado_en : null, limite: POR_PAGINA });
      logs = mas ? [...logs, ...nuevos] : nuevos; hayMas = nuevos.length === POR_PAGINA;
      pintar();
    } catch (e) { $('#logs-lista').innerHTML = `<div class="vacio">No se pudieron cargar los logs.</div>`; fallo(e); }
  }
  $('#logs-buscar').oninput = ev => { filtro.texto = ev.target.value; pintar(); };
  $('#logs-seccion').onchange = ev => { filtro.seccion = ev.target.value; pintar(); };
  $('#logs-actualizar').onclick = () => cargar();
  $('#logs-mas').onclick = () => cargar(true);
  await cargar();
}
