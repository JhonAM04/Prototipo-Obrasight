import Sidebar from '../Components/Sidebar'

const PageLayout = ({children}) => {
  return (
    <div className="flex min-h-screen bg-gray-50/50">
      {/* El Sidebar siempre fijo a la izquierda */}
      <Sidebar />
      
      {/* Contenedor principal donde vivirán tus páginas */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

export default PageLayout