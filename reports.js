// Display the published snapshots independently. A filing never generates a trade.
import { date } from "./engine.js?v=plain3";

const repo = "https://github.com/mikefazio84-cloud/rubble-evidence-demo";
const cash = (n) => "$" + n.toLocaleString("en-US");
const percent = (n) =>
  Number.isFinite(n) ? (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(2) + "%" : "—";
const quote = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const chosen = (a, b) => (a === b ? 'aria-current="page"' : "");
const table = (
  headers,
  rows,
) => `<div class="tableWrap"><table><thead><tr>${headers.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
<tbody>${rows
  .map(
    (row) =>
      `<tr><th scope="row">${row[0]}</th>${row
        .slice(1)
        .map((v) => `<td>${v}</td>`)
        .join("")}</tr>`,
  )
  .join("")}</tbody></table></div>`;

export async function loadJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw Error("Could not open " + path);
  return response.json();
}

const company = { DAR: "Darling Ingredients", TFIN: "Triumph Financial", AAL: "American Airlines" };
function movement(n) {
  if (!Number.isFinite(n)) return "had no recorded result";
  if (n === 0) return "broke even";
  return (n > 0 ? "gained " : "lost ") + Math.abs(n).toFixed(2) + "%";
}

// Use the same dates, values and scale for both lines as on the full chart.
export function featuredTest() {
  const { method, purchases, closes } = featuredReplay;
  const end = closes.at(-1);
  const { line } = plotLines(closes, false);
  return `<a class="featuredTest" href="#record/replays">
    <div class="testIntro"><span class="eyebrow">Best of ${replayComparison.count} historical tests</span>
    <span class="testDates">${date(closes[0][0]).replace(", " + end[0].slice(0, 4), "")} – ${date(end[0])} · ${purchases} simulated purchases</span></div>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <polyline points="${line(2)}" stroke="var(--muted)" vector-effect="non-scaling-stroke"/>
    <polyline points="${line(1)}" stroke="var(--orange)" vector-effect="non-scaling-stroke"/></svg>
    <div class="testValues"><span>${method} <b>${percent(end[1])}</b></span><span>S&amp;P 500 fund <b>${percent(end[2])}</b></span></div>
    <span class="testLink">See the ${method} test →</span></a>`;
}

export function related(t) {
  const example = paperExamples.find((e) => e.ticker === t);
  const updates = companyNews.filter((item) => item.ticker === t);
  let detail = "";
  if (example) {
    const e = example;
    detail = `<details class="announcement"><summary>Separate R40 test · ${date(e.reviewed)}<span>Did Rubble choose this stock?</span></summary>
  ${
    e.state === "purchased"
      ? `<p>Yes. From the opening price on ${date(e.entry)} through ${date(e.mark)}, ${company[t]} ${movement(e.stock)}. The same amount in SPY, a fund that follows the S&amp;P 500, ${movement(e.spy)}.</p>
  <p>The price changed by ${percent(e.priceMove.pct)} if you start at the close on ${date(e.priceMove.start)}, the last trading day before the decision.</p>`
      : `<p>Rubble skipped this stock. There was no purchase to track. That decision tells us nothing about whether to sell shares we already own.</p>`
  }
  <p>No money changed hands. The company report above is separate from this decision.</p><a href="#record/paper">See all three R40 examples →</a></details>`;
  }
  const news = updates
    .map(
      (n) =>
        `<details class="announcement"><summary>Company announcement · ${date(n.day)}<span>${quote(n.headline)}</span></summary><p>${quote(n.detail)}</p><a href="${quote(n.source)}" target="_blank" rel="noopener noreferrer">Read the announcement ↗</a></details>`,
    )
    .join("");
  return (
    news +
    detail +
    `<div class="trail"><div><h2>What happens after a stock falls?</h2><p>I built Rubble to ask two questions. Did the business get worse? How would buying the stock have compared with putting the same money in an S&amp;P 500 fund?</p></div>
 <div><a href="#record/replays">See the R20 test →</a><a href="#build">How I built Rubble →</a></div></div>`
  );
}

function score(label, value, sub, peer = "") {
  return `<div class="score ${peer}"><span>${label}</span><strong>${value}</strong>${sub ? "<small>" + sub + "</small>" : ""}</div>`;
}
function scores(left, right) {
  return `<div class="scores">${score(...left)}${score(...right, "peer")}</div>`;
}

function plotLines(rows, historical) {
  const vals = rows.flatMap((r) => r.slice(1));
  const low = historical ? 0 : Math.floor(Math.min(...vals) / 2) * 2;
  const high = historical ? 10e6 : Math.ceil(Math.max(...vals) / 2) * 2;
  const times = rows.map(([s]) =>
    historical
      ? s === "Jan 2006"
        ? Date.UTC(2006, 0, 5)
        : s === "Jun 2026"
          ? Date.UTC(2026, 5, 8)
          : Date.UTC(+s.slice(-4), 11, 31)
      : Date.parse(s),
  );
  const x = (i) => (100 * (times[i] - times[0])) / (times.at(-1) - times[0]);
  const y = (v) => (100 * (high - v)) / (high - low);
  const line = (k) => rows.map((r, i) => x(i) + "," + y(r[k])).join(" ");
  return { line, x, y, low, high };
}

// Keep the actual time gaps between observations and show the nearest recorded point.
function seriesChart(container, rows, historical) {
  const name = historical ? "Rubble v1" : featuredReplay.method;
  const heading = historical ? "Simulated account balances" : "Cumulative simulated returns";
  const fmt = historical ? cash : percent;
  const label = (i) => (historical ? rows[i][0] : date(rows[i][0]));
  const { line, x, y, low, high } = plotLines(rows, historical);
  const axis = (n) => (historical ? "$" + n / 1e6 + "M" : +n.toFixed(1) + "%");
  const ticks = historical
    ? [0, 2e6, 4e6, 6e6, 8e6, 10e6]
    : Array.from({ length: (high - low) / 2 + 1 }, (_, i) => low + i * 2);
  const endpoints = historical
    ? [0, 5, 10, 15, 21]
    : [0, Math.round(rows.length / 3), Math.round((2 * rows.length) / 3), rows.length - 1];
  container.innerHTML = `<div class="readout" aria-live="off"><span id="period"></span><span>${name} <b id="balance"></b></span><span>SPY <b id="benchmark"></b></span></div>
 <div class="series" role="img" aria-label="${heading}. ${name} ended at ${fmt(rows.at(-1)[1])} and SPY at ${fmt(rows.at(-1)[2])}. All values are available in the table below.">
  ${ticks.map((n) => `<div class="gridline" style="top:${y(n)}%"><span>${axis(n)}</span></div>`).join("")}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
   <polyline points="${line(2)}" class="benchmark" vector-effect="non-scaling-stroke"/>
   <polyline points="${line(1)}" class="seriesPrimary" vector-effect="non-scaling-stroke"/>
  </svg>
  <div class="guide"></div><i class="dot primaryDot"></i><i class="dot spyDot"></i>
  ${endpoints.map((i, k) => `<span class="axisLabel" style="left:${x(i)}%;transform:translateX(${k === 0 ? 0 : k === endpoints.length - 1 ? -100 : -50}%)">${historical ? label(i).slice(-4) : label(i).split(",")[0]}</span>`).join("")}
 </div>
 <div class="scrub"><input type="range" aria-label="Choose a date" min="0" max="${rows.length - 1}" value="${rows.length - 1}"></div>
 <details class="numbers"><summary>${historical ? "See all account balances" : "See all daily returns"}</summary>${table(
   ["Date", name, "SPY"],
   rows.map((r, i) => [label(i), fmt(r[1]), fmt(r[2])]),
 )}</details>`;
  const get = (s) => container.querySelector(s);
  const slider = get("input");
  function point(i) {
    const [_, a, b] = rows[i];
    get("#period").textContent = label(i);
    get("#balance").textContent = fmt(a);
    get("#benchmark").textContent = fmt(b);
    slider.value = i;
    slider.setAttribute(
      "aria-valuetext",
      label(i) + ", " + name + " " + fmt(a) + ", SPY " + fmt(b),
    );
    get(".guide").style.left = x(i) + "%";
    for (const [selector, v] of [
      [".primaryDot", a],
      [".spyDot", b],
    ]) {
      get(selector).style.left = x(i) + "%";
      get(selector).style.top = y(v) + "%";
    }
  }
  const plot = get(".series");
  function nearest(e) {
    const box = plot.getBoundingClientRect();
    const target = (100 * (e.clientX - box.left)) / box.width;
    const closest = rows.reduce(
      (best, r, i) => (Math.abs(x(i) - target) < Math.abs(x(best) - target) ? i : best),
      0,
    );
    point(closest);
  }
  plot.onpointermove = nearest;
  plot.onpointerdown = nearest;
  slider.oninput = () => point(+slider.value);
  point(rows.length - 1);
}

function historyView() {
  return `<article class="recordBody">
 <div class="eyebrow">Historical simulation · Jan 5, 2006 – Jun 8, 2026</div>
 <h2>What happened to $1 million over 20 years?</h2>
 <p>In this test, $1 million grew to $9.82 million with Rubble and $7.05 million with SPY. Both results include estimated taxes and trading costs. I used these same years to choose the rules, so the result may look better than it would with new data.</p>
 <div class="panel">${scores(["Rubble v1 · per year", "+11.84%", ""], ["SPY · per year", "+10.04%", ""])}
 <div id="seriesChart"></div></div>
 <p class="caption">Each percentage is the steady yearly return that would produce the final balance. Move the slider to see the opening balance, each year-end and the final balance in June.</p>
 <div class="lessons">
 <div class="watch"><h3>Most of Rubble’s lead came from four market drops.</h3><p>I reran the test without investments held during the drops in 2008, 2009, 2011 and 2020. Rubble’s yearly lead shrank from 1.80 percentage points to 0.13. Its worst fall grew to 56.16%.</p></div>
 <div><h3>Both accounts lost more than half their value at one point.</h3><p>In the original test, Rubble’s biggest fall from a previous high was 54.48%. SPY’s was 55.34%. I measured this daily. The yearly chart skips those lows.</p></div>
 </div><a href="#record/replays">See the separate R20 test →</a></article>`;
}

function paperView() {
  const p = paperRecord,
    first = p.marks[0],
    last = p.marks.at(-1);
  const complete = last && last.day === p.through && [last.stock, last.spy].every(Number.isFinite);
  const examples = paperExamples
    .map((e) => {
      const buy = e.state === "purchased";
      return `<article class="case"><div><a class="label" href="#today/${e.ticker}">${e.ticker} ↗</a><h3>${company[e.ticker]}</h3></div>
 <p>${buy ? "Simulated purchase on " + date(e.entry) : "Skipped on " + date(e.reviewed)}</p>
 ${buy ? `<div class="pair"><span>Stock <b>${percent(e.stock)}</b></span><span>SPY <b>${percent(e.spy)}</b></span></div><p>Price change from the close before the decision <span>${percent(e.priceMove.pct)}</span></p>` : `<p>Rubble chose to skip this stock. There was no purchase to track.</p>`}
 <a href="#today/${e.ticker}">Read the company report →</a></article>`;
    })
    .join("");
  return `<article class="recordBody"><div class="eyebrow">R40 · Simulated purchases · Through ${date(p.through)}</div>
 <h2>How did R40 do when it had to decide in advance?</h2>
 <p>${complete ? `R40’s purchases ${movement(last.stock)}. The same money in SPY ${movement(last.spy)}.` : "The latest result is missing."} This version of Rubble recorded each decision before the result was known. The test is too short to say how R40 would do over a full year.</p>
 <div class="panel paper">${scores(["R40 · " + p.funded + " purchases", complete ? percent(last.stock) : "—", date(first.day) + " – " + date(p.through)], ["SPY", complete ? percent(last.spy) : "—", "Same amount and dates"])}
 <p>For each purchase, I compared $10,000 in the stock with $10,000 in SPY. Both started at the opening price. I used closing prices to track changes before fees and taxes.</p>
 <p class="caption">${p.closed === 0 ? "Rubble hadn’t sold any of the stocks yet." : `Rubble had sold ${p.closed} of the stocks.`} It missed ${p.missed} decision deadlines. Records are missing for ${p.gaps} trading days.</p>
 <details class="numbers"><summary>See daily results and missing dates</summary>
 <p>Tracking began on ${date(p.firstTracked)}. The missing dates were ${p.gapDays.map(date).join(" and ")}. A dash means no result was recorded.</p>
 ${table(
   ["Close", "R40", "SPY"],
   p.marks.map((r) => [date(r.day), percent(r.stock), percent(r.spy)]),
 )}</details></div>
 <h3>Three decisions from November 28, 2026</h3><p>I published these examples on December 7 after waiting at least five days. They show two of the three purchases and one stock Rubble skipped. The totals above include every purchase.</p>
 <div class="cases">${examples}</div><p class="caption">The stock and SPY returns start at the opening price on November 30. The separate price change starts at the close on November 27, before the decision. Both comparisons end on December 4.</p>
 <a href="#record/replays">See the R20 test →</a></article>`;
}

function replayView() {
  const r = featuredReplay,
    c = replayComparison,
    end = r.closes.at(-1);
  return `<article class="recordBody"><div class="eyebrow">Historical simulation · ${date(r.closes[0][0])} – ${date(end[0])}</div>
 <h2>${r.method} beat the S&amp;P 500 fund by ${(end[1] - end[2]).toFixed(2)} percentage points.</h2>
 <p>${r.method} is one of the ways Rubble tests buying stocks after a drop. Across ${r.purchases} simulated purchases, ${r.method} ${movement(end[1])} while SPY ${movement(end[2])}. I chose this chart after seeing all ${c.count} results. It had the biggest lead over SPY.</p>
 <div class="panel">${scores(["Rubble · " + r.method, percent(end[1]), r.purchases + " simulated purchases"], ["S&P 500 fund · SPY", percent(end[2]), "Same purchase dates"])}
 <div id="seriesChart"></div></div>
 <p class="caption">These are total returns over the dates shown. Move the slider to compare the two results on a particular day.</p>
 <div class="watch"><h3>How did the other versions do?</h3><p>The weakest version finished ${Math.abs(c.low).toFixed(2)} percentage points behind SPY. When I ranked the ${c.count} results, the one in the middle beat SPY by ${c.median.toFixed(2)} points. Some versions waited longer to buy. The tests cover different dates.</p></div>
 <h3>Three versions, 82 simulated purchases across 79 stocks</h3>
 <p>R20, R30 and R40 use different rules for buying after a stock falls. “Beat SPY” counts how many purchases earned more or lost less than SPY over the same dates.</p>
 ${table(
   ["Version", "Buys", "Beat SPY", "Rubble", "SPY", "Through"],
   replaySummaries.map((r) => [
     r.method,
     r.count,
     r.beatSpy,
     percent(r.stock),
     percent(r.spy),
     date(r.end),
   ]),
 )}
 <a href="#history">See the 20-year test →</a></article>`;
}

export async function showRecord(el, mode, active) {
  const period = mode === "history";
  const rows = period ? await loadJSON("history.json") : featuredReplay.closes;
  if (!active()) return;
  el.innerHTML = `<div class="pageHead"><h1>Track record</h1><p>I compared Rubble with SPY, a fund that follows the S&amp;P 500. All results are simulations.</p></div>
 <div class="switches" aria-label="Type of test"><a href="#record/replays" ${chosen(mode, "replays")}>R20 results</a><a href="#history" ${chosen(mode, "history")}>20-year test</a><a href="#record/paper" ${chosen(mode, "paper")}>R40 decisions</a></div>
 ${period ? historyView() : mode === "paper" ? paperView() : replayView()}`;
  const chart = el.querySelector("#seriesChart");
  if (chart) seriesChart(chart, rows, period);
}

const explanations = {
  MISSING_SOURCE: "The answer doesn’t say which notice it used.",
  UNKNOWN_SOURCE: "The answer names the wrong notice.",
  MISSING_QUOTE: "The answer gives no quote.",
  QUOTE_NOT_FOUND: "The quoted words do not appear exactly in the notice.",
  INVALID_TIME: "One of the times could not be read.",
  SOURCE_TOO_LATE: "The notice appeared after the selected decision time.",
};

export async function showRole(el, preset, active) {
  const { notice, cases } = await loadJSON("fixtures.json");
  if (!active()) return;
  const sample = cases.find((c) => c.id === preset) || cases.find((c) => c.id === "unsupported");
  el.innerHTML = `<div class="pageHead roleHead"><div class="eyebrow">Michael Fazio · My role</div>
 <h1>How I built Rubble</h1>
 <p>When a stock crashes, did the business get worse, or did investors overreact? I built Rubble to study that question and test what would have happened if I’d bought the stock.</p></div>
 <div class="work">
 <div><h2>What I built</h2><p>I designed the research, directed the AI-assisted development and built this demo. It matches your question to a company report, shows the math and tells you what to check next.</p><a href="#today/DAR">Read a sample report →</a></div>
 <div><h2>How I tested it</h2><p>I compared each simulated purchase with putting the same money in an S&amp;P 500 fund on the same dates. Then I built a way to record new decisions before I knew the results.</p><a href="#record/replays">See my best historical test →</a></div>
 <div><h2>Tools I use</h2><p>I use Claude Code to build and debug applications and GitHub to track changes to my code. I’m also learning Grok Build.</p><a href="${repo}" target="_blank" rel="noopener">See my code on GitHub ↗</a></div>
 </div>
 <div class="lab" id="lab">
 <div class="eyebrow">How I check AI answers · Fictional example</div>
 <h2>Can an AI quote the right words and still get the answer wrong?</h2>
 <p>Rubble uses AI to read company reports. I built a check for the source, exact words and date. A person still has to decide whether the quote supports the claim. Try changing a word or moving the decision to before the notice came out.</p>
 <div class="switches">${[...cases]
   .reverse()
   .map(
     (c) =>
       `<a href="#lab/${c.id}" ${chosen(sample.id, c.id)}>${{ unsupported: "Wrong conclusion", missing: "Missing quote", supported: "Supported claim" }[c.id]}</a>`,
   )
   .join("")}</div>
 <div class="labGrid">
 <div class="labLeft">
 <h3>Morrow Quay Freight</h3><p class="caption">Operations notice · ${notice.id} · Apr 6, 2099 at 16:05 UTC</p>
 <blockquote>“${quote(notice.text)}”</blockquote>
 <div id="verdict" aria-live="polite"></div>
 </div>
 <form id="check">
 <label for="claim">AI’s claim</label><textarea id="claim" rows="2" maxlength="500">${quote(sample.claim)}</textarea>
 <label for="words">Quoted words</label><textarea id="words" rows="2" maxlength="500">${quote(sample.quote)}</textarea>
 <div class="inputs"><div><label for="sourceId">Source ID</label><input id="sourceId" maxlength="40" value="${quote(sample.source)}"></div>
 <div><label for="cutoff">Decision time · UTC</label><select id="cutoff"><option value="2099-04-06T16:10:00Z">16:10 · After</option><option value="2099-04-06T16:04:00Z">16:04 · Before</option></select></div></div>
 <div class="actions"><button type="submit" class="primary">Check the quote</button><button type="reset" class="outline">Reset</button></div>
 </form></div></div>
 <div class="trail code"><div><h2>How the check works</h2><p>The standalone example includes the source, three fictional cases and nine automated tests. The investment rules stay private.</p></div>
 <div><a href="${repo}/blob/main/checker.js" target="_blank" rel="noopener">Read the code ↗</a><a href="Rubble_code_sample.zip" download>Download code sample ↓</a></div></div>`;
  const find = (id) => el.querySelector("#" + id);
  const result = find("verdict"),
    form = find("check");
  function run() {
    const response = {
      source: find("sourceId").value,
      quote: find("words").value,
      cutoff: find("cutoff").value,
      claim: find("claim").value,
    };
    const issues = checkCitation(notice, response);
    const original = Object.entries(response).every(([key, v]) => v === sample[key]);
    result.innerHTML = `<div class="machine"><h3>${issues.length ? "The source check failed" : "The quote and date check out"}</h3><p>${issues.length ? issues.map((i) => explanations[i]).join(" ") : "The source matches, the quote is exact and the notice was available in time."}</p></div>
  <div class="watch"><small>${original ? "A person checks the meaning" : "Edited example"}</small><h3>${original ? sample.human : "A reviewer needs to check the meaning"}</h3>
  <p>${original ? sample.reason : "Read the notice again. Does it actually say what the answer claims?"}</p></div>`;
  }
  form.oninput = () => {
    result.innerHTML = "<p>Run the check to review your changes.</p>";
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    run();
    if (matchMedia("(max-width: 775px)").matches) result.scrollIntoView({ block: "nearest" });
  };
  form.onreset = (event) => {
    event.preventDefault();
    find("claim").value = sample.claim;
    find("words").value = sample.quote;
    find("sourceId").value = sample.source;
    find("cutoff").value = sample.cutoff;
    run();
  };
  run();
  if (preset) el.querySelector(".lab").scrollIntoView({ block: "start" });
}
