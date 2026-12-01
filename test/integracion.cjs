// Ejecutar con un servidor de prueba iniciado. Crea y elimina únicamente su propio contacto ficticio.
const assert = require('node:assert/strict');
const base = process.env.TEST_URL || 'http://localhost:3001';
let cookies = '';
let id;
async function solicitar(ruta, metodo = 'GET', datos, autenticado = false, extra = {}) {
    const respuesta = await fetch(base + '/api' + ruta, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', ...(autenticado ? { Cookie: cookies } : {}), ...extra },
        body: datos === undefined ? undefined : JSON.stringify(datos)
    });
    const nuevas = respuesta.headers.getSetCookie();
    if (nuevas.length) cookies = nuevas.map(cookie => cookie.split(';')[0]).join('; ');
    const texto = await respuesta.text();
    return { estado: respuesta.status, datos: texto ? JSON.parse(texto) : null };
}
async function ingresar() {
    return solicitar('/ingresar', 'POST', { usuario: process.env.ADMIN_USER || 'villarreal', password: process.env.ADMIN_PASSWORD });
}
async function verificar() {
    assert.ok(process.env.ADMIN_PASSWORD, 'Configura ADMIN_PASSWORD para ejecutar la prueba.');
    assert.equal((await solicitar('/contactos')).estado, 401);
    assert.equal((await solicitar('/ingresar', 'POST', { usuario: "' OR 1=1 --", password: 'no-valida' })).estado, 401);
    assert.equal((await solicitar('/contactos', 'POST', { nombres: 'Incompleto' })).estado, 400);
    console.log('OK: protege el listado y rechaza credenciales y formularios inválidos.');

    const contacto = { nombres: 'Prueba ' + Date.now(), direccion: 'Calle Demo', correo: 'prueba@example.com', comentarios: "O'Connor <b>Texto de prueba</b>" };
    const creado = await solicitar('/contactos', 'POST', contacto);
    assert.equal(creado.estado, 201);
    id = creado.datos.id;
    assert.equal((await ingresar()).estado, 200);
    const listado = await solicitar('/contactos', 'GET', undefined, true);
    assert.ok(listado.datos.some(fila => fila.id === id));
    assert.equal((await solicitar('/contactos/' + id, 'GET', undefined, true)).datos.comentarios, contacto.comentarios);
    console.log('OK: Contactos guarda en MySQL y el CRUD lee el mismo registro.');

    contacto.nombres += ' Editado';
    assert.equal((await solicitar('/contactos/' + id, 'PUT', contacto, true)).estado, 200);
    assert.equal((await solicitar('/contactos/' + id, 'GET', undefined, true)).datos.nombres, contacto.nombres);
    assert.equal((await solicitar('/contactos/' + id, 'PUT', { ...contacto, nombres: 'a'.repeat(31) }, true)).estado, 400);
    console.log('OK: editar persiste los cambios y respeta las longitudes de MySQL.');

    assert.equal((await solicitar('/contactos/' + id, 'DELETE')).estado, 401);
    assert.equal((await solicitar('/contactos/' + id, 'DELETE', undefined, true, { Origin: 'https://otro-sitio.example' })).estado, 403);
    assert.equal((await solicitar('/contactos/' + id, 'DELETE', undefined, true)).estado, 204);
    assert.equal((await solicitar('/contactos/' + id, 'GET', undefined, true)).estado, 404);
    id = null;
    assert.equal((await solicitar('/salir', 'POST', {}, true)).estado, 204);
    assert.equal((await solicitar('/contactos', 'GET', undefined, true)).estado, 401);
    console.log('OK: eliminar afecta solo al contacto elegido; cerrar sesión protege el acceso.');
}
verificar().catch(async error => {
    console.error(error);
    if (id) {
        try { await ingresar(); await solicitar('/contactos/' + id, 'DELETE', undefined, true); }
        catch { console.error('Revisar el contacto ficticio de prueba: ' + id); }
    }
    process.exitCode = 1;
});
