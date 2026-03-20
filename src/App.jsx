import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import GuideHome from './pages/GuideHome'
import GuideActiveTour from './pages/GuideActiveTour'
import TouristMap from './pages/TouristMap'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/guide" replace />} />
        
        {/* Guide Routes */}
        <Route path="/guide" element={<GuideHome />} />
        <Route path="/guide/tour" element={<GuideActiveTour />} />
        
        {/* Tourist Routes */}
        <Route path="/tour/:id" element={<TouristMap />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
