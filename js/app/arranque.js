/* Panel de control 21st — Arranque: se carga último */

/* ------------------------------------------------------------ arranque */
async function arrancar() {
  $$('[data-nombre-sitio]').forEach(e => e.textContent = NOMBRE_SITIO);
  $$('[data-demo]').forEach(e => e.hidden = !MODO_DEMO);
  $$('[data-no-demo]').forEach(e => e.hidden = MODO_DEMO || e.dataset.dpanel === 'registrar');
  errorDeDiscord();
  iniciarAcceso();
  $('#btn-salir').onclick = async () => {
    if (estado.subPendientes) { try { estado.subPendientes(); } catch {} estado.subPendientes = null; }
    await api.salir(); estado.perfil = null; location.hash = ''; mostrarAcceso();
  };
  $('#btn-espera-salir').onclick = async () => {
    if (limpiarEspera) { try { limpiarEspera(); } catch {} limpiarEspera = null; }
    await api.salir(); location.hash = ''; mostrarAcceso();
  };
  $('#btn-espera-comprobar').onclick = () => comprobarEspera(true);
  $('#btn-espera-corregir').onclick = () => { corrigiendoDatos = true; comprobarEspera(false); };
  $('#btn-menu').onclick = () => $('#app').classList.toggle('menu-abierto');
  $('#cortina').onclick = () => $('#app').classList.remove('menu-abierto');
  $('#modal-cerrar').onclick = cerrarModal;
  $('#modal-fondo').onclick = ev => { if (ev.target.id === 'modal-fondo') cerrarModal(); };
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#modal-fondo').hidden) cerrarModal(); });
  window.addEventListener('hashchange', navegar);

  try {
    const perfil = await api.sesionActual();
    perfil ? await entrarApp(perfil) : mostrarAcceso();
  } catch (e) { fallo(e); mostrarAcceso(); }
}

arrancar();
