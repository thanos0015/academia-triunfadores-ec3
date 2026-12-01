// Los formularios de la Academia se comunican con Express usando fetch.
const formulario = document.querySelector('form[data-api]');
if (formulario) {
    const aviso = document.getElementById('aviso');
    const boton = formulario.querySelector('[type="submit"], button');
    formulario.addEventListener('submit', async evento => {
        evento.preventDefault();
        boton.disabled = true;
        aviso.className = 'alert d-none';
        try {
            const datos = Object.fromEntries(new FormData(formulario));
            const respuesta = await fetch(formulario.dataset.api, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
            });
            const resultado = await respuesta.json();
            if (!respuesta.ok) throw new Error(Object.values(resultado.errores || {}).join(' ') || resultado.mensaje);
            if (formulario.dataset.api === '/api/ingresar') {
                window.location.assign('/gestion/contactos');
            } else {
                formulario.reset();
                aviso.textContent = 'Datos enviados correctamente.';
                aviso.className = 'alert alert-success';
                aviso.focus();
            }
        } catch (error) {
            aviso.textContent = error.message || 'No se pudo enviar. Inténtalo nuevamente.';
            aviso.className = 'alert alert-danger';
            aviso.focus();
        } finally { boton.disabled = false; }
    });
}
