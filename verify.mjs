import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { index, analyze, intent, followUp, questions } from "./engine.js";
import { studies } from "./research.js";
const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const directory = read("reports/directory.json");
const db = {};
for (const prefix of new Set(Object.keys(directory).map((t) => t[0]))) {
  for (const [t, data] of Object.entries(read("reports/" + prefix + ".json"))) {
    assert.equal(t[0], prefix);
    assert.equal(db[t], undefined);
    db[t] = [directory[t], ...data];
  }
}
assert.deepEqual(Object.keys(directory).sort(), Object.keys(db).sort());
const ix = index(db);
let figures = 0,
  full = 0,
  views = 0;
assert.equal(Object.keys(db).length, 10398);
for (const [t, [name, cik, f]] of Object.entries(db)) {
  assert.ok(name && Number.isInteger(cik) && /^[A-Z0-9.-]+$/.test(t));
  assert.equal(ix.candidates(t)[0], t);
  if (!f) continue;
  figures++;
  assert.ok(f[0] <= f[1] && /^\d{10}-\d{2}-\d{6}$/.test(f[3]));
  if (["sales", "profit", "cash"].every((k) => Number.isFinite(f[5][k]?.[1]))) full++;
  for (const topic of Object.keys(questions)) {
    const r = analyze(t, f, topic);
    views++;
    assert.ok(r.title && r.body && r.issue && r.watch);
    assert.doesNotMatch(JSON.stringify(r), /undefined|NaN|Infinity/);
    if (r.bars) assert.ok(r.bars.every((row) => row.length === 2 && row.every(Number.isFinite)));
  }
}
assert.equal(figures, 8496);
assert.equal(full, 3090);
for (const [t, r] of Object.entries(studies)) {
  assert.deepEqual(ix.candidates(r.q), [t]);
  assert.ok(analyze(t, db[t][2], "risk").figures.length === 3);
  assert.ok(r.link.startsWith("https://"));
}
assert.equal(intent("Is AMD making more money?"), "profit");
assert.equal(intent("How much cash does Apple have?"), "risk");
assert.deepEqual(ix.candidates("Can TFIN survive a credit crunch?"), ["TFIN"]);
assert.deepEqual(ix.candidates("What is happening with BRK.B?"), ["BRK-B"]);
assert.deepEqual(ix.candidates("What changed at NVDA today?"), ["NVDA"]);
assert.equal(152958 - (248960 - 129549), 33547);
assert.equal(686455 - 281706, 404749);
assert.equal(394767 - 131131, 263636);
assert.equal(16335 - 13691 - (4635 - 2767), 776);
console.log("Archive verified", { figures, full, views });

const history = read("history.json");
assert.equal(history.length, 22);
assert.deepEqual(history[0], ["Jan 2006", 1e6, 1e6]);
assert.deepEqual(history.at(-1), ["Jun 2026", 9819442, 7052358]);
assert.equal(Object.keys(studies).length, 6);
assert.deepEqual(ix.candidates("What happened to Microsoft's cash flow?"), ["MSFT"]);
assert.deepEqual(ix.candidates("What happened to NVDA and AMD?"), ["NVDA", "AMD"]);
assert.deepEqual(ix.candidates("Can it survive?"), []);
assert.deepEqual(ix.candidates("Why is $F falling?"), ["F"]);
assert.deepEqual(ix.candidates("What changed at QQQZZZZZ?"), []);
assert.equal(intent("How much debt does Apple have?"), "risk");
assert.equal(intent("Is cash keeping up?"), "cash");
assert.equal(intent("What happened to revenue?"), "sales");
assert.equal(intent("Is profit holding up?"), "profit");
console.log("Research examples, routing and simulation endpoints verified.");

for (const [name, symbol] of Object.entries({
  "Rocket Lab": "RKLB",
  "United Airlines": "UAL",
  GameStop: "GME",
  Adobe: "ADBE",
  Roblox: "RBLX",
  Oracle: "ORCL",
  Boeing: "BA",
  Qualcomm: "QCOM",
  CrowdStrike: "CRWD",
  Apple: "AAPL",
})) {
  assert.deepEqual(ix.candidates("What changed at " + name + "?"), [symbol], name);
}
for (const s of [
  "Should I be worried?",
  "Can it survive?",
  "Does the company have enough cash?",
  "What about cash flow?",
  "What did they earn?",
  "What happened to sales?",
])
  assert.ok(followUp(s), s);
for (const s of [
  "Does XYZZZ have enough cash?",
  "What about UnknownName?",
  "What happened to $ZZZZ?",
  "Why did XYZ123 stock fall?",
])
  assert.ok(!followUp(s), s);
assert.equal(intent("Is Tesla in trouble?"), "risk");
assert.equal(intent("What is the risk at MSFT?"), "risk");
console.log("Company names and follow-ups verified.");

const losses = [
  "2025-03-31",
  "2025-05-01",
  "10-Q",
  "",
  "USD",
  { profit: [-10000, -50000], cash: [-60000, -30000] },
];
assert.equal(analyze("TEST", losses, "profit").title, "The net loss narrowed by $40,000.");
assert.equal(
  analyze("TEST", losses, "cash").title,
  "The net loss narrowed while operations used more cash.",
);
const cashOnly = [...losses.slice(0, 5), { cash: losses[5].cash }];
assert.equal(analyze("TEST", cashOnly, "cash").title, "Operations used $30,000 more cash.");
console.log("Net losses and operating cash outflows verified.");

for (const [topic, text] of Object.entries(questions)) {
  assert.equal(followUp(text), true, text);
  assert.equal(intent(text), topic, text);
}
const replay = readFileSync(new URL("replay.js", import.meta.url), "utf8");
const extract = (name) => JSON.parse(replay.split("const " + name + " = ")[1].split(";")[0]);
const featured = extract("featuredReplay");
const comparison = extract("replayComparison");
const end = featured.closes.at(-1);
assert.equal(featured.method, "R20");
assert.deepEqual(end, ["2026-12-04", 1.36, -4.7]);
assert.equal(+(end[1] - end[2]).toFixed(2), comparison.high);
assert.equal(featured.purchases, 19);
console.log("Follow-up questions and the featured R20 comparison verified.");
