import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { MapPin, Clock, XCircle, Share2, AlertTriangle, Fingerprint } from 'lucide-react'

export default function GuideActiveTour() {
  const [tour, setTour] = useState(null)
  const [timeLeft, setTimeLeft] = useState('')
  const [locationInfo, setLocationInfo] = useState({ lat: null, lng: null, accuracy: null })
  const [isManualMode, setIsManualMode] = useState(false)
  const [statusMsg, setStatusMsg] = useState('Esperando ubicación...')
  const watchIdRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    // Load active tour
    const stored = localStorage.getItem('activeTour')
    if (!stored) {
      navigate('/guide')
      return
    }
    const parsed = JSON.parse(stored)
    setTour(parsed)

    // Countdown Timer
    const timer = setInterval(() => {
      const expiresAt = new Date(parsed.expires_at).getTime()
      const now = new Date().getTime()
      const distance = expiresAt - now

      if (distance < 0) {
        clearInterval(timer)
        handleEndTour(parsed.id)
      } else {
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
        const s = Math.floor((distance % (1000 * 60)) / 1000)
        setTimeLeft(`${h}h ${m}m ${s}s`)
      }
    }, 1000)

    return () => {
      clearInterval(timer)
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current)
    }
  }, [navigate])

  useEffect(() => {
    if (!tour || isManualMode) return

    if (!('geolocation' in navigator)) {
      setStatusMsg('La geolocalización no es soportada por tu navegador.')
      return
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords
        setLocationInfo({ lat: latitude, lng: longitude, accuracy })
        setStatusMsg(`En vivo (Precisión: ${Math.round(accuracy)}m)`)

        try {
          // Upsert to locations table via PHP API
          await api.upsertLocation(tour.id, latitude, longitude)
        } catch (err) {
          console.error('Error syncing location:', err)
        }
      },
      (err) => {
        console.warn('Geo error:', err)
        if (err.code === err.PERMISSION_DENIED) {
          setStatusMsg('Permiso de ubicación denegado. Usa el modo manual.')
        } else {
          setStatusMsg('Error obteniendo ubicación GPS.')
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )

    return () => {
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current)
    }
  }, [tour, isManualMode])

  const handleEndTour = async (tourIdToClose = tour?.id) => {
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current)
    
    try {
      if (tourIdToClose) {
        await api.endTour(tourIdToClose)
      }
    } catch (err) {
      console.error(err)
    }
    
    localStorage.removeItem('activeTour')
    navigate('/guide')
  }

  const handleManualCheckIn = async () => {
    if (!locationInfo.lat) {
      alert("Espera un momento a obtener al menos una ubicación inicial o ingresa coordenadas estáticas.")
      return
    }
    
    setIsManualMode(true)
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    
    setStatusMsg('Modo Check-in Manual Activo (GPS apagado)')
    
    try {
      await api.upsertLocation(tour.id, locationInfo.lat, locationInfo.lng)
      alert("Check-in enviado exitosamente.")
    } catch (err) {
      console.error(err)
      alert("Error enviando Check-in")
    }
  }

  const handleShare = () => {
    if (!tour) return
    const url = `${window.location.origin}/tour/${tour.id}`
    if (navigator.share) {
      navigator.share({
        title: 'Sigue a tu guía',
        text: 'Mira mi ubicación en tiempo real durante el tour:',
        url
      }).catch(console.error)
    } else {
      navigator.clipboard.writeText(url)
      alert('Enlace copiado al portapapeles!')
    }
  }

  if (!tour) return <div className="text-center mt-20">Cargando...</div>

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-6">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden mt-10">
        
        {/* Header Indicator */}
        <div className={`p-6 text-white text-center rounded-t-2xl ${isManualMode ? 'bg-orange-500' : 'bg-green-500 animate-pulse'}`}>
          <MapPin className="hidden" /> 
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            <span className="relative flex h-4 w-4">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isManualMode ? 'hidden' : 'bg-white'}`}></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-white opacity-90"></span>
            </span>
            Transmisión Activa
          </h2>
          <p className="mt-2 text-sm opacity-90">{statusMsg}</p>
        </div>

        <div className="p-6 space-y-6 text-center">
          <div>
            <p className="text-gray-500 uppercase text-xs font-bold tracking-wider">Tu nombre</p>
            <p className="text-xl font-bold text-gray-800">{tour.guide_name}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3 text-red-500 font-bold">
              <Clock className="w-6 h-6" />
              <span className="text-xl">{timeLeft || '--:--:--'}</span>
            </div>
            <div className="text-xs text-gray-400 text-left">Tiempo para Auto Check-out</div>
          </div>

          <button 
            onClick={handleShare}
            className="w-full bg-blue-100 text-blue-700 hover:bg-blue-200 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
          >
            <Share2 className="w-5 h-5" /> Copiar Link para Turistas
          </button>

          <div className="border-t border-gray-100 pt-4">
            {!isManualMode ? (
              <button 
                onClick={handleManualCheckIn}
                className="w-full flex items-center justify-center gap-2 text-orange-600 hover:bg-orange-50 font-semibold py-3 rounded-xl transition border border-orange-200"
              >
                <Fingerprint className="w-5 h-5" /> Cambiar a Check-in Manual
              </button>
            ) : (
                <p className="text-sm text-orange-600 font-medium">El GPS está pausado para ahorrar batería.</p>
            )}
          </div>

          <button 
            onClick={() => handleEndTour()}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl shadow transition flex justify-center items-center gap-2"
          >
            <XCircle className="w-6 h-6" /> Finalizar Tour
          </button>
        </div>

      </div>
      
      <div className="mt-8 text-center text-xs text-gray-400 max-w-xs">
        <AlertTriangle className="w-4 h-4 mx-auto mb-1 opacity-50" />
        La ubicación se auto-destruirá al finalizar el temporizador o pulsar "Finalizar Tour".
      </div>
    </div>
  )
}
