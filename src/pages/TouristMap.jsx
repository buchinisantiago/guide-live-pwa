import { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { api } from '../lib/api'
import { Navigation } from 'lucide-react'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || 'YOUR_MAPBOX_PUBLIC_TOKEN'
const ADMIN_WHATSAPP = import.meta.env.VITE_ADMIN_WHATSAPP || '34600000000'

export default function TouristMap() {
  const { id } = useParams()
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markerRef = useRef(null)
  
  const [tour, setTour] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let pollingTimer = null;

    const initMap = async () => {
      try {
        const tourData = await api.getTour(id)
        if (!tourData || tourData.status !== 'active') {
          setError('El tour ha finalizado o no existe.')
          return
        }
        setTour(tourData)

        let initialLoc = { lat: 40.416775, lng: -3.703790 } // Default Madrid
        try {
          const locData = await api.getLocation(id)
          if (locData) {
            initialLoc = { lat: parseFloat(locData.lat), lng: parseFloat(locData.lng) }
          }
        } catch(e) {}

        mapboxgl.accessToken = MAPBOX_TOKEN
        
        if (!map.current && mapContainer.current && MAPBOX_TOKEN.startsWith('pk.')) {
          map.current = new mapboxgl.Map({
            container: mapContainer.current,
            style: 'mapbox://styles/mapbox/streets-v12',
            center: [initialLoc.lng, initialLoc.lat],
            zoom: 14
          })

          map.current.addControl(new mapboxgl.NavigationControl(), 'top-left')
          map.current.addControl(
            new mapboxgl.GeolocateControl({
                positionOptions: { enableHighAccuracy: true },
                trackUserLocation: true
            }), 'top-left'
          );

          // Crear marcador personalizado
          const el = document.createElement('div')
          el.className = 'custom-marker flex flex-col items-center'
          el.innerHTML = `
            <div class="bg-blue-600 text-white font-bold text-xs py-1 px-3 rounded-full shadow-lg mb-1 whitespace-nowrap">
              ${tourData.guide_name}
            </div>
            <div class="bg-white p-2 rounded-full border-2 border-blue-600 shadow-xl animate-bounce">
              📍
            </div>
          `

          markerRef.current = new mapboxgl.Marker(el)
            .setLngLat([initialLoc.lng, initialLoc.lat])
            .addTo(map.current)
        }

        // Start polling every 5 sec
        pollingTimer = setInterval(async () => {
           try {
             const newLoc = await api.getLocation(id)
             if (newLoc && markerRef.current) {
               markerRef.current.setLngLat([parseFloat(newLoc.lng), parseFloat(newLoc.lat)])
             }
           } catch(e) {}
        }, 5000)

      } catch (err) {
        setError('Error al conectar con la base de datos.')
      }
    }

    initMap()

    return () => {
      if (pollingTimer) clearInterval(pollingTimer)
      if (map.current) map.current.remove()
    }
  }, [id])

  if (error) {
    return <div className="h-screen flex items-center justify-center bg-gray-50 text-center p-6 text-red-500 font-bold text-xl">{error}</div>
  }

  return (
    <div className="relative w-full h-screen bg-gray-200">
      {!MAPBOX_TOKEN.startsWith('pk.') && (
        <div className="absolute inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          <p className="font-bold text-2xl mb-2 text-gray-800">Falta el Token de Mapbox</p>
          <p className="text-gray-600 max-w-sm">
            Para que el mapa se visualice, debes registrarte en <b>mapbox.com</b>, copiar tu "Default public token" (que empieza por <b>pk.</b>) y pegarlo en el archivo <code>.env.local</code>.
          </p>
        </div>
      )}
      
      <div ref={mapContainer} className="w-full h-full" />

      {tour && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-lg border border-white/50 z-10 flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          <span className="font-bold text-gray-800 text-sm">En Vivo</span>
        </div>
      )}

      {/* WhatsApp Floating Button */}
      <a 
        href={`https://wa.me/${ADMIN_WHATSAPP}`}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-6 right-6 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-10"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 .001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 3.825 0 6.938 3.112 6.938 6.937 0 3.824-3.113 6.938-6.938 6.938z"/>
        </svg>
      </a>
    </div>
  )
}
