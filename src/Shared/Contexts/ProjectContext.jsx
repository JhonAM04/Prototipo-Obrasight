import { createContext, useState, useContext, useEffect } from 'react';

// 1. Creamos el contexto
const ProjectContext = createContext();

// 2. Creamos el Provider
export const ProjectProvider = ({ children }) => {
  // Inicializamos el estado leyendo del localStorage para que sobreviva a recargas (F5)
  const [proyectoActivo, setProyectoActivo] = useState(() => {
    const guardado = localStorage.getItem('proyectoActivo');
    return guardado ? JSON.parse(guardado) : null;
  });

  // Cada vez que cambie el proyecto activo, lo guardamos en el localStorage
  useEffect(() => {
    if (proyectoActivo) {
      localStorage.setItem('proyectoActivo', JSON.stringify(proyectoActivo));
    } else {
      localStorage.removeItem('proyectoActivo');
    }
  }, [proyectoActivo]);

  return (
    <ProjectContext.Provider value={{ proyectoActivo, setProyectoActivo }}>
      {children}
    </ProjectContext.Provider>
  );
};

// 3. Hook personalizado para usarlo en cualquier componente
export const useProject = () => useContext(ProjectContext);