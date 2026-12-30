# රූපසිද්ධි සංහිතා

Static PWA (vanilla JS, no build step) plus a read-only MCP server in `api/`. Answer the user in Sinhala.

## Meanings of Pāḷi words: use the මහා කෝෂය first
Before giving a Sinhala meaning, writing a sannaya or translating, look the words up; do not answer from memory:
- `node tools/kosa.mjs <word…>`: all sources for a word, in order of trust
- `node tools/kosa.mjs --dhatu <root…>`: root meanings
- `node tools/kosa.mjs --text "<Pāḷi>"`: word-by-word material for translating a passage
- or grep `data/25_maha_kosa/pada.txt` and `dhatu.txt` (see the README there)

Order of trust: Aṭṭhakathā and Ṭīkā glosses, Buddha Jayanti translation, printed sannas and books, printed dictionaries, AI-made renderings, and **DPD always last** (the user finds it inaccurate). Name the source. Mark meanings you wrote yourself as such.

Record the user's corrections in `data/25_maha_kosa/fix.txt`, then run `node tools/build_maha_kosa.mjs`. Never edit `pada.txt` or `dhatu.txt` by hand, and do not copy the ND-licensed sources (`12_bjt`, `16_pali_sinhala`) into them.

## Releasing
Bump `CACHE_NAME` in `sw.js`; list new js files there, in `index.html` and in `vercel.json` (`includeFiles`, at most 256 characters or the Vercel deploy fails); add data sources to `data/LICENSES.md`.
Tests: `node tests/<name>.test.js`; browser tests need `python3 -m http.server 8123`. Run them in parallel.
