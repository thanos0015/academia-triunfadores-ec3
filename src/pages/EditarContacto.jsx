import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { solicitar } from '../api';
import FormularioContacto from '../components/FormularioContacto';

export default function EditarContacto() {
    const { id } = useParams();
    const navegar = useNavigate();
    const [contacto, setContacto] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => {
        let activo = true;
        setContacto(null); setError('');
        solicitar('/contactos/' + id).then(datos => { if (activo) setContacto(datos); })
            .catch(error => { if (activo) setError(error.message); });
        return () => { activo = false; };
    }, [id]);
    async function guardar(datos) {
        await solicitar('/contactos/' + id, { method: 'PUT', body: JSON.stringify(datos) });
        navegar('/contactos');
    }
    return <>
        <h1 className="h3 mb-4">Editar contacto</h1>
        {error ? <div role="alert" className="alert alert-danger">{error}</div> : contacto ?
            <FormularioContacto key={contacto.id} inicial={contacto} guardar={guardar} editando /> : <p role="status">Cargando contacto…</p>}
        <Link to="/contactos" className="btn btn-outline-secondary">Volver al listado</Link>
    </>;
}
