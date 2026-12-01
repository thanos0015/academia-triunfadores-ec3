import React, { useState } from 'react';

const vacio = { nombres: '', direccion: '', correo: '', comentarios: '' };
export default function FormularioContacto({ inicial = vacio, guardar, editando = false }) {
    const [datos, setDatos] = useState(inicial);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [enviando, setEnviando] = useState(false);
    function cambiar(evento) {
        setDatos({ ...datos, [evento.target.name]: evento.target.value });
    }
    async function enviar(evento) {
        evento.preventDefault();
        setEnviando(true); setErrores({}); setMensaje('');
        try {
            await guardar(datos);
            if (!editando) setDatos({ ...vacio });
        } catch (error) {
            setErrores(error.campos || {});
            setMensaje(error.message);
        } finally { setEnviando(false); }
    }
    return <form onSubmit={enviar} className="card card-body mb-4">
        <h2 className="h5">{editando ? 'Datos del contacto' : 'Registrar contacto'}</h2>
        {mensaje && <div role="alert" className="alert alert-danger">{mensaje}</div>}
        <div className="row g-3">
            {[
                ['nombres', 'Apellidos y nombres', 30, 'text'],
                ['direccion', 'Dirección', 30, 'text'],
                ['correo', 'Correo', 50, 'email']
            ].map(([campo, etiqueta, limite, tipo]) => <div className="col-md-4" key={campo}>
                <label className="form-label" htmlFor={campo}>{etiqueta}</label>
                <input id={campo} name={campo} type={tipo} value={datos[campo]} onChange={cambiar} maxLength={limite} required className={'form-control' + (errores[campo] ? ' is-invalid' : '')} />
                {errores[campo] && <div className="invalid-feedback">{errores[campo]}</div>}
            </div>)}
            <div className="col-12">
                <label className="form-label" htmlFor="comentarios">Comentarios</label>
                <textarea id="comentarios" name="comentarios" rows="3" value={datos.comentarios} onChange={cambiar} maxLength={255} required className={'form-control' + (errores.comentarios ? ' is-invalid' : '')} />
                {errores.comentarios && <div className="invalid-feedback">{errores.comentarios}</div>}
            </div>
            <div className="col-12 d-flex gap-2">
                <button className="btn btn-dark" disabled={enviando}>{enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Agregar contacto'}</button>
                <button type="button" className="btn btn-outline-secondary" disabled={enviando} onClick={() => { setDatos(inicial); setErrores({}); setMensaje(''); }}>Limpiar</button>
            </div>
        </div>
    </form>;
}
