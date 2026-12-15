import styles from './LetterList.module.css'

type Letter = {
  letter: string
  sound: string
  examples: { word: string; translation: string; length?: string }[]
}

type Props = {
  letters: Letter[]
}

function LetterList({ letters }: Props) {
  return (
    <ul className={styles.list}>
      {letters.map(({ letter, sound, examples }) => (
        <li key={letter} className={styles.item}>
          <span lang="de" className={styles.letter}>
            {letter}
          </span>
          <div>
            <p className={styles.sound}>{sound}</p>
            {examples.map((example) => (
              <p key={example.word} className={styles.example}>
                <strong lang="de">{example.word}</strong> {example.translation}
                {example.length && ` (${example.length})`}
              </p>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default LetterList
