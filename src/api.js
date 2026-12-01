export async function solicitar(ruta, opciones = {}) {
    const respuesta = await fetch('/api' + ruta, {
        ...opciones,
        headers: { 'Content-Type': 'application/json', ...opciones.headers }
    });
    if (respuesta.status === 204) return null;
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(resultado.mensaje || 'No se pudo completar la operación.');
        error.estado = respuesta.status;
        error.campos = resultado.errores;
        throw error;
    }
    return resultado;
}
