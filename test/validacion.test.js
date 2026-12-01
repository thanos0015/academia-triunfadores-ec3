const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validarContacto } = require('../server/validacion');
const valido = { nombres: "Ana O'Connor", direccion: 'Calle Uno', correo: 'prueba@example.com', comentarios: '<script>Prueba</script>' };

test('conserva apóstrofes y texto para consultas parametrizadas', () => {
    const resultado = validarContacto(valido);
    assert.deepEqual(resultado.errores, {});
    assert.equal(resultado.datos.nombres, valido.nombres);
    assert.equal(resultado.datos.comentarios, valido.comentarios);
});
test('rechaza campos ausentes, correo inválido y valores fuera del tamaño SQL', () => {
    assert.equal(Object.keys(validarContacto({}).errores).length, 4);
    const resultado = validarContacto({ ...valido, nombres: 'a'.repeat(31), correo: 'no-es-correo', comentarios: 'a'.repeat(256) });
    assert.deepEqual(Object.keys(resultado.errores).sort(), ['comentarios', 'correo', 'nombres']);
});
test('un cuerpo con tipos inesperados no produce una excepción', () => {
    const resultado = validarContacto({ nombres: {}, direccion: [], correo: null, comentarios: 5 });
    assert.equal(Object.keys(resultado.errores).length, 4);
});
