import AppRoutes from './Router/AppRoutes'
import './App.css'
import {AuthProvider} from './Shared/Contexts/AuthContext'
import {ProjectProvider} from './Shared/Contexts/ProjectContext'

function App() {

  return (
    <>
      <AuthProvider>
        <ProjectProvider>
          <AppRoutes />
        </ProjectProvider>
      </AuthProvider>
    </>
  )
}

export default App
