/* Panel de control 21st — Panel de administrador (Mariscal en adelante)
   Junta en pestañas las herramientas de administración del panel. Para sumar una sección nueva:
   agregarla en SECCIONES (config.js) con padre: 'admin' y acá en PESTANAS_ADMIN. */

const PESTANAS_ADMIN = [
  { id: 'usuarios', titulo: 'Usuarios y rangos', vista: c => vistaUsuarios(c) },
  { id: 'logs',     titulo: 'Logs',              vista: c => vistaLogs(c) },
];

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
