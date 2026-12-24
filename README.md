# Data Steroid 🧹📊

**Messy CSV in. Clean, deduped, charted data out.**

> Proof: European-number fixing, exact/key-column dedupe, missing-cell KPIs and a local canvas chart — your file never uploads.
> **Try it: open `index.html`, drop a CSV, export the clean version.**

![Data Steroid — messy rows on the left, clean deduped table with stats, chart and export on the right](assets/hero.svg)

**Problem:** Real data arrives dirty — stray spaces, `1 200,50 €` amounts, duplicate rows, empty lines, mixed date formats — and the usual fix is uploading it to some website or wrestling a spreadsheet.
**Result:** One free file that parses CSV (comma/semicolon/tab/pipe, quoted fields) or JSON, cleans and dedupes it, shows per-column statistics and a chart, and exports CSV/JSON/a Markdown report. Nothing leaves your device.
**Try it:** Open [`index.html`](index.html) in any browser (double-click works), click **Load sample**, then **✨ Clean + dedupe**.

> "Steroid" is a metaphor for performance. This is a local tool, not a
> cloud service: no account, no upload, no tracking, no paid tier.

## What it does

- **Parse** — paste, drag-and-drop, or browse for `.csv` / `.json` / `.tsv`.
  Delimiter auto-detection, quoted commas/newlines, escaped quotes,
  duplicate/empty header names handled, JSON arrays of objects (nested
  values kept as JSON text).
- **Clean** — trim + collapse spaces, fix European numbers
  (`1 200,50 €` → `1200.5`, `1,500` → `1500`), dates → ISO
  (`31/12/2026` → `2026-12-31`), title-case, remove empty rows/columns,
  drop rows with missing values. **Undo** restores the previous table.
- **Dedupe** — exact duplicates, or by ticked key columns only
  (keep the first row per `id`/`email`/…). Case-insensitive.
- **Understand** — KPI cards (rows, columns, missing cells, duplicates),
  searchable/sortable table, per-column type inference with
  min/max/mean/median/σ for numbers and top values for text.
- **Chart** — local canvas bar chart: category counts or numeric
  distribution, downloadable as PNG.
- **Export** — cleaned CSV (proper quoting), typed JSON
  (numbers as numbers, empty as `null`), Markdown stats report,
  or copy CSV to clipboard.
- **Persistence** — input + options auto-save to `localStorage` on this
  device only; **Clear saved** wipes them. Mobile-friendly layout.

## Run it

No install, no build, no dependencies:

```bash
# just open it
open index.html          # macOS   (xdg-open on Linux, double-click anywhere)
# or serve it
python3 -m http.server 8000   # then http://localhost:8000
```

Works offline after first load. To publish: enable GitHub Pages
(Settings → Pages → `main` / root) — the app is `index.html` at the root.

## Tests

```bash
node tests/run-tests.mjs   # 11 tests, no dependencies
```

Tests extract the real pure logic from `index.html` (`<script id="core">`),
so they can never drift from the shipped code: delimiter detection, quoted
CSV, JSON, number/date fixing, cleaning, key dedupe, statistics, chart
data, export round-trip.

## Honest limits

- Very large files (100k+ rows) will be slow in a browser tab — split first.
- Type inference is heuristic; a column of ZIP codes looks numeric.
- Dates assume `DD/MM/YYYY`; ambiguous `01/02/2026` is read day-first.
- Title-casing is naive for names like "McDonald" or "van der Berg".

## Licence

MIT — see [LICENSE](LICENSE). Free forever, use it anywhere.
