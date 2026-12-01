import React, { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { solicitar } from './api';
import ListaContactos from './pages/ListaContactos';
import EditarContacto from './pages/EditarContacto';

export default function App() {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    useEffect(() => {
        solicitar('/sesion').then(sesion => setUsuario(sesion.usuario))
            .catch(() => setError('No se pudo conectar con el servidor. Recarga la página.'))
            .finally(() => setCargando(false));
    }, []);
    async function salir() {
        try {
            await solicitar('/salir', { method: 'POST' });
            window.location.assign('/login.html');
        } catch (error) { setError(error.message); }
    }
    return <>
        <nav className="navbar navbar-dark bg-dark">
            <div className="container d-flex flex-wrap gap-3">
                <a className="navbar-brand" href="/"><img src="/img/logo.png" width="70" alt="Academia Triunfadores" /></a>
                <div className="d-flex gap-3 align-items-center flex-wrap">
                    <a className="text-white" href="/">Inicio</a>
                    <Link className="text-white" to="/contactos">Contactos registrados</Link>
                    {usuario && <button className="btn btn-outline-light btn-sm" onClick={salir}>Cerrar sesión</button>}
                </div>
            </div>
        </nav>
        <main className="container py-4">
            {error && <div role="alert" className="alert alert-danger">{error}</div>}
            {cargando ? <p role="status">Cargando…</p> : !usuario ?
                <div className="card p-4 mx-auto acceso">
                    <h1 className="h3">Administrar contactos</h1>
                    <p>Ingresa con tu usuario de la Academia para ver los registros.</p>
                    <a className="btn btn-dark" href="/login.html">Iniciar sesión</a>
                </div> : <Routes>
                    <Route path="/" element={<Navigate to="/contactos" replace />} />
                    <Route path="/contactos" element={<ListaContactos />} />
                    <Route path="/contactos/:id/editar" element={<EditarContacto />} />
                    <Route path="*" element={<><h1 className="h3">Página no encontrada</h1><Link to="/contactos">Volver al listado</Link></>} />
                </Routes>}
        </main>
        <footer className="bg-dark text-white text-center p-3 mt-auto">Todos los derechos reservados a Vichennzo Villarreal.</footer>
    </>;
}
