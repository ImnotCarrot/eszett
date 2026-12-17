# eszett

Una web para aprender alemán desde el español. Empiezo de cero, así que la voy montando según voy aprendiendo.

El nombre viene de la ß, que se llama así.

## Arrancarla

```
npm install
npm run dev
```

Para pasar los tests de la búsqueda: `npm test`.

## El diccionario

Tiene unas 3.500 palabras. Salen de datos libres:

- [Wikcionario en alemán](https://de.wiktionary.org), extraído por [kaikki.org](https://kaikki.org/dewiktionary/): artículos, plurales, conjugaciones, pronunciación y traducciones. CC BY-SA 4.0.
- [FrequencyWords](https://github.com/hermitdave/FrequencyWords): qué palabras se usan más. CC BY-SA 4.0.
- [Tatoeba](https://tatoeba.org): las frases de ejemplo. CC BY 2.0 FR. Algunas solo estaban en alemán: su traducción no es de Tatoeba, está en `scripts/own-translations.json` y en la web sale como «traducción propia».

Los datos están adaptados. El resultado, `src/data/dictionary.json`, se comparte con la misma licencia, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es).

### Volver a crearlo

No hace falta para usar la web, porque el diccionario ya viene hecho. Solo si quieres cambiar algo:

1. Crea una carpeta fuera del proyecto, por ejemplo `eszett-datos`, y guarda dentro estos cinco archivos:
   - [`raw-wiktextract-data.jsonl.gz`](https://kaikki.org/dewiktionary/raw-wiktextract-data.jsonl.gz), con el nombre cambiado a `dewiktionary.jsonl.gz`
   - [`de_50k.txt`](https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/de/de_50k.txt)
   - [`deu_sentences.tsv.bz2`](https://downloads.tatoeba.org/exports/per_language/deu/deu_sentences.tsv.bz2)
   - [`spa_sentences.tsv.bz2`](https://downloads.tatoeba.org/exports/per_language/spa/spa_sentences.tsv.bz2)
   - [`deu-spa_links.tsv.bz2`](https://downloads.tatoeba.org/exports/per_language/deu/deu-spa_links.tsv.bz2)
2. Ejecuta `node scripts/build-dictionary.mjs ../eszett-datos`. Necesita el programa `bzip2`, que en Windows viene con Git Bash.

Para corregir una palabra, cámbiala en `scripts/dictionary-fixes.json` y repite el paso 2. Las palabras básicas, que entran siempre, están en `scripts/basic-words.json`.

Las fuentes se actualizan a menudo, así que el resultado puede cambiar un poco.
