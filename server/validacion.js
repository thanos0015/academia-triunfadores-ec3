function validarContacto(entrada = {}) {
    const datos = {};
    const errores = {};
    const limites = { nombres: 30, direccion: 30, correo: 50, comentarios: 255 };
    for (const [campo, limite] of Object.entries(limites)) {
        datos[campo] = typeof entrada[campo] === 'string' ? entrada[campo].trim() : '';
        if (!datos[campo]) errores[campo] = 'Este campo es obligatorio.';
        else if (datos[campo].length > limite) errores[campo] = `Máximo ${limite} caracteres.`;
    }
    if (datos.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
        errores.correo = 'Escribe un correo válido.';
    }
    return { datos, errores };
}

module.exports = { validarContacto };
