import { useState, useEffect } from 'react'
import endpoints from '../Shared/Hooks/SupabaseEndpoints'
import { useProject } from '../Shared/Contexts/ProjectContext'
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts'
import { FolderOpen } from 'lucide-react'

const Dashboard = () => {

  const { proyectoActivo } = useProject();
  const { ListarHallazgos } = endpoints();
  
  const [hallazgos, setHallazgos] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Traer datos de Supabase cuando cambia el proyecto
  useEffect(() => {
    const traerDatos = async () => {
      setLoading(true);
      if (proyectoActivo) {
        try {
          const data = await ListarHallazgos(proyectoActivo.id);
          setHallazgos(data);
        } catch (error) {
          console.error("Error cargando datos para analítica:", error);
        }
      } else {
        setHallazgos([]);
      }
      setLoading(false);
    };

    traerDatos();
  }, [proyectoActivo]);

  // 2. Pantalla de bloqueo si no hay proyecto activo
  if (!proyectoActivo) {
    return (
      <div className="p-6 w-full max-w-7xl mx-auto flex flex-col items-center justify-center h-[70vh] text-gray-400">
        <FolderOpen size={64} className="mb-4 opacity-50" strokeWidth={1} />
        <h2 className="text-2xl font-bold text-gray-600">Ninguna obra seleccionada</h2>
        <p>Selecciona un proyecto en la pestaña "Mis Proyectos" para ver su analítica.</p>
      </div>
    );
  }

  // 3. Cálculos Dinámicos para los KPIs
  const criticos = hallazgos.filter(h => h.estado_ia === 'Crítico').length;
  const observados = hallazgos.filter(h => h.estado_ia === 'Observado').length;
  const aprobados = hallazgos.filter(h => h.estado_ia === 'Aprobado').length;

  const tiempoAhorrado = (hallazgos.length * 1.5).toFixed(1); 
  const roiEstimado = (criticos * 1500) + (observados * 300);

  // 4. Datos Dinámicos para el gráfico de Dona respetando tus colores
  const pieData = [
    { name: 'Crítico', value: criticos, color: '#FF5630' },
    { name: 'Observado', value: observados, color: '#FF8A00' },
    { name: 'Aprobado', value: aprobados, color: '#36B37E' }
  ];

  // 5. Agrupación dinámica para el gráfico de Líneas (Por fecha)
  const datosAgrupados = hallazgos.reduce((acc, curr) => {
    const fecha = new Date(curr.created_at).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
    const existente = acc.find(item => item.name === fecha);
    
    if (existente) {
      existente.inspecciones += 1;
    } else {
      acc.push({ name: fecha, inspecciones: 1 });
    }
    return acc;
  }, []);

  const lineData = datosAgrupados.reverse();

  return (
    <section>
      <div className="p-6 w-full max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">Indicadores de Desempeño</h2>

        {/* Tarjetas de KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          {/* KPI: ROI */}
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-blue-600">
            <h6 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wider">ROI Estimado</h6>
            <h2 className="text-4xl font-extrabold text-blue-600">${roiEstimado.toLocaleString()}</h2>
          </div>

          {/* KPI: Tiempo Ahorrado */}
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100">
            <h6 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wider">Tiempo Ahorrado</h6>
            <h2 className="text-4xl font-extrabold text-green-500">{tiempoAhorrado}h</h2>
          </div>

          {/* KPI: Observaciones */}
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100">
            <h6 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wider">Observaciones</h6>
            <h2 className="text-4xl font-extrabold text-orange-500">{observados}</h2>
          </div>

          {/* KPI: Alertas Críticas */}
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-red-500">
            <h6 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wider">Alertas Críticas</h6>
            <h2 className="text-4xl font-extrabold text-red-500">{criticos}</h2>
          </div>

        </div>

        {/* Contenedor de Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Gráfico de Líneas */}
          <div className="lg:col-span-7 bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
            <h3 className="text-lg font-bold text-gray-700 mb-6">Evolución de Inspecciones</h3>
            
            {/* FIX: Cambiamos h-75 por h-[300px] para forzar la altura */}
            <div className="w-full h-75">
              {lineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="inspecciones" 
                      stroke="#2563eb" 
                      strokeWidth={4}
                      dot={{ r: 6, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }} 
                      activeDot={{ r: 8 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">Aún no hay inspecciones registradas</div>
              )}
            </div>
          </div>

          {/* Gráfico de Dona */}
          <div className="lg:col-span-5 bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
            <h3 className="text-lg font-bold text-gray-700 mb-6">Estado de Hallazgos</h3>
            
            {/* FIX: Cambiamos h-75 por h-[300px] para forzar la altura */}
            <div className="w-full h-75">
              {hallazgos.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      itemStyle={{ color: '#374151', fontWeight: 'bold' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">Aún no hay hallazgos registrados</div>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Dashboard