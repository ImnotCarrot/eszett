// Usage: node scripts/build-dictionary.mjs <data folder> [number of words]
import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { createGunzip } from 'node:zlib'

const [folder, size = '3262'] = process.argv.slice(2)
const output = new URL('../src/data/dictionary.json', import.meta.url)
const fixesFile = new URL('dictionary-fixes.json', import.meta.url)
const basicFile = new URL('basic-words.json', import.meta.url)
const ownFile = new URL('own-translations.json', import.meta.url)

// Words for beginners are always in, even if films hardly use them.
const basic = new Set(Object.values(JSON.parse(readFileSync(basicFile, 'utf8'))).flat())

const types = {
  noun: 'sustantivo',
  name: 'nombre propio',
  verb: 'verbo',
  adj: 'adjetivo',
  adv: 'adverbio',
  prep: 'preposición',
  postp: 'preposición',
  conj: 'conjunción',
  pron: 'pronombre',
  det: 'artículo',
  num: 'número',
  intj: 'interjección',
  particle: 'partícula',
  phrase: 'saludo',
}
const persons = [
  ['first-person', 'singular'],
  ['second-person', 'singular'],
  ['third-person', 'singular'],
  ['first-person', 'plural'],
  ['second-person', 'plural'],
  ['third-person', 'plural'],
]

const has = (item, ...tags) => tags.every((tag) => item.tags?.includes(tag))
const tokens = (text) => text.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) ?? []
const add = (map, key, value) => map.set(key, (map.get(key) ?? 0) + value)

function readTable(file) {
  const path = join(folder, file)
  const text = file.endsWith('.bz2')
    ? execFileSync('bzip2', ['-dc', path], { maxBuffer: 2 ** 30 }).toString()
    : readFileSync(path, 'utf8')
  return text.trimEnd().split('\n')
}

function isWanted(entry) {
  if (entry.lang_code !== 'de' || !types[entry.pos] || has(entry, 'form-of')) return false
  if (entry.pos === 'name' && entry.pos_title !== 'Toponym') return false
  if (entry.pos === 'phrase' && entry.pos_title !== 'Grußformel') return false
  if (!basic.has(entry.word) && entry.senses?.[0]?.tags?.some((tag) => ['vulgar', 'obsolete', 'archaic'].includes(tag))) return false
  return /^\p{L}[\p{L}-]+$/u.test(entry.word)
}

async function readWiktionary() {
  const input = createReadStream(join(folder, 'dewiktionary.jsonl.gz')).pipe(createGunzip())
  const entries = []
  for await (const line of createInterface({ input })) {
    if (!line.includes('"lang_code": "de"')) continue
    const entry = JSON.parse(line)
    if (isWanted(entry)) entries.push(summarize(entry))
  }
  return entries
}

function summarize(entry) {
  const forms = entry.forms?.filter((form) => !has(form, 'variant') && !has(form, 'obsolete')) ?? []
  const result = { word: entry.word, type: types[entry.pos] }

  if (entry.pos === 'noun') Object.assign(result, nounForms(forms, entry.word))
  if (entry.pos === 'verb') Object.assign(result, verbForms(forms, entry.word))
  if (entry.pos === 'adj') Object.assign(result, adjectiveForms(forms))

  const ipa = entry.sounds?.find((sound) => sound.ipa)?.ipa
  if (ipa && !ipa.includes('…')) result.ipa = result.strong ? ipa.replace(/(ɐ|əs)\]$/, 'ə]') : ipa
  result.translations = translationsOf(entry)
  const skipped = ['abbreviation', 'diminutive', 'alternative', 'auxiliary']
  const own = forms.filter((form) => form.source || !skipped.some((tag) => has(form, tag)))
  return { result, forms: new Set([entry.word, ...own.map((form) => clean(form.form))]) }
}

const clean = (form) =>
  form.replace(/^(ich|du|er\/sie\/es|wir|ihr|sie|am|der|die|das|des|dem|den) /, '').replace(/!$/, '')

function nounForms(forms, word) {
  // Nouns made from adjectives (der Erwachsene) and languages carry the article inside the form.
  const nominative = (number) =>
    forms
      .filter((form) => has(form, 'nominative', number))
      .filter((form) => !form.raw_tags || form.raw_tags.some((tag) => tag.startsWith('schwache')))
      .map(({ form, article }) => {
        const [, inside, noun] = form.match(/^\(?(der|die|das)\)? (.+)$/) ?? [null, article, form]
        return { article: inside, noun }
      })
      .filter(({ noun }) => /\p{L}/u.test(noun))
  const singular = nominative('singular').filter(({ noun }) => noun === word)
  const plural = nominative('plural')
  const article = singular.find((form) => form.article)?.article
  // Wiktionary lists them as Beamter and Gutes, but the words to learn are der Beamte and das Gute.
  const endings = { der: 'r', das: 's' }
  const weak = nominative('singular').find(({ article, noun }) => noun + endings[article] === word)
  if (weak) return { word: weak.noun, article: weak.article, strong: word, plural: plural[0]?.noun }
  const pluralOnly = !nominative('singular').length && plural.length > 0
  return {
    article: article || (pluralOnly ? 'die' : undefined),
    plural: pluralOnly ? undefined : plural[0]?.noun,
    pluralOnly: pluralOnly || undefined,
  }
}

function verbForms(forms, infinitive) {
  const tense = (name) =>
    persons.map((person) => {
      const form = forms.find(
        (item) =>
          has(item, ...person, name, 'active', 'indicative') && !has(item, 'subordinate-clause'),
      )
      return form ? clean(form.form) : ''
    })
  // Modal verbs list the infinitive too (hat können), but the usual form is gekonnt.
  const participles = forms.filter((form) => has(form, 'participle-2')).map((form) => form.form)
  const participle = participles.find((form) => form !== infinitive) ?? participles[0]
  const auxiliaries = forms.filter((form) => has(form, 'auxiliary', 'perfect') && !form.source)
  const perfect = [...new Set(auxiliaries.map((form) => (form.form === 'sein' ? 'ist' : 'hat')))].join('/')
  let present = tense('present')
  let past = tense('past')
  const own = ownForms(forms)
  if (own && (bare(present[2]) !== own.er || bare(past[0]) !== own.past)) {
    ;[present, past] = conjugate(own, infinitive)
  }
  return {
    present: present.some(Boolean) ? present : undefined,
    past: past.some(Boolean) ? past : undefined,
    perfect: participle && perfect ? `${perfect} ${participle}` : undefined,
  }
}

const bare = (form) => form.replace(/ (mich|mir|dich|dir|sich|uns|euch)\b/, '')

function ownForms(forms) {
  const find = (pronoun, tag) =>
    forms.find((form) => !form.source && has(form, tag) && form.pronouns?.includes(pronoun))?.form
  const ihr = forms.find((form) => !form.source && has(form, 'imperative', 'plural'))?.form
  const own = { ich: find('ich', 'present'), du: find('du', 'present'), er: find('er', 'present') }
  const past = find('ich', 'past')
  return own.ich && own.du && own.er && past && ihr ? { ...own, past, ihr: ihr.replace('!', '') } : null
}

// Verbs with the same spelling share one table in Wiktionary (er überlegt, er legt über).
// When it belongs to the other verb, the table is built from the forms of this one.
function conjugate({ ich, du, er, ihr, past }, infinitive) {
  const [stem, particle] = past.split(' ')
  const end = particle ? ` ${particle}` : ''
  const plural = infinitive.slice(particle?.length ?? 0) + end
  const isWeak = stem.endsWith('e')
  const needsE = /[td]$/.test(stem) ? 'e' : ''
  const pastPlural = stem + (isWeak ? 'n' : 'en') + end
  return [
    [ich, du, er, plural, ihr, plural],
    [
      past,
      stem + (needsE || /[sßz]$/.test(stem) ? 'est' : 'st') + end,
      past,
      pastPlural,
      `${stem}${needsE}t${end}`,
      pastPlural,
    ],
  ]
}

function adjectiveForms(forms) {
  const degree = (name) => forms.find((form) => has(form, name) && !form.source)?.form
  return { comparative: degree('comparative'), superlative: degree('superlative') }
}

const tidy = (text) =>
  text
    .replace(/\{.*?\}|\([^)]*(im Sinne|obsolet|Gramm|mit )[^)]*\)|\(\s*\)|[“”„…]/g, '')
    .replace(/\s+\/.*$/, '')
    .replace(/\s+([,!?])/g, '$1')
    .replace(/^[\s,;]+|[\s,;-]+$/g, '')
    .replace(/\s+/g, ' ')

// One list per meaning, without repeating words from earlier meanings.
function translationsOf(entry) {
  const meanings = new Map()
  const seen = new Set()
  const spanish = (entry.translations ?? []).filter((item) => item.lang_code === 'es' && item.word)
  for (const { word, sense_index: index = '1' } of spanish) {
    const text = tidy(word)
    if (!text || seen.has(text) || text.length > 40) continue
    seen.add(text)
    meanings.set(index, [...(meanings.get(index) ?? []), text])
  }
  return [...meanings]
    .sort(([a], [b]) => parseInt(a) - parseInt(b))
    .slice(0, 4)
    .map(([, words]) => words.slice(0, 4))
}

// The frequency list is in lower case, so Tatoeba tells how often each word has a capital.
function readFrequencies(sentences) {
  const cased = new Map()
  for (const text of sentences.values()) {
    for (const token of tokens(text).slice(1)) add(cased, token, 1)
  }
  const variants = Map.groupBy(cased.keys(), (token) => token.toLowerCase())
  const frequencies = new Map()
  for (const line of readTable('de_50k.txt')) {
    const [lower, count] = line.split(' ')
    const options = variants.get(lower) ?? [lower, lower[0].toUpperCase() + lower.slice(1)]
    const total = options.reduce((sum, option) => sum + (cased.get(option) ?? 1), 0)
    for (const option of options) {
      frequencies.set(option, (Number(count) * (cased.get(option) ?? 1)) / total)
    }
  }
  return frequencies
}

// A form that is also a word counts for that word. Otherwise it goes to its most common owner.
function rank(entries, frequencies) {
  const words = new Set(entries.map((entry) => entry.result.word))
  const owners = new Map()
  for (const { result, forms } of entries) {
    const own = frequencies.get(result.word) ?? 0
    for (const form of forms) {
      if (words.has(form) && form !== result.word) continue
      if (own >= (owners.get(form)?.own ?? -1)) owners.set(form, { word: result.word, own })
    }
  }
  const totals = new Map()
  for (const [form, { word }] of owners) add(totals, word, frequencies.get(form) ?? 0)
  return totals
}

function readSentences(file) {
  return new Map(readTable(file).map((line) => [line.split('\t')[0], line.split('\t')[2]]))
}

function readPairs(german) {
  const spanish = readSentences('spa_sentences.tsv.bz2')
  const used = new Set()
  const pairs = []
  for (const line of readTable('deu-spa_links.tsv.bz2')) {
    const [id, spanishId] = line.split('\t')
    const de = german.get(id)
    const es = spanish.get(spanishId)
    const length = de ? tokens(de).length : 0
    if (!es || used.has(id)) continue
    if ((length < 3 || length > 10) && !chosen.has(Number(id))) continue
    used.add(id)
    const starts = [...de.matchAll(/(?:^|[.!?:–-]\s)[^\p{L}]*(\p{L}+)/gu)].map((match) => match[1])
    const clauses = de.split(/[^\p{L}\p{N}\s'’-]+/u).map(tokens)
    pairs.push({ id: Number(id), de, es, words: tokens(de), starts, clauses })
  }
  return pairs
}

const plain = (text) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

// 2: the exact translation is there. 1: only its beginning, so "comer" also finds "comes". 0: no match.
function matchLevel(translations, sentence) {
  const exact = ` ${tokens(sentence.toLowerCase()).join(' ')} `
  const loose = plain(exact)
  const levels = translations.flat().map((translation) => {
    const word = translation.replace(/\(.*?\)/g, '').toLowerCase().trim()
    if (exact.includes(` ${word} `)) return 2
    const start = plain(word)
    const end = Math.max(4, start.length - 3, start.indexOf(' ') + 3)
    return start.length > 4 && loose.includes(` ${start.slice(0, end)}`) ? 1 : 0
  })
  return Math.max(0, ...levels)
}

// "Ich lade es herunter" is herunterladen, not laden. A preposition is never the last word.
function isOtherUse({ word, type }, ends) {
  if (type === 'verbo') return ends.some((end) => verbs.has(end + word))
  return type === 'preposición' && ends.includes(word)
}

// Some forms belong to two words: gelernt is also lernen, and at the start of a sentence Schau can be schauen.
function isAmbiguous(form, { word }, isFirst) {
  const options = isFirst ? [form, form.toLowerCase()] : [form]
  return options.some((option) => {
    const stem = option.replace(/e[nmrs]?$/, '')
    const owners = [...(ownersOf.get(option) ?? []), ...(adjectives.has(stem) ? [stem] : [])]
    return owners.some((owner) => owner !== word)
  })
}

// German sentences that Tatoeba does not have in Spanish carry our own translation.
function chosenExample(id) {
  if (own[id]) return { id, de: german.get(String(id)), es: own[id], own: true }
  return index.byId.get(id)
}

// Words with several entries only keep sentences that fit this entry better than the others.
function findExamples({ result, forms }, index, others) {
  if (result.examples) return result.examples.map(chosenExample)
  const found = new Map()
  const sure = new Set()
  for (const form of forms) {
    if (form !== result.word && entriesPerWord.has(form)) continue
    // Two words are only a separable verb (stehe auf), not a compound tense (ist gewusst).
    const [first, particle, ...rest] = bare(form).split(' ')
    const isSeparable = result.type === 'verbo' && result.word.startsWith(particle)
    if (rest.length || (particle && !isSeparable)) continue
    for (const pair of index.byWord.get(first) ?? []) {
      const ends = pair.clauses.filter((clause) => clause.includes(first)).map((clause) => clause.at(-1))
      if (particle ? ends.includes(particle) : !isOtherUse(result, ends)) {
        found.set(pair.id, pair)
        if (particle || !isAmbiguous(form, result, pair.starts.includes(first))) sure.add(pair.id)
      }
    }
  }
  const sorted = [...found.values()]
    .map((pair) => ({ pair, level: matchLevel(result.translations, pair.es) }))
    .filter(({ pair, level }) => level || sure.has(pair.id))
    .filter(({ pair, level }) => others.every((other) => level > matchLevel(other.translations, pair.es)))
    .map(({ pair, level }) => ({ pair, score: (level ? 0 : 20) + Math.abs(pair.words.length - 6) }))
    .sort((a, b) => a.score - b.score || a.pair.id - b.pair.id)
    .map(({ pair }) => pair)
  const seen = new Set()
  return sorted.filter(({ es }) => !seen.has(es) && seen.add(es)).slice(0, 3)
}

const german = readSentences('deu_sentences.tsv.bz2')
const entries = await readWiktionary()
const verbs = new Set(entries.filter(({ result }) => result.type === 'verbo').map(({ result }) => result.word))
const adjectives = new Set(entries.filter(({ result }) => result.type === 'adjetivo').map(({ result }) => result.word))
const ownersOf = new Map()
for (const { result, forms } of entries) {
  for (const form of forms) {
    ownersOf.set(form, (ownersOf.get(form) ?? new Set()).add(result.word))
  }
}
const totals = rank(entries, readFrequencies(german))
const fixes = existsSync(fixesFile) ? JSON.parse(readFileSync(fixesFile, 'utf8')) : {}
const own = existsSync(ownFile) ? JSON.parse(readFileSync(ownFile, 'utf8')) : {}
const chosen = new Set(Object.values(fixes).flatMap((fix) => fix?.examples ?? []))

const index = { byId: new Map(), byWord: new Map() }
for (const pair of readPairs(german)) {
  index.byId.set(pair.id, pair)
  for (const word of new Set(pair.words)) {
    index.byWord.set(word, [...(index.byWord.get(word) ?? []), pair])
  }
}

const missing = new Map()
const dictionary = []
const frequency = ({ result }) => totals.get(result.word) ?? 0
const ranked = entries
  .filter((entry) => frequency(entry) > 0 || basic.has(entry.result.word))
  .sort((a, b) => frequency(b) - frequency(a))

const translated = new Set()
const sources = new Map()
const counts = new Map()
const unused = new Set(Object.keys(fixes))
for (const entry of ranked) {
  const { result } = entry
  const { word, type, article } = result
  if (translated.size >= Number(size) && !translated.has(word) && !basic.has(word)) continue
  const fix = takeFix(result)
  if (fix === null) continue
  Object.assign(result, fix)
  if (!result.translations.length) {
    missing.set(result.word, [...(missing.get(result.word) ?? []), result.type])
    continue
  }
  translated.add(result.word)
  const { translations } = result
  const same = dictionary.find((other) => other.word === word && other.type === type && other.article === article)
  if (same && String(same.translations) === String(translations)) continue
  dictionary.push(result)
  sources.set(result, entry)
}

// Keys look like "der Fall" or "gut adjetivo". "#2" means the second entry with that name.
function takeFix({ word, type, article }) {
  const name = article ? `${article} ${word}` : `${word} ${type}`
  add(counts, name, 1)
  const key = counts.get(name) === 1 ? name : `${name}#${counts.get(name)}`
  unused.delete(key)
  const fix = fixes[key]
  if (!fix) return fix
  const { translations, ...rest } = typeof fix === 'string' ? { translations: fix } : fix
  return translations ? { ...rest, translations: splitMeanings(translations) } : rest
}

function splitMeanings(text) {
  // Commas inside brackets do not separate words.
  return text.split('; ').map((meaning) => meaning.split(/, (?![^(]*\))/))
}

const entriesPerWord = Map.groupBy(dictionary, (entry) => entry.word)
for (const entry of dictionary) {
  const others = entriesPerWord.get(entry.word).filter((other) => other !== entry)
  const examples = findExamples(sources.get(entry), index, others)
  entry.examples = examples.map(({ id, de, es, own }) => ({ id, de, es, own }))
}

writeFileSync(output, `[\n${dictionary.map((entry) => JSON.stringify(entry, (_, value) => value ?? undefined)).join(',\n')}\n]\n`)
const gaps = [...missing].filter(([word]) => !translated.has(word))
writeFileSync(join(folder, 'missing.txt'), gaps.map(([word, kinds]) => `${word} ${kinds}`).join('\n'))
console.log(`${dictionary.length} entries, ${translated.size} words, ${gaps.length} without translation`)
const absent = [...basic].filter((word) => !translated.has(word))
if (absent.length) console.log('Basic words without entry:', absent.join(', '))
if (unused.size) console.log('Unused fixes:', [...unused].join(', '))
