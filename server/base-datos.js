const mysql = require('mysql2/promise');
const { scryptSync, randomBytes, timingSafeEqual } = require('node:crypto');

const conexion = mysql.createPool({
    host: process.env.MYSQLHOST || '127.0.0.1',
    port: Number(process.env.MYSQLPORT || 3307),
    user: process.env.MYSQLUSER || 'root',
    password: process.env.MYSQLPASSWORD || '',
    database: process.env.MYSQLDATABASE || 'academia_crud_js',
    charset: 'utf8mb4',
    // MySQL 8 dentro de la red privada de Railway; no habilitar para hosts públicos.
    allowPublicKeyRetrieval: (process.env.MYSQLHOST || '').endsWith('.railway.internal'),
    connectionLimit: 5
});

function cifrarPassword(password) {
    const sal = randomBytes(16).toString('hex');
    return sal + ':' + scryptSync(password, sal, 64).toString('hex');
}

function verificarPassword(password, guardado) {
    const [sal, hash] = guardado.split(':');
    if (!sal || !hash || hash.length !== 128) return false;
    return timingSafeEqual(scryptSync(password, sal, 64), Buffer.from(hash, 'hex'));
}

async function prepararTablas() {
    await conexion.query(`CREATE TABLE IF NOT EXISTS datos (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        nombres VARCHAR(30) NOT NULL,
        direccion VARCHAR(30) NOT NULL,
        correo VARCHAR(50) NOT NULL,
        comentarios VARCHAR(255) NOT NULL
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conexion.query(`CREATE TABLE IF NOT EXISTS academia (
        usuario VARCHAR(30) PRIMARY KEY,
        password VARCHAR(255) NOT NULL
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);

    const usuario = process.env.ADMIN_USER || 'villarreal';
    const [filas] = await conexion.execute('SELECT usuario FROM academia WHERE usuario = ?', [usuario]);
    if (!filas.length) {
        const password = process.env.ADMIN_PASSWORD;
        if (!password) throw new Error('Configura ADMIN_PASSWORD para crear el usuario inicial.');
        await conexion.execute('INSERT INTO academia (usuario, password) VALUES (?, ?)', [usuario, cifrarPassword(password)]);
    }
}

module.exports = { conexion, prepararTablas, verificarPassword };
