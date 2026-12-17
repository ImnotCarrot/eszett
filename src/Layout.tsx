import { Suspense } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import styles from './Layout.module.css'

function Layout() {
  return (
    <>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          eszett
        </Link>
        <nav className={styles.nav}>
          <NavLink to="/fonetica">Fonética</NavLink>
          <NavLink to="/audio">Audio</NavLink>
          <NavLink to="/diccionario">Diccionario</NavLink>
          <NavLink to="/gramatica">Gramática</NavLink>
        </nav>
      </header>
      <main>
        <Suspense fallback={<p>Cargando…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </>
  )
}

export default Layout
