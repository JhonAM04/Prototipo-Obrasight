import { useState, useRef } from 'react'
import { Camera, UploadCloud, RefreshCw, ScanLine, PenTool, X, Eraser, Save} from 'lucide-react'
import {analizarImagenObra} from '../Lib/geminiClient'
import {supabase} from '../Lib/Supabase/supabase'
import { useProject } from '../Shared/Contexts/ProjectContext'
import SignatureCanvas from 'react-signature-canvas'

const AnalisisIA = () => {

  const { proyectoActivo } = useProject()
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [category, setCategory] = useState('fisuras');
  const [iaResult, setIaresult] = useState()
  const [idRegistroActual, setIdRegistroActual] = useState(null)
  const fileInputRef = useRef(null);
  const [modalFirmaOpen, setModalFirmaOpen] = useState(false)
  const [isSubmittingFirma, setIsSubmittingFirma] = useState(false)
  const firmaRef = useRef(null)
  const proyectoIdActivo = proyectoActivo ? proyectoActivo.id : null

  const handleImageCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file); // Guardamos el archivo real para enviarlo luego
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleStartAnalysis = async () => {
    if (!imageFile || !proyectoIdActivo) {
      alert("Falta seleccionar la foto o el proyecto activo.");
      return;
    }
    setIsScanning(true);
    
    try {
      console.log("Enviando a Gemini...");
      const aiResult = await analizarImagenObra(imageFile, category);
      setIaresult(aiResult)
      console.log("Resultado IA:", aiResult);

      console.log("Subiendo foto a Supabase...");
      const fileName = `obra_${Date.now()}_${imageFile.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('evidencias_obrasight')
        .upload(fileName, imageFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('evidencias_obrasight')
        .getPublicUrl(fileName);

      console.log("Guardando hallazgo en BD...");
      const nuevoHallazgo = {
        proyecto_id: proyectoIdActivo,
        foto_url: publicUrl,
        categoria: category,
        sector: "Sector no especificado", // Puedes agregar un input para esto luego
        estado_ia: aiResult.estado_ia,
        observacion_ia: aiResult.observacion_ia,
        solucion_ia: aiResult.solucion_ia,
        // firma_url: se actualizará después en el modal
      };

      const { data: dbData, error: dbError } = await supabase
        .from('hallazgos')
        .insert([nuevoHallazgo])
        .select()
        .single();

      if (dbError) throw dbError;
      setIdRegistroActual(dbData.id)

      alert(`¡Análisis Completado!\nEstado: ${aiResult.estado_ia}\n\nAbrir firma digital...`);

    } catch (error) {
      console.error("Error en el flujo:", error);
      alert("Ocurrió un error en la inspección. Revisa la consola.");
    } finally {
      setIsScanning(false);
    }
  }

  const handleGuardarFirma = async () => {
    if (firmaRef.current.isEmpty()) {
      alert("Por favor, ingrese su firma antes de guardar.");
      return;
    }

    if (!idRegistroActual) {
      alert("Error: No se encontró el registro activo para asociar la firma.");
      return;
    }

    setIsSubmittingFirma(true);

    try {
      // 1. Extraemos la firma del canvas como Base64 y la convertimos a Blob
      const dataUrl = firmaRef.current.getCanvas().toDataURL('image/png')
      const res = await fetch(dataUrl);
      const blob = await res.blob();

      // 2. Subimos la firma a Supabase Storage (Al mismo bucket que usaste antes)
      const fileName = `firma_${idRegistroActual}_${Date.now()}.png`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('evidencias_obrasight')
        .upload(fileName, blob, {
          contentType: 'image/png',
        });

      if (uploadError) throw uploadError;

      // 3. Obtenemos la URL pública de la firma
      const { data: { publicUrl } } = supabase.storage
        .from('evidencias_obrasight')
        .getPublicUrl(fileName);

      // 4. Actualizamos el registro en la tabla hallazgos
      const { error: dbError } = await supabase
        .from('hallazgos')
        .update({ firma_url: publicUrl })
        .eq('id', idRegistroActual);

      if (dbError) throw dbError;

      alert("¡Acta finalizada y firmada con éxito!");
      
      // 5. Limpiamos todo para la siguiente inspección
      setModalFirmaOpen(false);
      setIaresult(null);
      setImagePreview(null);
      // Y opcionalmente redirigir al Dashboard de evidencias usando navigate('/evidencias')

    } catch (error) {
      console.error("Error al guardar la firma:", error);
      alert("Hubo un error al guardar la firma.");
    } finally {
      setIsSubmittingFirma(false);
    }
  };
  
  return (
    <section>
      <div className="p-6 w-full max-w-3xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Inspección por IA</h2>
        <p className="text-gray-500 mb-8">Sube una fotografía de la obra para detectar anomalías</p>

        {/* Tarjeta Principal */}
        <div className="bg-white/90 backdrop-blur-sm p-6 md:p-8 rounded-3xl shadow-lg border border-gray-100">
          
          {/* Zona de Carga / Vista Previa de Imagen */}
          <div className="relative mb-6 group">
            {imagePreview ? (
              // Vista previa de la imagen seleccionada
              <div className="relative rounded-2xl overflow-hidden shadow-inner border border-gray-200 bg-gray-50 h-87.5 flex items-center justify-center">
                <img 
                  src={imagePreview} 
                  alt="Evidencia de obra" 
                  className={`max-w-full max-h-full object-contain transition-all duration-300 ${isScanning ? 'brightness-50' : 'brightness-100'}`}
                />
                
                {/* Animación de Escaneo IA (Solo visible cuando isScanning es true) */}
                {isScanning && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="w-full h-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-scan"></div>
                    <ScanLine size={48} className="text-blue-400 animate-pulse mt-4" />
                    <p className="text-white font-bold mt-2 animate-pulse text-lg tracking-widest">ANALIZANDO...</p>
                  </div>
                )}

                {/* Botón flotante para cambiar foto (Oculto durante el escaneo) */}
                {!isScanning && (
                  <button 
                    onClick={() => fileInputRef.current.click()}
                    className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-full shadow-lg text-gray-700 hover:text-blue-600 hover:scale-105 transition-all"
                    title="Cambiar fotografía"
                  >
                    <RefreshCw size={24} />
                  </button>
                )}
              </div>
            ) : (
              // Estado vacío: Botón grande para subir/tomar foto
              <div 
                onClick={() => fileInputRef.current.click()}
                className="border-3 border-dashed border-gray-300 rounded-2xl bg-gray-50 hover:bg-blue-50 hover:border-blue-400 transition-all cursor-pointer h-87.5 flex flex-col items-center justify-center text-gray-500 hover:text-blue-600"
              >
                <div className="flex gap-4 mb-4">
                  <Camera size={48} strokeWidth={1.5} />
                  <UploadCloud size={48} strokeWidth={1.5} />
                </div>
                <p className="text-lg font-bold">Toca para abrir cámara o subir foto</p>
                <p className="text-sm mt-2 px-8 text-center text-gray-400">Archivos soportados: JPG, PNG. Optimizado para captura móvil en obra.</p>
              </div>
            )}

            {/* Input oculto real que maneja los archivos */}
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" // Esto fuerza a abrir la cámara trasera en móviles
              ref={fileInputRef}
              className="hidden"
              onChange={handleImageCapture}
            />
          </div>

          {/* Selector de Categoría */}
          <div className="mb-6 text-left">
            <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">
              Tipo de Inspección
            </label>
            <div className="relative">
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isScanning}
                className="w-full appearance-none bg-white border-2 border-gray-200 text-gray-700 py-3.5 px-4 pr-8 rounded-xl leading-tight focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-semibold"
              >
                <option value="fisuras">Detección de Fisuras y Grietas</option>
                <option value="compactacion">Análisis de Compactación de Suelos</option>
                <option value="sst">Control de Seguridad y EPP</option>
              </select>
              {/* Ícono personalizado para el select */}
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>

          {/* Botón Analizar */}
          <button 
            onClick={handleStartAnalysis}
            disabled={!imagePreview || isScanning}
            className={`w-full font-bold py-4 rounded-xl shadow-lg transition-all duration-300 text-lg tracking-wide ${
              !imagePreview 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                : isScanning
                  ? 'bg-blue-800 text-white cursor-wait'
                  : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/30 text-white transform hover:-translate-y-1'
            }`}
          >
            {isScanning ? 'PROCESANDO CON IA...' : 'ANALIZAR EVIDENCIA'}
          </button>
          {iaResult && (
            <div className='mt-8 bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex flex-col items-start justify-center gap-5'>
              <h3 className="text-xl font-bold text-gray-800 w-full text-center border-b pb-3 mb-2">Resultados del Análisis</h3>
              
              <div className='flex items-start gap-3 w-full text-left'>
                <h4 className='font-bold text-blue-600 min-w-30'>Estado:</h4>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold shadow-sm ${
                  iaResult.estado_ia === 'Crítico' ? 'bg-red-500 text-white' : 
                  iaResult.estado_ia === 'Observado' ? 'bg-yellow-400 text-yellow-900' : 'bg-green-500 text-white'
                }`}>
                  {iaResult.estado_ia}
                </span>
              </div>
              
              <div className='flex items-start gap-3 w-full text-left'>
                <h4 className='font-bold text-blue-600 min-w-30'>Observación:</h4>
                <p className='text-gray-700 leading-relaxed whitespace-pre-wrap'>{iaResult.observacion_ia}</p>
              </div>
              
              <div className='flex items-start gap-3 w-full text-left'>
                <h4 className='font-bold text-blue-600 min-w-30'>Solución:</h4>
                <p className='text-gray-700 leading-relaxed whitespace-pre-wrap'>{iaResult.solucion_ia}</p>
              </div>

              {/* NUEVO BOTÓN PARA ABRIR LA FIRMA */}
              <button 
                onClick={() => setModalFirmaOpen(true)}
                className="mt-4 w-full flex justify-center items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all duration-200 transform hover:-translate-y-1"
              >
                <PenTool size={20} />
                FIRMAR Y FINALIZAR ACTA
              </button>
            </div>
          )}

        </div>
        {modalFirmaOpen && (
          <div className="fixed inset-0 z-100 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white p-6 rounded-3xl shadow-2xl w-full max-w-125 relative">
              
              <button 
                onClick={() => setModalFirmaOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>

              <h3 className="text-2xl font-bold text-gray-800 mb-2 flex items-center">
                <PenTool className="mr-2 text-blue-600" />
                Firma Digital
              </h3>
              <p className="text-gray-500 text-sm mb-6">Firme en el recuadro inferior para validar la inspección.</p>

              {/* Contenedor del Lienzo de Firma */}
              <div className="border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 overflow-hidden mb-4">
                <SignatureCanvas 
                  ref={firmaRef} 
                  penColor="black"
                  canvasProps={{ className: 'w-full h-[200px] cursor-crosshair' }} 
                />
              </div>

              {/* Botones de Acción */}
              <div className="flex gap-3">
                <button 
                  onClick={() => firmaRef.current.clear()}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-colors"
                >
                  <Eraser size={18} />
                  LIMPIAR
                </button>
                
                <button 
                  onClick={handleGuardarFirma}
                  disabled={isSubmittingFirma}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                >
                  <Save size={18} />
                  {isSubmittingFirma ? 'GUARDANDO...' : 'GUARDAR FIRMA'}
                </button>
              </div>

            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default AnalisisIA