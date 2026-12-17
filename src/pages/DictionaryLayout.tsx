import { Suspense } from 'react'
import { Outlet, useMatch, useNavigate, useSearchParams } from 'react-router'
import styles from './DictionaryLayout.module.css'

// The search box stays mounted between pages, so it keeps the focus while you type.
function DictionaryLayout() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const isWordPage = useMatch('/diccionario/:word') !== null

  return (
    <>
      {!isWordPage && <h1>Diccionario</h1>}
      <label htmlFor="query">Busca una palabra en español o en alemán.</label>
      <input
        id="query"
        type="search"
        autoComplete="off"
        className={styles.search}
        value={params.get('q') ?? ''}
        onChange={(event) => {
          const { value } = event.target
          const search = value ? `?${new URLSearchParams({ q: value })}` : ''
          // From a word it is a new step, so the browser can go back to that word.
          navigate(`/diccionario${search}`, { replace: !isWordPage })
        }}
      />
      <Suspense fallback={<p>Cargando…</p>}>
        <Outlet />
      </Suspense>
    </>
  )
}

export default DictionaryLayout
