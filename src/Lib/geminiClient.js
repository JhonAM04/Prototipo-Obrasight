import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)

// Función auxiliar para convertir la imagen (File) a Base64, que es como Gemini la lee
const fileToGenerativePart = async (file) => {
  const base64EncodedDataPromise = new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result.split(',')[1])
    reader.readAsDataURL(file)
  })
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  }
}

export const analizarImagenObra = async (file, categoria) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    const imagePart = await fileToGenerativePart(file)

    const prompt = `
      Eres un ingeniero civil y supervisor de seguridad en una obra de construcción.
      Analiza esta imagen enfocándote en la categoría: "${categoria}".
      
      Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta (sin markdown, sin comillas invertidas, sin texto extra):
      {
        "estado_ia": "Crítico" o "Observado" o "Aprobado",
        "observacion_ia": "Descripción breve y técnica del hallazgo",
        "solucion_ia": "Acción correctiva inmediata recomendada"
      }
    `

    const result = await model.generateContent([prompt, imagePart])
    const responseText = result.response.text()
    
    // Convertimos el texto (que forzamos a ser JSON) en un objeto de JS
    const aiData = JSON.parse(responseText.trim())
    
    return aiData

  } catch (error) {
    console.error("Error en Gemini:", error)
    throw new Error("No se pudo analizar la imagen. Intenta de nuevo.")
  }
}