import { useState } from 'react'
import { Building2, MapPin, X, Loader2 } from 'lucide-react'
import {supabase} from '../../Lib/Supabase/supabase'
import Backend from '../Hooks/SupabaseEndpoints'

const ModalProyecto = ({ isOpen, onClose, onProjectCreated }) => {
  const {CrearProyecto} = Backend()
  const [nombre, setNombre] = useState('')
  const [ubicacion, setUbicacion] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen) return null

  const handleSave = async (e) => {
    e.preventDefault()
    
    // Validación rápida
    if (!nombre.trim() || !ubicacion.trim()) {
      alert('Por favor llena todos los campos')
      return
    }

    setIsSubmitting(true)

    try {

      const { data: { user }, error: authError } = await supabase.auth.getUser()

      const nuevoObjeto = {
        nombre: nombre,
        ubicacion: ubicacion,
        estado: 'Activo',
        user_id: user.id
      }

      const data = await CrearProyecto(nuevoObjeto)
      
      console.log("¡Proyecto creado con éxito en Supabase!", data)
      
      setNombre('')
      setUbicacion('')
      
      if (onProjectCreated) onProjectCreated()
      
      onClose()

    } catch (error) {
      console.error("Error al guardar en Supabase:", error)
      alert("Hubo un error al crear el proyecto. Revisa la consola.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    // Overlay (Fondo oscuro con desenfoque)
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      
      {/* Contenedor del Modal (Efecto Glass) */}
      <div className="bg-white/95 backdrop-blur-md p-6 rounded-2xl shadow-2xl w-full max-w-100 relative">
        
        {/* Botón de cerrar superior derecho */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors"
        >
          <X size={20} />
        </button>

        <h4 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <Building2 className="mr-2 text-blue-600" size={24} />
          Registrar Proyecto
        </h4>

        <form onSubmit={handleSave}>
          {/* Input: Nombre de la obra */}
          <div className="mb-4 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Building2 size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Nombre de la obra"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          {/* Input: Ubicación */}
          <div className="mb-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MapPin size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Ubicación"
              value={ubicacion}
              onChange={(e) => setUbicacion(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          {/* Botones */}
          <div className="flex flex-col gap-3">
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'CREAR'}
            </button>
            
            <button 
              type="button" 
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 font-bold py-2.5 rounded-xl transition-all duration-200"
            >
              CANCELAR
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ModalProyecto;