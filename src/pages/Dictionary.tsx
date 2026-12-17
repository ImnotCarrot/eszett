import { Link, useSearchParams } from 'react-router'
import Word from '../components/Word.tsx'
import { search } from '../dictionary.ts'
import styles from './Dictionary.module.css'

function Dictionary() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''
  const results = search(query)

  return (
    <>
      {!query.trim() && <h2>Las más frecuentes</h2>}
      {results.length === 0 && <p role="status">No tengo ninguna palabra que encaje con «{query}».</p>}
      <ul className={styles.results}>
        {results.map((entry, position) => (
          <li key={position}>
            <Link to={`/diccionario/${encodeURIComponent(entry.word)}`} className={styles.result}>
              <Word entry={entry} />
              <span>{entry.translations.map(([first]) => first).join(', ')}</span>
              <span className={styles.type}>{entry.type}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className={styles.credits}>
        Datos adaptados de <a href="https://de.wiktionary.org">Wikcionario en alemán</a> y{' '}
        <a href="https://github.com/hermitdave/FrequencyWords">FrequencyWords</a>, con licencia{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>. Frases de{' '}
        <a href="https://tatoeba.org">Tatoeba</a>, con licencia{' '}
        <a href="https://creativecommons.org/licenses/by/2.0/fr/deed.es">CC BY 2.0 FR</a>. Las marcadas
        como «traducción propia» solo toman de ahí la frase alemana.
      </p>
    </>
  )
}

export default Dictionary
