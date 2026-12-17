import { Link } from 'react-router'
import styles from './Home.module.css'

const sections = [
  { path: '/fonetica', title: 'Fonética', text: 'Cómo suena cada letra, con las que no tenemos en español.' },
  { path: '/audio', title: 'Audio', text: 'Escribes una palabra o una frase y la escuchas en alemán.' },
  { path: '/diccionario', title: 'Diccionario', text: 'Buscas en español o en alemán y ves artículo, plural, conjugación y ejemplos.' },
  { path: '/gramatica', title: 'Gramática', text: 'Artículos, casos, verbos y las excepciones.' },
]

function Home() {
  return (
    <>
      <h1>eszett</h1>
      <p>Alemán desde cero, explicado en español.</p>
      <div className={styles.grid}>
        {sections.map((section) => (
          <Link key={section.path} to={section.path} className={styles.card}>
            <h2>{section.title}</h2>
            <p>{section.text}</p>
          </Link>
        ))}
      </div>
    </>
  )
}

export default Home
