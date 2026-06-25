import {useState, useEffect} from 'react'
import { Building2, Plus, CheckCircle2 } from 'lucide-react'
import ModalProyectos from '../Shared/Components/ModalProyecto'
import Backend from '../Shared/Hooks/SupabaseEndpoints'
import {useProject} from '../Shared/Contexts/ProjectContext'

const Proyectos = () => {
  const {ListarProyectos} = Backend()
  const [modalProyecto, setModalProyecto] = useState(false)
  const [proyectos, setProyectos] = useState([])

  const { proyectoActivo, setProyectoActivo } = useProject();

  // 3. El banner ahora lee directamente de nuestro estado global
  const activeProjectName = proyectoActivo ? proyectoActivo.nombre : "Ninguna obra seleccionada";

  const traerDatos = async() => {
    const data = await ListarProyectos()
    setProyectos(data)
  }

  useEffect(()=>{
    traerDatos()
    console.log(proyectos)
  },[])

  return (
    <section>
      <div className="p-6 w-full max-w-7xl mx-auto">
        {/* Banner de Obra Activa */}
        <div className="bg-blue-50 border border-blue-100 flex justify-between items-center mb-8 p-4 rounded-2xl shadow-sm">
          <div className="flex items-center text-blue-800">
            <Building2 className="mr-3 text-blue-600" size={24} strokeWidth={1.5} />
            <span className="text-base">Obra Activa:</span>
            <strong className="ml-2 text-lg">{activeProjectName}</strong>
          </div>
          <button 
            onClick={() => setProyectoActivo(null)} 
            className="px-5 py-1.5 text-sm font-bold text-blue-600 border-2 border-blue-600 rounded-full hover:bg-blue-100 transition-colors"
          >
            Cambiar
          </button>
        </div>

        {/* Sección Mis Proyectos */}
        <section id="view-projects">
          
          {/* Cabecera y Botón Nueva Obra */}
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800">Mis Proyectos</h2>
            <button 
              onClick={() => setModalProyecto(true)} 
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-full shadow-md hover:shadow-lg transition-all duration-200"
            >
              <Plus size={20} className="mr-2" strokeWidth={2.5} />
              NUEVA OBRA
            </button>
          </div>

          {/* Contenedor de la Lista de Proyectos (Grid Responsivo) */}
         <div id="project-list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {proyectos.map(p => {
              // Variable auxiliar para saber si esta tarjeta es la activa
              const isActivo = proyectoActivo?.id === p.id;

              return (
                <div 
                  key={p.id}
                  // Le quité el onClick a la tarjeta entera para que la acción sea exclusiva del botón
                  className={`flex flex-col gap-2 justify-center items-center p-5 rounded-2xl shadow border transition-all duration-200 ${
                    isActivo 
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' 
                      : 'border-gray-100 bg-white hover:border-blue-300 hover:shadow-md'
                  }`}
                >
                  <h2 className='font-bold text-xl text-center text-gray-800'>{p.nombre}</h2>
                  <p className='text-gray-500 text-center text-sm'>{p.ubicacion}</p>
                  <p className={`border p-1 px-3 rounded-lg text-xs font-bold mt-1 ${p.estado === 'Activo' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600'}`}>
                    {p.estado}
                  </p>
                  
                  {/* NUEVO CONTENEDOR DEL BOTÓN */}
                  <div className="w-full mt-4">
                    {isActivo ? (
                      // Botón estado: SELECCIONADO
                      <button 
                        disabled
                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-100 text-blue-700 font-bold rounded-xl border border-blue-200 cursor-default"
                      >
                        <CheckCircle2 size={18} strokeWidth={2.5} />
                        SELECCIONADO
                      </button>
                    ) : (
                      // Botón estado: SELECCIONAR
                      <button 
                        onClick={() => setProyectoActivo(p)}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors duration-200 transform hover:-translate-y-0.5"
                      >
                        SELECCIONAR
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          
        </section>
      </div>
      <ModalProyectos isOpen={modalProyecto} onClose={()=>setModalProyecto(false)} onProjectCreated={traerDatos} />
    </section>
  )
}

export default Proyectos