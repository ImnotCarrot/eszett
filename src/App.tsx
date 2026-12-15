import { Route, Routes } from 'react-router'
import Layout from './Layout.tsx'
import ComingSoon from './pages/ComingSoon.tsx'
import Home from './pages/Home.tsx'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="fonetica" element={<ComingSoon title="Fonética" />} />
        <Route path="audio" element={<ComingSoon title="Audio" />} />
        <Route path="diccionario" element={<ComingSoon title="Diccionario" />} />
        <Route path="gramatica" element={<ComingSoon title="Gramática" />} />
      </Route>
    </Routes>
  )
}

export default App
