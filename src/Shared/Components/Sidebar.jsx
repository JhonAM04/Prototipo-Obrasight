import { NavLink, useNavigate } from 'react-router-dom'
import { Building2, TrendingUp, Database, Cpu, LogOut } from 'lucide-react'
import {Paths} from '../../Router/Routes'

const Sidebar = () => {

  const navigate = useNavigate()

  const handleLogout = () => {
    // Aquí luego meteremos la lógica de supabase.auth.signOut()
    console.log("Cerrando sesión...")
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `flex items-center px-4 py-3 mb-2 rounded-xl font-bold transition-all duration-200 ${
      isActive
        ? 'bg-blue-600 text-white shadow-md'
        : 'text-gray-500 hover:bg-blue-50 hover:text-blue-600'
    }`

  return (
    <aside className="w-64 bg-white border-r border-gray-100 shadow-sm h-screen flex flex-col sticky top-0 shrink-0">
      
      {/* Cabecera del Sidebar */}
      <div className="p-6 border-b border-gray-100">
        <h4 className="text-2xl font-extrabold text-blue-600 tracking-tight mb-0">
          ObraSight <span className="text-orange-500">IA</span>
        </h4>
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        
        {/* Usamos el path exacto "/" para Mis Proyectos según tu Router */}
        <NavLink to={Paths.Proyectos} className={navLinkClass}>
          <Building2 size={20} className="mr-3" strokeWidth={2} />
          Mis Proyectos
        </NavLink>
        
        <NavLink to={Paths.Dashboard} className={navLinkClass}>
          <TrendingUp size={20} className="mr-3" strokeWidth={2} />
          Analítica Global
        </NavLink>
        
        <NavLink to={Paths.Evidencias} className={navLinkClass}>
          <Database size={20} className="mr-3" strokeWidth={2} />
          Evidencias
        </NavLink>
        
        <NavLink to={Paths.AnalisisIA} className={navLinkClass}>
          <Cpu size={20} className="mr-3" strokeWidth={2} />
          Inspección IA
        </NavLink>

        <hr className="my-6 border-gray-100" />

        {/* Botón de Salir */}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-3 rounded-xl font-bold text-red-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
        >
          <LogOut size={20} className="mr-3" strokeWidth={2} />
          Salir
        </button>
        
      </nav>
    </aside>
  )
}

export default Sidebar