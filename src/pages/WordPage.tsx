import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Word from '../components/Word.tsx'
import { findEntries, type Entry } from '../dictionary.ts'
import styles from './WordPage.module.css'

const pronouns = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie']

function WordPage() {
  const { word = '' } = useParams()
  const navigate = useNavigate()
  const entries = findEntries(word)

  // A word opened from far down the list starts at the top, with the search box in view.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [word])

  return (
    <>
      <Link
        to="/diccionario"
        className={styles.back}
        onClick={(event) => {
          // Going back keeps the search. A shared link has no search to go back to.
          if (window.history.state?.idx > 0) {
            event.preventDefault()
            navigate(-1)
          }
        }}
      >
        Volver al diccionario
      </Link>
      {entries.length === 0 && <h1>No tengo la palabra «{word}»</h1>}
      {entries.map((entry, position) => (
        <WordEntry key={position} entry={entry} />
      ))}
      {entries.length > 0 && (
        <p className={styles.note}>
          Datos adaptados de{' '}
          <a href={`https://de.wiktionary.org/wiki/${encodeURIComponent(word)}`}>
            «{word}» en Wikcionario
          </a>
          , con licencia{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>. Cada frase
          enlaza a su original en Tatoeba.
          {entries.some(({ examples }) => examples.some(({ own }) => own)) &&
            ' La traducción de las marcadas como «traducción propia» no es de Tatoeba.'}
        </p>
      )}
    </>
  )
}

function WordEntry({ entry }: { entry: Entry }) {
  const { type, article, strong, plural, pluralOnly, ipa, translations, examples } = entry
  return (
    <article className={styles.entry}>
      <h1 className={styles.title}>
        <Word entry={entry} />
      </h1>
      <p className={styles.note}>
        {type} {ipa && <span lang="de">{ipa}</span>}
      </p>
      <ol className={styles.meanings}>
        {translations.map((words) => (
          <li key={words[0]}>{words.join(', ')}</li>
        ))}
      </ol>
      {strong && (
        <p>
          {article === 'der' ? 'Con «ein»: ' : 'Sin artículo: '}
          <span lang="de">
            {article === 'der' && 'ein '}
            <strong>{strong}</strong>
          </span>
        </p>
      )}
      {plural && (
        <p>
          Plural:{' '}
          <span lang="de">
            die <strong>{plural}</strong>
          </span>
        </p>
      )}
      {pluralOnly && <p>Solo se usa en plural.</p>}
      {entry.comparative && entry.superlative && (
        <p>
          Comparativo: <strong lang="de">{entry.comparative}</strong>. Superlativo:{' '}
          <strong lang="de">{entry.superlative}</strong>.
        </p>
      )}
      {entry.present && <Conjugation entry={entry} />}
      {examples.length > 0 && (
        <>
          <h2>Ejemplos</h2>
          <ul className={styles.examples}>
            {examples.map(({ id, de, es, own }) => (
              <li key={id}>
                <a lang="de" href={`https://tatoeba.org/es/sentences/show/${id}`}>
                  {de}
                </a>
                <span>
                  {es} {own && <small className={styles.own}>(traducción propia)</small>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  )
}

function Conjugation({ entry: { present = [], past = [], perfect } }: { entry: Entry }) {
  return (
    <>
      <h2>Conjugación</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <td />
            <th scope="col">Presente</th>
            {past.length > 0 && <th scope="col">Pasado (Präteritum)</th>}
          </tr>
        </thead>
        <tbody lang="de">
          {pronouns.map(
            (pronoun, person) =>
              present[person] && (
                <tr key={pronoun}>
                  <th scope="row">{pronoun}</th>
                  <td>{present[person]}</td>
                  {past.length > 0 && <td>{past[person]}</td>}
                </tr>
              ),
          )}
        </tbody>
      </table>
      {perfect && (
        <p>
          Pasado hablado (Perfekt):{' '}
          <span lang="de">
            er/sie/es <strong>{perfect}</strong>
          </span>
        </p>
      )}
    </>
  )
}

export default WordPage
