// Tests extract the REAL pure logic from index.html (<script id="core">) — no copy to drift.
import { readFileSync } from "node:fs";
import assert from "node:assert";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const m = { exports: {} };
new Function("module", "exports", core)(m, m.exports);
const D = m.exports;
let n = 0; const t = (name, fn) => { fn(); n++; console.log("✓", name); };

t("delimiter auto-detect ; , tab", () => {
  assert.equal(D.detectDelimiter("a;b;c"), ";");
  assert.equal(D.detectDelimiter("a,b,c"), ",");
  assert.equal(D.detectDelimiter("a\tb\tc"), "\t");
});
t("CSV quoted commas + escaped quotes", () => {
  const tbl = D.parseInput('name,note\n"Turing, Alan","said ""hi"""');
  assert.deepEqual(tbl.rows, [["Turing, Alan", 'said "hi"']]);
});
t("JSON array of objects, missing keys, nested", () => {
  const tbl = D.parseInput('[{"a":1,"b":{"x":2}},{"a":3}]');
  assert.deepEqual(tbl.headers, ["a", "b"]);
  assert.equal(tbl.rows[1][1], "");
  assert.equal(tbl.rows[0][1], '{"x":2}');
});
t("fixNumber european + currency + thousands", () => {
  assert.equal(D.fixNumber("1 200,50 €"), "1200.5");
  assert.equal(D.fixNumber("1,500"), "1500");
  assert.equal(D.fixNumber("12,5"), "12.5");
  assert.equal(D.fixNumber("hello"), "hello");
});
t("fixDate to ISO, invalid untouched", () => {
  assert.equal(D.fixDate("31/12/2026"), "2026-12-31");
  assert.equal(D.fixDate("99/99/2026"), "99/99/2026");
});
t("clean: trim, numbers, empty rows, dedupe", () => {
  const tbl = D.parseInput("name;amount\n Ada ;1 200,50 €\nAda;1200.5\n;;\nGrace;980");
  const r = D.cleanTable(tbl, { trim: true, numbers: true, emptyRows: true, dedupe: true });
  assert.equal(r.rows.length, 2);
  assert.equal(r.report.removedDup, 1);
  assert.equal(r.report.removedEmpty, 1);
});
t("dedupe by key columns only", () => {
  const tbl = D.parseInput("id,val\n1,a\n1,b\n2,c");
  const r = D.cleanTable(tbl, { dedupe: true }, [0]);
  assert.deepEqual(r.rows, [["1", "a"], ["2", "c"]]);
});
t("stats: numeric mean/median/missing, text top", () => {
  const tbl = D.parseInput("city,score\nParis,10\nParis,20\nLyon,\nParis,30");
  const s = D.columnStats(tbl);
  assert.equal(s[1].mean, 20); assert.equal(s[1].median, 20); assert.equal(s[1].missing, 1);
  assert.equal(s[0].top[0].value, "Paris"); assert.equal(s[0].top[0].count, 3);
});
t("chart data categories + numeric bins", () => {
  const tbl = D.parseInput("city,score\nParis,10\nParis,20\nLyon,30");
  assert.deepEqual(D.chartData(tbl, 0).values, [2, 1]);
  assert.equal(D.chartData(tbl, 1).values.reduce((a, b) => a + b, 0), 3);
});
t("export CSV quoting round-trip + JSON types", () => {
  const tbl = { headers: ["a", "b"], rows: [["x,y", "42"], ["", "hi"]] };
  assert.deepEqual(D.parseInput(D.toCSV(tbl)).rows, tbl.rows);
  assert.deepEqual(JSON.parse(D.toJSON(tbl)), [{ a: "x,y", b: 42 }, { a: null, b: "hi" }]);
});
t("stats report markdown", () => assert.match(D.statsReport(D.parseInput("a\n1\n2")), /\| a \| number \|/));
console.log(`\n${n} tests passed`);
