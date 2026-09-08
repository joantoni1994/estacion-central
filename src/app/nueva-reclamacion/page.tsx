'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Loader2 } from 'lucide-react';

function FormularioAcuerdo() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bodegaInicial = searchParams.get('bodega') || '';

  const [bodega, setBodega] = useState(bodegaInicial);
  const [producto, setProducto] = useState('');
  const [cliente, setCliente] = useState('');
  const [tipoAportacion, setTipoAportacion] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardarAcuerdo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bodega.trim() || !tipoAportacion) {
      alert('La Bodega y el Tipo de Aportación son campos obligatorios para establecer el acuerdo.');
      return;
    }

    setGuardando(true);

    try {
      await addDoc(collection(db, 'acuerdos'), {
        bodega: bodega.trim(),
        producto: producto.trim() || 'Toda la bodega',
        cliente: cliente.trim() || 'Todos los clientes',
        tipoAportacion,
        observaciones: observaciones.trim(),
        reclamaciones: [], 
        fechaCreacion: new Date().toISOString(),
        destacado: false
      });
      
      router.push('/'); 
    } catch (error) {
      console.error("Error al guardar en Firebase:", error);
      alert('Error de conexión al guardar el acuerdo en la base de datos.');
      setGuardando(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Nuevo Acuerdo Base</h1>
        <button 
          onClick={() => router.push('/')} 
          className="text-blue-600 hover:text-blue-800 underline font-medium"
        >
          Volver al Dashboard
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8">
        <form onSubmit={guardarAcuerdo} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Bodega *</label>
              <input 
                type="text" 
                value={bodega} 
                onChange={(e) => setBodega(e.target.value)} 
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Nombre de la bodega"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Producto (Opcional)</label>
              <input 
                type="text" 
                value={producto} 
                onChange={(e) => setProducto(e.target.value)} 
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Genérico si se deja en blanco"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Cliente (Opcional)</label>
              <input 
                type="text" 
                value={cliente} 
                onChange={(e) => setCliente(e.target.value)} 
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Todos si se deja en blanco"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Tipo de Aportación *</label>
              <select 
                value={tipoAportacion} 
                onChange={(e) => setTipoAportacion(e.target.value)} 
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                required
              >
                <option value="">Seleccionar...</option>
                <option value="Botellas sin cargo">Botellas sin cargo</option>
                <option value="Rápel">Rápel / Abono financiero</option>
                <option value="Descuento en factura">Descuento en factura</option>
                <option value="Aportación Marketing">Aportación Marketing</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Observaciones</label>
            <textarea 
              value={observaciones} 
              onChange={(e) => setObservaciones(e.target.value)} 
              className="w-full p-3 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
              placeholder="Condiciones, comentarios, cómo te lo abonan..."
            />
          </div>

          <button 
            type="submit" 
            disabled={guardando}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded transition-colors flex justify-center items-center gap-2 disabled:bg-slate-400"
          >
            {guardando ? <Loader2 className="animate-spin" size={20} /> : null}
            {guardando ? 'Guardando...' : 'Guardar Acuerdo en la Nube'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function NuevaReclamacion() {
  return (
    <Suspense fallback={<div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" size={32} /></div>}>
      <FormularioAcuerdo />
    </Suspense>
  );
}