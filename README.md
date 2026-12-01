# Academia Triunfadores — CRUD en JavaScript

Proyecto académico de Vichennzo Villarreal. Conserva las páginas y los recursos visuales de la Academia y agrega crear, listar, editar y eliminar contactos de la tabla `datos`.

## Tecnologías

HTML, CSS, Bootstrap y jQuery en las páginas de la Academia. JavaScript con Node.js, Express y mysql2 en el servidor. React y React Router en la administración de contactos.

## Ejecutar localmente

1. Iniciar MySQL de XAMPP (puerto 3307 en este equipo).
2. Crear una base vacía llamada `academia_crud_js` desde phpMyAdmin.
3. Copiar `.env.example` a `.env` y completar `ADMIN_PASSWORD` y `SESSION_SECRET` con valores privados.
4. Ejecutar `npm ci`, `npm run build` y `npm start`.
5. Abrir `http://localhost:3001/`. Ingresar desde Login para administrar los contactos.

El servidor crea las dos tablas al arrancar. El archivo `database/academia.sql` contiene el mismo esquema si se desea importarlo manualmente. No se necesita PHP para ejecutar esta versión.

## Recorrido para exponer

1. Mostrar Inicio, Nosotros y Galería.
2. En Contactos, enviar un registro ficticio.
3. Entrar en Login con el usuario configurado en `.env` o Railway.
4. Mostrar ese registro en **Contactos registrados**.
5. Usar **Agregar contacto**, **Editar**, **Guardar cambios** y **Eliminar**. Eliminar requiere confirmar el registro elegido.

## Archivos principales

- `server/index.js`: rutas HTTP y cuatro operaciones del CRUD.
- `server/base-datos.js`: conexión MySQL, tablas y usuario de acceso.
- `server/validacion.js`: campos obligatorios, correo y tamaños máximos.
- `src/components/FormularioContacto.jsx`: formulario reutilizado para crear y editar.
- `src/pages/ListaContactos.jsx`: consulta y muestra contactos; permite eliminarlos.
- `src/pages/EditarContacto.jsx`: lee el `id` de la ruta y guarda los cambios.
- `public/`: diseño y páginas de la Academia, conectados al servidor con `fetch`.

## Base de datos y rutas

`datos`: `id`, `nombres`, `direccion`, `correo`, `comentarios`. Se conservan los cuatro campos de Contactos y se añade un identificador único para editar o eliminar exactamente una fila.

`academia`: `usuario`, `password`. Se usa solo para el Login; la contraseña se almacena como una derivación con sal, nunca como texto de acceso público.

| Operación | Ruta | SQL |
|---|---|---|
| Crear | `POST /api/contactos` | `INSERT` |
| Listar | `GET /api/contactos` | `SELECT` |
| Consultar uno | `GET /api/contactos/:id` | `SELECT ... WHERE id = ?` |
| Editar | `PUT /api/contactos/:id` | `UPDATE ... WHERE id = ?` |
| Eliminar | `DELETE /api/contactos/:id` | `DELETE ... WHERE id = ?` |

El formulario público permite crear contactos. Consultar, editar y eliminar requiere iniciar sesión. Los datos viajan con `fetch` y JSON; MySQL los conserva aunque se recargue el navegador.

## Railway y GitHub

Conectar el repositorio a un servicio web de Railway y añadir MySQL. Configurar en el servicio web `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD` y `MYSQLDATABASE` como referencias a MySQL; además `ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET` y `NODE_ENV=production`. Railway proporciona `PORT`. En Settings se configura el comando de construcción `npm run build` (Railway instala las dependencias automáticamente; configurar `NPM_CONFIG_PRODUCTION=false` para disponer de Vite durante la construcción), el arranque `npm start` y la comprobación de salud `/salud`.

No subir `.env`, contraseñas, `node_modules` ni exportaciones con datos personales. Para la presentación utilizar datos ficticios.

## Referencias del curso

Se toma como referencia el [proyecto Perú del profesor](https://github.com/pallin-tecsup/projectperu), las guías 08–09 sobre Node.js y MySQL y las guías 11–13 sobre React y navegación. La relación con los materiales disponibles está en `docs/relacion-con-guias.md`.

## Verificación

`npm test` comprueba entradas inválidas y casos con apóstrofes. El CRUD también debe probarse contra MySQL: crear, consultar, actualizar, eliminar y comprobar que el registro eliminado ya no existe.
