import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './Layout.tsx'
import Audio from './pages/Audio.tsx'
import ComingSoon from './pages/ComingSoon.tsx'
import DictionaryLayout from './pages/DictionaryLayout.tsx'
import Home from './pages/Home.tsx'
import Phonetics from './pages/Phonetics.tsx'

// The word list is big, so it only loads with these pages.
const Dictionary = lazy(() => import('./pages/Dictionary.tsx'))
const WordPage = lazy(() => import('./pages/WordPage.tsx'))

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="fonetica" element={<Phonetics />} />
        <Route path="audio" element={<Audio />} />
        <Route path="diccionario" element={<DictionaryLayout />}>
          <Route index element={<Dictionary />} />
          <Route path=":word" element={<WordPage />} />
        </Route>
        <Route path="gramatica" element={<ComingSoon title="Gramática" />} />
      </Route>
    </Routes>
  )
}

export default App
