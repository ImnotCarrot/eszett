import type { Entry } from '../dictionary.ts'
import styles from './Word.module.css'

type Props = {
  entry: Entry
}

function Word({ entry: { word, article } }: Props) {
  return (
    <span lang="de">
      {article && <span className={styles[article]}>{article} </span>}
      <strong>{word}</strong>
    </span>
  )
}

export default Word
