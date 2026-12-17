import data from './data/dictionary.json' with { type: 'json' }

export type Entry = {
  word: string
  type: string
  article?: string
  // der Beamte, but ein Beamter. das Gute, but etwas Gutes.
  strong?: string
  // Some have two: Rosse/Rösser.
  plural?: string
  pluralOnly?: boolean
  present?: string[]
  past?: string[]
  perfect?: string
  comparative?: string
  superlative?: string
  ipa?: string
  translations: string[][]
  // own: the Spanish is ours, not from Tatoeba.
  examples: { id: number; de: string; es: string; own?: boolean }[]
}

// Sorted from most to least frequent.
const entries: Entry[] = data

// "tur", "tuer" and "Tür" all find Tür.
const plain = (text: string) =>
  text.toLowerCase().trim().replaceAll('ß', 'ss').normalize('NFD').replace(/\p{M}/gu, '')

const withoutUmlauts = (text: string) =>
  plain(text.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue'))

const index = entries.map((entry) => {
  const { word, strong = '', plural = '', present = [], past = [], perfect = '' } = entry
  const forms = [strong, ...plural.split('/'), ...present, ...past, perfect.split(' ').at(-1) ?? '']
  return {
    entry,
    words: [plain(word), withoutUmlauts(word)],
    forms: forms.filter(Boolean).flatMap((form) => [plain(form), withoutUmlauts(form)]),
    translations: entry.translations.flat().map((text) => plain(text.replace(/\(.*?\)/g, ''))),
  }
})

export function findEntries(word: string) {
  return entries.filter((entry) => entry.word === word)
}

export function search(query: string, limit = 30) {
  const text = plain(query).replace(/^(der|die|das|el|la|los|las) (?=.)/, '')
  if (!text) return entries.slice(0, limit)

  const groups: Entry[][] = [[], [], [], []]
  for (const { entry, words, forms, translations } of index) {
    if (words.includes(text) || translations.includes(text)) groups[0].push(entry)
    else if (forms.includes(text)) groups[1].push(entry)
    else if (words.some((word) => word.startsWith(text))) groups[2].push(entry)
    else if (translations.some((item) => ` ${item}`.includes(` ${text}`))) groups[3].push(entry)
  }
  return groups.flat().slice(0, limit)
}
