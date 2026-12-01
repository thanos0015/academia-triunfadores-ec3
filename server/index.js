const express = require('express');
const cookieSession = require('cookie-session');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { conexion, prepararTablas, verificarPassword } = require('./base-datos');
const { validarContacto } = require('./validacion');
const app = express();
const raiz = path.join(__dirname, '..');

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
    throw new Error('Configura SESSION_SECRET en Railway.');
}
app.use(cookieSession({
    name: 'academia.sesion',
    keys: [process.env.SESSION_SECRET || randomBytes(32).toString('hex')],
    maxAge: 2 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
}));

// Las consultas del CRUD requieren haber ingresado con un usuario de academia.
function requiereSesion(req, res, next) {
    if (!req.session?.usuario) return res.status(401).json({ mensaje: 'Inicia sesión para administrar contactos.' });
    next();
}
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origen = req.get('Origin');
    if (req.method !== 'GET' && origen && origen !== `${req.protocol}://${req.get('host')}`) {
        return res.status(403).json({ mensaje: 'Origen no permitido.' });
    }
    next();
});
app.get('/api/sesion', (req, res) => res.json({ usuario: req.session?.usuario || null }));
app.post('/api/ingresar', async (req, res) => {
    const { usuario, password } = req.body;
    if (typeof usuario !== 'string' || typeof password !== 'string' || usuario.length > 30 || password.length > 200) {
        return res.status(400).json({ mensaje: 'Revisa el usuario y la contraseña.' });
    }
    const [filas] = await conexion.execute('SELECT usuario, password FROM academia WHERE usuario = ?', [usuario]);
    if (!filas.length || !verificarPassword(password, filas[0].password)) {
        return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos.' });
    }
    req.session = { usuario: filas[0].usuario };
    res.json({ usuario: filas[0].usuario });
});
app.post('/api/salir', (req, res) => { req.session = null; res.status(204).end(); });

// CREATE: el formulario público y el formulario del CRUD guardan en la misma tabla.
app.post('/api/contactos', async (req, res) => {
    const { datos, errores } = validarContacto(req.body);
    if (Object.keys(errores).length) return res.status(400).json({ mensaje: 'Revisa los campos.', errores });
    const { nombres, direccion, correo, comentarios } = datos;
    const [resultado] = await conexion.execute(
        'INSERT INTO datos (nombres, direccion, correo, comentarios) VALUES (?, ?, ?, ?)',
        [nombres, direccion, correo, comentarios]
    );
    res.status(201).json({ id: resultado.insertId, mensaje: 'Contacto registrado correctamente.' });
});
// READ: listar y consultar un contacto por su identificador.
app.get('/api/contactos', requiereSesion, async (req, res) => {
    const [filas] = await conexion.query('SELECT * FROM datos ORDER BY id DESC');
    res.json(filas);
});
app.get('/api/contactos/:id', requiereSesion, async (req, res) => {
    if (!/^[1-9]\d*$/.test(req.params.id)) return res.status(400).json({ mensaje: 'Identificador inválido.' });
    const [filas] = await conexion.execute('SELECT * FROM datos WHERE id = ?', [req.params.id]);
    if (!filas.length) return res.status(404).json({ mensaje: 'Contacto no encontrado.' });
    res.json(filas[0]);
});
// UPDATE: los parámetros ? separan los valores de la instrucción SQL.
app.put('/api/contactos/:id', requiereSesion, async (req, res) => {
    if (!/^[1-9]\d*$/.test(req.params.id)) return res.status(400).json({ mensaje: 'Identificador inválido.' });
    const { datos, errores } = validarContacto(req.body);
    if (Object.keys(errores).length) return res.status(400).json({ mensaje: 'Revisa los campos.', errores });
    const { nombres, direccion, correo, comentarios } = datos;
    const [resultado] = await conexion.execute(
        'UPDATE datos SET nombres = ?, direccion = ?, correo = ?, comentarios = ? WHERE id = ?',
        [nombres, direccion, correo, comentarios, req.params.id]
    );
    if (!resultado.affectedRows) return res.status(404).json({ mensaje: 'Contacto no encontrado.' });
    res.json({ mensaje: 'Contacto actualizado correctamente.' });
});
// DELETE: se elimina exclusivamente el id seleccionado.
app.delete('/api/contactos/:id', requiereSesion, async (req, res) => {
    if (!/^[1-9]\d*$/.test(req.params.id)) return res.status(400).json({ mensaje: 'Identificador inválido.' });
    const [resultado] = await conexion.execute('DELETE FROM datos WHERE id = ?', [req.params.id]);
    if (!resultado.affectedRows) return res.status(404).json({ mensaje: 'Contacto no encontrado.' });
    res.status(204).end();
});
app.use('/api', (req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada.' }));
app.get('/salud', async (req, res) => { await conexion.query('SELECT 1'); res.json({ estado: 'ok' }); });
app.get(['/usuarios', '/pagina.html'], (req, res) => res.redirect('/gestion/contactos'));
app.use('/gestion', express.static(path.join(raiz, 'dist')));
app.get(['/gestion', '/gestion/{*ruta}'], (req, res) => res.sendFile(path.join(raiz, 'dist', 'index.html')));
app.use(express.static(path.join(raiz, 'public')));
app.use((req, res) => res.status(404).send('Página no encontrada. <a href="/">Volver al inicio</a>'));
app.use((error, req, res, next) => {
    console.error(error.code || error.message);
    const estado = error.status === 400 || error.status === 413 ? error.status : 500;
    res.status(estado).json({ mensaje: estado === 500 ? 'No se pudo completar la operación. Inténtalo nuevamente.' : 'Solicitud inválida.' });
});

prepararTablas().then(() => {
    const puerto = Number(process.env.PORT || 3001);
    app.listen(puerto, '0.0.0.0', () => console.log('Academia lista en el puerto ' + puerto));
}).catch(error => { console.error('No se pudo iniciar:', error.code || error.message); process.exit(1); });
