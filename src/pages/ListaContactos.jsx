import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { solicitar } from '../api';
import FormularioContacto from '../components/FormularioContacto';

export default function ListaContactos() {
    const [contactos, setContactos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [eliminando, setEliminando] = useState(null);
    async function cargar() {
        setCargando(true); setError('');
        try { setContactos(await solicitar('/contactos')); }
        catch (error) { setError(error.message); }
        finally { setCargando(false); }
    }
    useEffect(() => { cargar(); }, []);
    async function guardar(datos) {
        await solicitar('/contactos', { method: 'POST', body: JSON.stringify(datos) });
        setMensaje('Contacto registrado correctamente.');
        await cargar();
    }
    async function eliminar(contacto) {
        if (!window.confirm(`¿Eliminar el contacto de ${contacto.nombres}?`)) return;
        setEliminando(contacto.id); setError(''); setMensaje('');
        try {
            await solicitar('/contactos/' + contacto.id, { method: 'DELETE' });
            setMensaje('Contacto eliminado correctamente.');
            await cargar();
        } catch (error) { setError(error.message); }
        finally { setEliminando(null); }
    }
    return <>
        <h1 className="h3 text-center mb-4">CONTACTOS REGISTRADOS</h1>
        {mensaje && <div role="status" className="alert alert-success">{mensaje}</div>}
        <FormularioContacto guardar={guardar} />
        <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
            <h2 className="h5 mb-0">Listado de contactos</h2>
            <button className="btn btn-outline-dark btn-sm" onClick={cargar} disabled={cargando}>Actualizar listado</button>
        </div>
        {error && <div role="alert" className="alert alert-danger">{error} <a href="/login.html">Iniciar sesión</a></div>}
        {cargando ? <p role="status">Cargando contactos…</p> : <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
                <thead className="table-dark"><tr>{['ID', 'Nombres', 'Dirección', 'Correo', 'Comentarios', 'Acciones'].map(titulo => <th scope="col" key={titulo}>{titulo}</th>)}</tr></thead>
                <tbody>{contactos.length === 0 ? <tr><td colSpan="6" className="text-center py-4">Aún no hay contactos registrados.</td></tr> : contactos.map(contacto => <tr key={contacto.id}>
                    <td>{contacto.id}</td><td>{contacto.nombres}</td><td>{contacto.direccion}</td><td>{contacto.correo}</td><td className="comentario">{contacto.comentarios}</td>
                    <td><div className="d-flex gap-2">
                        <Link className="btn btn-outline-primary btn-sm" to={`/contactos/${contacto.id}/editar`}>Editar</Link>
                        <button className="btn btn-outline-danger btn-sm" disabled={eliminando === contacto.id} onClick={() => eliminar(contacto)}>{eliminando === contacto.id ? 'Eliminando…' : 'Eliminar'}</button>
                    </div></td>
                </tr>)}</tbody>
            </table>
        </div>}
    </>;
}
