-- Crear una base nueva antes de importar este archivo.
-- En Railway se usa la base indicada por MYSQLDATABASE; no cambiar el nombre aquí.
CREATE TABLE IF NOT EXISTS datos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(30) NOT NULL,
    direccion VARCHAR(30) NOT NULL,
    correo VARCHAR(50) NOT NULL,
    comentarios VARCHAR(255) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS academia (
    usuario VARCHAR(30) PRIMARY KEY,
    password VARCHAR(255) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- El servidor crea el usuario inicial desde ADMIN_USER y ADMIN_PASSWORD.
-- Las contraseñas no se incluyen en este archivo ni se publican en GitHub.
