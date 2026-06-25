import {supabase} from '../../Lib/Supabase/supabase'

const SupabaseEndpoints = () => {

    const loginUsuario = async (email, password) => {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            })

            if (error) throw error

            // Retornamos data.user que contiene el ID, email, etc.
            return { success: true, user: data.user }

        } catch (error) {
            console.error("Error en el login:", error.message)
            return { success: false, message: error.message }
        }
    }

    const CrearProyecto = async(nuevoObjeto) => {
        try {
            const response = await supabase.from('proyectos').insert([nuevoObjeto]).select()
            return response.data
        } catch (error) {
            throw error.response
        }
    }

    const ListarProyectos = async() => {
        try {
            const response = await supabase.from('proyectos').select('*')
            return response.data
        } catch (error) {
            throw error.response
        }
    }

    const ListarHallazgos = async (proyectoId) => {
        try {
            if (!proyectoId) return []
            // 1. Primero, obtenemos quién es el usuario que está haciendo la petición
            const { data: { user }, error: authError } = await supabase.auth.getUser();

            if (authError || !user) {
                throw new Error("No hay usuario autenticado.");
            }

            // 2. Hacemos el cruce de tablas (!inner) y filtramos
            const { data, error } = await supabase
                .from('hallazgos')
                .select(`
                    *,
                    proyectos!inner(user_id, nombre)
                `)
                .eq('proyectos.user_id', user.id)
                .eq('proyecto_id', proyectoId)
                .order('created_at', { ascending: false }); // Para ver los más recientes primero

            if (error) throw error;

            return data;
        } catch (error) {
            console.error("Error al listar hallazgos:", error);
            throw error;
        }
    }

    return{
        loginUsuario, ListarProyectos, ListarHallazgos, CrearProyecto
    }
}

export default SupabaseEndpoints