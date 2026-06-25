import {useState, useEffect} from 'react'
import { FolderOpen, PenTool, X, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import endpoints from '../Shared/Hooks/SupabaseEndpoints'
import { useProject } from '../Shared/Contexts/ProjectContext'

const Evidencias = () => {
  const { proyectoActivo } = useProject()
  const {ListarHallazgos} = endpoints()
  const [hallazgos, setHallazgos] = useState([])
  const [modalAbierto, setModalAbierto] = useState(false);
  const [hallazgoSeleccionado, setHallazgoSeleccionado] = useState(null);
  const [modalImagenAbierto, setModalImagenAbierto] = useState(false);
  const [imagenSeleccionada, setImagenSeleccionada] = useState('');
  const [tituloImagen, setTituloImagen] = useState('');

  const proyectoIdActivo = proyectoActivo ? proyectoActivo.id : null

  const TraerDatos = async() => {
    const data = await ListarHallazgos(proyectoIdActivo)
    setHallazgos(data)
    console.log(data)
  }

  const abrirModalDetalle = (log) => {
    setHallazgoSeleccionado(log);
    setModalAbierto(true);
  };

  const verDetalle = (url, titulo) => {
    // Si no hay URL (ej. el registro no tiene firma guardada)
    if (!url) {
      alert(`Aún no se ha registrado una ${titulo.toLowerCase()} para este hallazgo.`);
      return;
    }
    setImagenSeleccionada(url);
    setTituloImagen(titulo);
    setModalImagenAbierto(true);
  };

  useEffect(()=>{
    TraerDatos()
  },[])

  return (
    <section>
      <div className="p-6 w-full max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">Registro de Hallazgos</h2>

        {/* Contenedor de la Tabla (Efecto Glass) */}
        <div className="bg-white/90 backdrop-blur-sm shadow-sm border border-gray-100 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              
              {/* Cabecera de la Tabla */}
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Foto</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Sector</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">IA</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Solución</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Acción</th>
                </tr>
              </thead>

              {/* Cuerpo de la Tabla */}
              <tbody className="divide-y divide-gray-100">
                {hallazgos.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-400">
                        <FolderOpen size={48} className="mb-3 opacity-50" strokeWidth={1} />
                        <p>No hay hallazgos registrados para este proyecto.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  hallazgos.map((log) => (
                    // Se agregó cursor-pointer y el evento onClick a la fila completa
                    <tr 
                      key={log.id} 
                      onClick={() => abrirModalDetalle(log)}
                      className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
                    >
                      
                      {/* Columna: Foto */}
                      <td className="px-6 py-4">
                        <img 
                          src={log.foto_url} 
                          alt="Evidencia" 
                          className="w-16 h-16 rounded-xl object-cover shadow-sm cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation(); // Evita que se abra el modal si tocas la foto
                            verDetalle(log.foto_url, 'Evidencia de Campo');
                          }}
                        />
                      </td>

                      {/* Columna: Sector y Fecha */}
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-800">{log.sector}</div>
                        <div className="text-sm text-gray-500 mt-1">{new Date(log.created_at).toLocaleDateString()}</div>
                      </td>

                      {/* Columna: Resultado IA (TRUNCADO) */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          log.estado_ia === 'Crítico' 
                            ? 'bg-red-100 text-red-700' 
                            : log.estado_ia === 'Observado' // <-- Corregido el log.st
                              ? 'bg-yellow-100 text-yellow-700' 
                              : 'bg-green-100 text-green-700'
                        }`}>
                          {log.estado_ia}
                        </span>
                        {/* TRUNCATE IMPLEMENTADO AQUÍ */}
                        <div className="text-sm text-gray-600 mt-2 max-w-50 truncate" title={log.observacion_ia}>
                          {log.observacion_ia}
                        </div>
                      </td>

                      {/* Columna: Solución (TRUNCADO) */}
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-blue-600 max-w-50 truncate" title={log.solucion_ia}>
                          {log.solucion_ia}
                        </div>
                      </td>

                      {/* Columna: Acción (Ver Acta) */}
                      <td className="px-6 py-4">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation(); // Evita que se abra el modal si tocas el botón
                            verDetalle(log.firma_url, 'Firma Digital de Validación');
                          }}
                          className="flex items-center text-sm font-bold text-gray-600 border-2 border-gray-200 rounded-full px-4 py-2 hover:border-gray-300 hover:bg-white transition-all shadow-sm"
                        >
                          <PenTool size={16} className="mr-2" strokeWidth={2} />
                          Ver Acta
                        </button>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* =========================================
          MODAL DE DETALLE DE HALLAZGO
      ============================================= */}
      {modalAbierto && hallazgoSeleccionado && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white h-150 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col md:flex-row relative">
            
            {/* Botón Cerrar */}
            <button 
              onClick={() => setModalAbierto(false)}
              className="absolute top-4 right-4 bg-white/80 p-2 rounded-full text-gray-500 hover:text-gray-800 shadow-sm transition-colors z-10"
            >
              <X size={20} />
            </button>

            {/* Mitad Izquierda: Imagen Grande */}
            <div className="w-full md:w-1/2 bg-gray-100 h-64 md:h-auto relative">
              <img 
                src={hallazgoSeleccionado.foto_url} 
                alt="Evidencia detallada" 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-extrabold shadow-md ${
                    hallazgoSeleccionado.estado_ia === 'Crítico' ? 'bg-red-500 text-white' : 
                    hallazgoSeleccionado.estado_ia === 'Observado' ? 'bg-yellow-400 text-yellow-900' : 'bg-green-500 text-white'
                }`}>
                  {hallazgoSeleccionado.estado_ia === 'Crítico' ? <AlertTriangle size={16} className="mr-1"/> : 
                   hallazgoSeleccionado.estado_ia === 'Aprobado' ? <CheckCircle2 size={16} className="mr-1"/> : <Info size={16} className="mr-1"/>}
                  {hallazgoSeleccionado.estado_ia.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Mitad Derecha: Detalles de Texto Completos */}
            <div className="w-full md:w-1/2 py-5 px-2 flex flex-col bg-white overflow-y-auto">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Sector</h4>
              <h3 className="text-xl font-bold text-gray-800 mb-6">{hallazgoSeleccionado.sector}</h3>

              <div className="mb-6">
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Observación IA</h4>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100">
                  {hallazgoSeleccionado.observacion_ia}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-2">Solución Recomendada</h4>
                <p className="text-blue-800 font-semibold leading-relaxed bg-blue-50 p-3 rounded-xl border border-blue-100">
                  {hallazgoSeleccionado.solucion_ia}
                </p>
              </div>
            </div>

          </div>
        </div>
      )}
      {modalImagenAbierto && (
        <div className="fixed inset-0 z-110 flex items-center justify-center bg-gray-900/70 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative flex flex-col">
            
            {/* Cabecera del Modal */}
            <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-bold text-gray-800 flex items-center">
                <PenTool size={18} className="mr-2 text-blue-600" />
                {tituloImagen}
              </h3>
              <button 
                onClick={() => setModalImagenAbierto(false)}
                className="bg-white p-1.5 rounded-full text-gray-400 hover:text-gray-800 hover:bg-gray-200 shadow-sm transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Contenedor de la Imagen */}
            <div className="p-6 flex justify-center items-center bg-white min-h-62.5">
              <img 
                src={imagenSeleccionada} 
                alt={tituloImagen} 
                className="max-w-full h-auto max-h-[50vh] object-contain rounded-lg drop-shadow-sm border border-gray-100"
              />
            </div>
            
            {/* Pie del Modal */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button 
                onClick={() => setModalImagenAbierto(false)}
                className="px-6 py-2 bg-gray-800 hover:bg-gray-900 text-white font-bold rounded-xl transition-colors"
              >
                CERRAR
              </button>
            </div>

          </div>
        </div>
      )}
    </section>
  )
}

export default Evidencias