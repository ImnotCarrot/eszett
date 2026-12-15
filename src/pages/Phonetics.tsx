import vowels from '../data/vowels.json'
import styles from './Phonetics.module.css'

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
      <ul className={styles.list}>
        {vowels.map((vowel) => (
          <li key={vowel.letter} className={styles.item}>
            <span lang="de" className={styles.letter}>
              {vowel.letter}
            </span>
            <div>
              <p className={styles.sound}>{vowel.sound}</p>
              {vowel.examples.map((example) => (
                <p key={example.word} className={styles.example}>
                  <strong lang="de">{example.word}</strong> {example.translation} ({example.length})
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Phonetics
