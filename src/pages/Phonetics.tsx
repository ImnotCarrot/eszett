import LetterList from '../components/LetterList.tsx'
import consonants from '../data/consonants.json'
import vowels from '../data/vowels.json'

function Phonetics() {
  return (
    <>
      <h1>Fonética</h1>
      <h2>Vocales y umlauts</h2>
      <p>
        En alemán cada vocal puede ser larga o corta. Suele ser larga si detrás va una sola
        consonante, y corta si van dos o más. Los puntos de ä, ö y ü se llaman umlaut y cambian el
        sonido de la letra.
      </p>
      <LetterList letters={vowels} />
      <h2>Consonantes</h2>
      <p>Solo están las que no se leen igual que en español.</p>
      <LetterList letters={consonants} />
    </>
  )
}

export default Phonetics
