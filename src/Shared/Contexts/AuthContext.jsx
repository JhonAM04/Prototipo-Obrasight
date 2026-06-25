import { createContext, useState, useEffect, useContext } from 'react'
import { supabase } from '../../Lib/Supabase/supabase' // Ajusta la ruta a tu cliente

// 1. Creamos el contexto
const AuthContext = createContext()

// 2. Creamos el Proveedor que envolverá la app
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // A. Revisar si hay una sesión activa al cargar la página
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // B. Escuchar cambios (cuando el usuario hace login o logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    })

    // Limpiar la suscripción al desmontar
    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {/* Evitamos renderizar la app hasta saber si el usuario está logueado o no */}
      {!loading && children}
    </AuthContext.Provider>
  )
}

// 3. Hook personalizado para usarlo rapidito en cualquier componente
export const useAuth = () => {
  return useContext(AuthContext)
}