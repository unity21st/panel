/* Panel de control 21st — Panel de administrador (Mariscal en adelante)
   Junta en pestañas las herramientas de administración del panel. Para sumar una sección nueva:
   agregarla en SECCIONES (config.js) con padre: 'admin' y acá en PESTANAS_ADMIN. */

const PESTANAS_ADMIN = [
  { id: 'usuarios', titulo: 'Usuarios y rangos', vista: c => vistaUsuarios(c) },
  { id: 'logs',     titulo: 'Logs',              vista: c => vistaLogs(c) },
  { id: 'herramientas', titulo: 'Habilitación de herramientas', vista: c => vistaHabilitacion(c) },
];

// Habilitación de herramientas: bloquear o desbloquear el uso de cada herramienta para Comandante para abajo
async function vistaHabilitacion(cont) {
  await cargarBloqueadas();
  const pintar = () => {
    const filas = HERRAMIENTAS_BLOQUEABLES.map(id => SECCIONES.find(s => s.id === id)).filter(Boolean).map(s => {
      const b = herramientaBloqueada(s.id);
      return `<div class="herr-fila${b ? ' bloq' : ''}">
        <span class="herr-icono">${iconoMenu(s.id, s.icono)}</span>
        <div class="herr-txt"><b>${esc(s.titulo)}</b>${b ? CANDADO : ''}<small>${esc(s.grupo)} · desde ${esc(nombreRango(s.rangoMinimo))}</small></div>
        <span class="herr-estado">${b ? 'Bloqueada' : 'Habilitada'}</span>
        <label class="herr-switch" title="${b ? 'Habilitar' : 'Bloquear'}"><input type="checkbox" data-id="${s.id}"${b ? '' : ' checked'}><span></span></label>
      </div>`;
    }).join('');
    cont.innerHTML = `<div class="tarjeta herr-tarjeta">
      <p class="tenue herr-ayuda">Una herramienta bloqueada aparece en rojo con un candado y de Comandante para abajo no se puede usar.
        Los Mariscales y el Administrador Web la siguen pudiendo usar. Cada cambio queda en los Logs.</p>
      <div class="herr-lista">${filas}</div></div>`;
    cont.querySelectorAll('.herr-switch input').forEach(inp => inp.onchange = async () => {
      const id = inp.dataset.id, bloquear = !inp.checked, nom = SECCIONES.find(s => s.id === id)?.titulo || id;
      inp.disabled = true;
      try {
        await api.bloquearHerramienta(id, bloquear);
        bloquear ? estado.bloqueadas.add(id) : estado.bloqueadas.delete(id);
        aviso(bloquear ? `${nom} quedó bloqueada.` : `${nom} quedó habilitada.`);
        pintarMenu(); $$('.menu-item').forEach(a => a.classList.toggle('activo', a.dataset.id === 'admin'));
      } catch (e) { fallo(e); inp.checked = !inp.checked; }
      pintar();
    });
  };
  pintar();
}

async function vistaPanelAdmin(cont, actual = PESTANAS_ADMIN[0].id) {
  const p = PESTANAS_ADMIN.find(x => x.id === actual) || PESTANAS_ADMIN[0];
  cont.innerHTML = `
    <header class="nom-cabecera admin-cab"><span class="nom-icono">${iconoMenu('admin')}</span>
      <div><h2>Panel de administrador</h2><p>${esAdmin() ? 'Entrás como Administrador Web: tenés todos los permisos.'
        : 'Como Mariscal no podés borrar ni suspender cuentas de Comandante para arriba, ni cambiar cuentas de Mariscal o Administrador Web.'}</p></div></header>
    <nav class="pestanas-vista admin-pestanas">${PESTANAS_ADMIN.map(x =>
      `<a href="#/${x.id}" class="${x.id === p.id ? 'activa' : ''}">${esc(x.titulo)}</a>`).join('')}</nav>
    <div id="admin-cuerpo"><div class="vacio">Cargando…</div></div>`;
  await p.vista($('#admin-cuerpo', cont));
}
