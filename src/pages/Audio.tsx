import { useState } from 'react'
import { speak } from '../speech.ts'
import styles from './Audio.module.css'

const rates = ['1.0', '0.65']

function Audio() {
  const [text, setText] = useState('Ich lerne Deutsch.')
  const [rate, setRate] = useState(rates[0])
  const [noVoice, setNoVoice] = useState(false)
  const isEmpty = text.trim() === ''

  function listen() {
    setNoVoice(!speak(text, Number(rate)))
  }

  return (
    <>
      <h1>Audio</h1>
      <label htmlFor="text">Escribe una palabra o una frase en alemán.</label>
      <textarea
        id="text"
        lang="de"
        rows={3}
        maxLength={200}
        className={styles.text}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className={styles.buttons}>
        <button type="button" className={styles.listen} disabled={isEmpty} onClick={listen}>
          Escuchar
        </button>
        <div className={styles.rates} role="group" aria-label="Velocidad">
          {rates.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={rate === value}
              onClick={() => setRate(value)}
            >
              {value}x
            </button>
          ))}
        </div>
      </div>
      {noVoice && (
        <p role="alert">
          Tu navegador no tiene ninguna voz en alemán. Abre la web en Chrome o Edge, o instala una voz
          alemana en tu sistema.
        </p>
      )}
    </>
  )
}

export default Audio
