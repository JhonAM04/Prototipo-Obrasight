import { useState } from 'react'
import { HardHat } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {Paths} from '../Router/Routes'
import Backend from '../Shared/Hooks/SupabaseEndpoints'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const {loginUsuario} = Backend()

  const handleLogin = async(e) => {
    e.preventDefault()
    const response = await loginUsuario(email, password)
    if(response.success){
      navigate(Paths.Proyectos)
      return
    }else{
      console.log('Hubo un error al logearse')
      return
    }
    
  }

  return (
    <section>
       <div className="fixed inset-0 z-999 flex items-center justify-center bg-blue-600">
        
        {/* Tarjeta de Login */}
        <div className="bg-white p-8 shadow-2xl w-full max-w-95 rounded-[25px] mx-4">
          
          {/* Encabezado e Ícono */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <HardHat className="text-blue-600" size={56} strokeWidth={1.5} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">ObraSight IA</h3>
            <p className="text-sm text-gray-500 mt-1">Acceso Corporativo</p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleLogin}>
            
            {/* Input Correo */}
            <div className="mb-5">
              <label className="block text-sm font-bold text-gray-600 mb-2">
                Correo
              </label>
              <input
                type="email"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Input Contraseña */}
            <div className="mb-8">
              <label className="block text-sm font-bold text-gray-600 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Botón Ingresar */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
            >
              INGRESAR
            </button>
            
          </form>
        </div>
      </div>
    </section>
  )
}

export default Login