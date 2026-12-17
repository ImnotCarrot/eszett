import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findEntries, search } from '../src/dictionary.ts'

const first = (query: string) => search(query)[0]?.word

test('finds a word in German and in Spanish', () => {
  assert.equal(first('Haus'), 'Haus')
  assert.equal(first('casa'), 'Haus')
})

test('ignores capitals, accents and umlauts', () => {
  assert.equal(first('TÜR'), 'Tür')
  assert.equal(first('tur'), 'Tür')
  assert.equal(first('tuer'), 'Tür')
  assert.equal(first('strasse'), 'Straße')
  assert.equal(first('CAFE'), first('café'))
})

test('ignores the article', () => {
  assert.equal(first('der Tisch'), 'Tisch')
  assert.equal(first('el perro'), 'Hund')
})

test('finds a word by its other forms', () => {
  assert.equal(first('ging'), 'gehen')
  assert.equal(first('Häuser'), 'Haus')
  assert.equal(first('Beamter'), 'Beamte')
  assert.equal(first('Rösser'), 'Ross')
})

test('shows the most frequent words when the search is empty', () => {
  assert.equal(search('').length, 30)
  assert.equal(search('   ').length, 30)
})

test('finds nothing for a word that does not exist', () => {
  assert.deepEqual(search('xyzq'), [])
  assert.deepEqual(findEntries('xyzq'), [])
})

test('finds every entry of a word', () => {
  const articles = findEntries('Band').map((entry) => entry.article)
  assert.deepEqual(articles.toSorted(), ['das', 'der', 'die'])
})
