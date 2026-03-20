import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { Navigation } from 'lucide-react'

export default function GuideHome() {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleStartTour = async () => {
    if (!name.trim()) {
      alert('Por favor ingresa tu nombre de guía')
      return
    }
    
    setLoading(true)
    
    try {
      const expiresAt = new Date()
      expiresAt.setHours(expiresAt.getHours() + 5) // 5 hours timer

      const tour = await api.createTour(name, expiresAt.toISOString())
      
      // Save tour info to local storage
      localStorage.setItem('activeTour', JSON.stringify(tour))
      navigate('/guide/tour')
      
    } catch (err) {
      console.error(err)
      alert(err.message || 'Error al iniciar el tour. Verifica la conexión con el servidor PHP.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        {/* Same UI as before */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden p-8 space-y-8">
        <div className="flex justify-center">
          <div className="bg-blue-100 p-4 rounded-full">
            <Navigation className="w-12 h-12 text-blue-600" />
          </div>
        </div>
        
        <div>
          <h1 className="text-3xl font-bold font-sans text-gray-900">Guía en Vivo</h1>
          <p className="text-gray-500 mt-2">Comparte tu ubicación con tus turistas de forma segura durante 5 horas.</p>
        </div>

        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="Tu nombre (Ej: Juan Perez)" 
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-lg text-center"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button 
            onClick={handleStartTour}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg transition duration-200 flex justify-center items-center text-xl uppercase tracking-wide disabled:opacity-50"
          >
            {loading ? 'Iniciando...' : 'Iniciar Tour (5h)'}
          </button>
        </div>
      </div>
    </div>
  )
}
