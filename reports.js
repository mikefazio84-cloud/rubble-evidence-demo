// Display the published snapshots independently. A filing never generates a trade.
import { date } from "./engine.js";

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

export function related(t) {
  const example = paperExamples.find((e) => e.ticker === t);
  const updates = companyNews.filter((item) => item.ticker === t);
  let detail = "";
  if (example) {
    const e = example;
    detail = `<section class="extra"><div class="eyebrow">Separate paper decision · ${date(e.reviewed)}</div>
  ${
    e.state === "purchased"
      ? `<h2>Rubble made a paper purchase.</h2>
  <p>From the open on ${date(e.entry)} through ${date(e.mark)}, ${t} returned ${percent(e.stock)}. The same amount in SPY returned ${percent(e.spy)}. The share price moved ${percent(e.priceMove.pct)} from the close on ${date(e.priceMove.start)}, the last trading day before selection.</p>`
      : `<h2>Rubble passed on a purchase.</h2><p>There was no paper position to track. A pass gives no instruction to sell.</p>`
  }
  <p>The filing review above is independent of this decision.</p><a href="#record/paper">See all three public examples →</a></section>`;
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
    `<div class="trail"><div><h2>What happens after a stock falls?</h2><p>I built Rubble to study the business behind a selloff and test whether buying the stock would have beaten an S&amp;P 500 fund over the same dates.</p></div>
 <div><a href="#history">Explore the 20-year simulation →</a><a href="#build">How I built Rubble →</a></div></div>`
  );
}

function score(label, value, sub, peer = "") {
  return `<div class="score ${peer}"><span>${label}</span><strong>${value}</strong>${sub ? "<small>" + sub + "</small>" : ""}</div>`;
}
function scores(left, right) {
  return `<div class="scores">${score(...left)}${score(...right, "peer")}</div>`;
}

// Keep the actual time gaps between observations and show the nearest recorded point.
function seriesChart(container, rows, historical) {
  const name = historical ? "Rubble v1" : featuredReplay.method;
  const heading = historical ? "Simulated account balances" : "Cumulative simulated returns";
  const fmt = historical ? cash : percent;
  const label = (i) => (historical ? rows[i][0] : date(rows[i][0]));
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
 <div class="scrub"><input type="range" aria-label="Explore each recorded date" min="0" max="${rows.length - 1}" value="${rows.length - 1}"></div>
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
 <h2>Rubble v1 vs. the S&amp;P 500</h2>
 <p>Both accounts started with $1 million and include modeled taxes and trading costs. I chose the rules for buying after a crash using the same years shown here.</p>
 <div class="panel">${scores(["Rubble v1 · annualized", "+11.84%", ""], ["SPY · annualized", "+10.04%", ""])}
 <div id="seriesChart"></div></div>
 <p class="caption">The chart connects the opening balance, year-end balances and final June balance. Use the slider to inspect a date.</p>
 <div class="lessons">
 <div class="watch"><h3>How much depended on major selloffs?</h3><p>When I excluded positions that overlapped the 2008, 2009, 2011 or 2020 selloffs, the annual lead fell from 1.80 to 0.13 percentage points. Rubble’s largest decline grew to 56.16%.</p></div>
 <div><h3>How much could the account fall?</h3><p>Measured daily, Rubble fell 54.48% from its high at the worst point. SPY fell 55.34%. The yearly chart skips the daily lows.</p></div>
 </div><a href="#record/paper">See what happened when paper tracking began →</a></article>`;
}

function paperView() {
  const p = paperRecord,
    first = p.marks[0],
    last = p.marks.at(-1);
  const complete = last && last.day === p.through && [last.stock, last.spy].every(Number.isFinite);
  const examples = paperExamples
    .map((e) => {
      const buy = e.state === "purchased";
      return `<article class="case"><div><a class="label" href="#today/${e.ticker}">${e.ticker} ↗</a><h3>${buy ? "Paper purchase" : "Passed"}</h3></div>
 <p>Reviewed ${date(e.reviewed)}${buy ? " · Entry " + date(e.entry) : ""}</p>
 ${buy ? `<div class="pair"><span>Since purchase <b>${percent(e.stock)}</b></span><span>Matched SPY <b>${percent(e.spy)}</b></span></div><p>Since selection <span>${percent(e.priceMove.pct)}</span></p>` : `<p>Rubble did not open a position. A pass gives no instruction to sell.</p>`}
 <a href="#today/${e.ticker}">Open research →</a></article>`;
    })
    .join("");
  return `<article class="recordBody"><div class="eyebrow">Forward paper account · R40 · Through ${date(p.through)}</div>
 <h2>What happened after each decision?</h2>
 <p>Rubble recorded decisions as cases arrived. Each simulated purchase placed $10,000 in the stock and the same amount in SPY at the opening price. Returns use closing prices before fees and taxes.</p>
 <div class="panel paper">${scores(["R40 · " + p.funded + " purchases", complete ? percent(last.stock) : "—", date(first.day) + " – " + date(p.through)], ["Matched SPY", complete ? percent(last.spy) : "—", "Same dollars and entry dates"])}
 <p class="caption">${p.closed} completed positions · ${p.missed} missed decision deadlines · ${p.gaps} missing sessions</p>
 <details class="numbers"><summary>Daily figures and coverage</summary>
 <p>Tracking began ${date(p.firstTracked)}. Missing sessions were ${p.gapDays.map(date).join(" and ")}. A dash marks a missing observation. The first return runs from the open to the close.</p>
 ${table(
   ["Close", "R40", "SPY"],
   p.marks.map((r) => [date(r.day), percent(r.stock), percent(r.spy)]),
 )}</details></div>
 <h3>Three published decisions</h3><p>These examples appeared on Dec 7, 2026 after a delay of at least five days. Returns below end Dec 4. They show two of the purchases and one pass. The account above includes every purchase.</p>
 <div class="cases">${examples}</div><p class="caption">Since selection measures the price change from the decision day’s close, or the prior close if the market was closed. Since purchase starts at the entry price.</p>
 <a href="#record/replays">Compare the replay tests →</a></article>`;
}

function replayView() {
  const r = featuredReplay,
    c = replayComparison,
    end = r.closes.at(-1);
  return `<article class="recordBody"><div class="eyebrow">Historical replays · ${date(r.closes[0][0])} – ${date(end[0])}</div>
 <h2>How much did the method change the result?</h2>
 <p>I compared ${c.count} versions using saved data, including tests with later purchases. ${r.method} had the largest lead over SPY. I selected it for this chart after seeing the results. The tests cover different periods.</p>
 <div class="panel">${scores([r.method + " · replay", percent(end[1]), r.purchases + " simulated purchases"], ["Matched SPY", percent(end[2]), "Original purchase dates"])}
 <div id="seriesChart"></div></div>
 <div class="watch"><h3>Across all ${c.count} versions</h3><p>Results ranged from ${Math.abs(c.low).toFixed(2)} percentage points behind SPY to ${c.high.toFixed(2)} ahead. The median was ${c.median.toFixed(2)} points ahead.</p></div>
 <h3>Three methods, 82 simulated purchases across 79 stocks</h3>
 <p>Each stock and its benchmark use the same holding period.</p>
 ${table(
   ["Method", "Buys", "Beat SPY", "Rubble", "SPY", "Through"],
   replaySummaries.map((r) => [
     r.method,
     r.count,
     r.beatSpy,
     percent(r.stock),
     percent(r.spy),
     date(r.end),
   ]),
 )}
 <a href="#history">See the separate 20-year simulation →</a></article>`;
}

export async function showRecord(el, mode, active) {
  const period = mode === "history";
  const rows = period ? await loadJSON("history.json") : featuredReplay.closes;
  if (!active()) return;
  el.innerHTML = `<div class="pageHead"><h1>Track record</h1><p>Three simulations against SPY, an S&amp;P 500 fund.</p></div>
 <div class="switches" aria-label="Type of test"><a href="#history" ${chosen(mode, "history")}>20-year simulation</a><a href="#record/paper" ${chosen(mode, "paper")}>Paper account</a><a href="#record/replays" ${chosen(mode, "replays")}>Replays</a></div>
 ${period ? historyView() : mode === "paper" ? paperView() : replayView()}`;
  const chart = el.querySelector("#seriesChart");
  if (chart) seriesChart(chart, rows, period);
}

const explanations = {
  MISSING_SOURCE: "The reader gave no source ID.",
  UNKNOWN_SOURCE: "The source ID does not match this notice.",
  MISSING_QUOTE: "The reader gave no quote.",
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
 <p>When a stock crashes, I want to know what changed at the company. Then I want to know whether buying it would have beaten the S&amp;P 500.</p></div>
 <div class="work">
 <div><h2>Research design</h2><p>I designed historical tests and compared each simulated purchase with the same dollars in SPY over the same dates. I also built a tracker to record decisions as new cases came in.</p><a href="#record/paper">Inspect the paper account →</a></div>
 <div><h2>AI and evidence</h2><p>I directed the AI-assisted development. Rubble uses an AI reader to review filings. I built checks for two things a reviewer can verify directly. Did the words appear in the source? Was it available in time?</p><a href="${repo}" target="_blank" rel="noopener">View the public code ↗</a></div>
 <div><h2>Product design</h2><p>I wanted readers to see the math, the source and what to check next. The public demo matches questions to dated figures and written research notes. It runs in your browser.</p><a href="#today/DAR">Explore a filing →</a></div>
 </div>
 <div class="lab" id="lab">
 <div class="eyebrow">Try the citation checker · Fictional example</div>
 <h2>Can a real quote lead to a wrong conclusion?</h2>
 <p>Compare the reader’s claim with the original notice. Try changing a word in the quote or moving the decision time earlier.</p>
 <div class="switches">${[...cases]
   .reverse()
   .map((c) => `<a href="#lab/${c.id}" ${chosen(sample.id, c.id)}>${c.label}</a>`)
   .join("")}</div>
 <div class="labGrid">
 <div class="labLeft">
 <h3>Morrow Quay Freight</h3><p class="caption">Operations notice · ${notice.id} · Apr 6, 2099 at 16:05 UTC</p>
 <blockquote>“${quote(notice.text)}”</blockquote>
 <div id="verdict" aria-live="polite"></div>
 </div>
 <form id="check">
 <label for="claim">Reader’s claim</label><textarea id="claim" rows="2" maxlength="500">${quote(sample.claim)}</textarea>
 <label for="words">Quoted words</label><textarea id="words" rows="2" maxlength="500">${quote(sample.quote)}</textarea>
 <div class="inputs"><div><label for="sourceId">Source ID</label><input id="sourceId" maxlength="40" value="${quote(sample.source)}"></div>
 <div><label for="cutoff">Decision time · UTC</label><select id="cutoff"><option value="2099-04-06T16:10:00Z">16:10 · After</option><option value="2099-04-06T16:04:00Z">16:04 · Before</option></select></div></div>
 <div class="actions"><button type="submit" class="primary">Run citation check</button><button type="reset" class="outline">Reset</button></div>
 </form></div></div>
 <div class="trail code"><div><h2>Inspect the checker</h2><p>The standalone example includes the source, three fictional cases and nine automated tests. The investment rules stay private.</p></div>
 <div><a href="${repo}/blob/main/checker.js" target="_blank" rel="noopener">Read the source ↗</a><a href="Rubble_code_sample.zip" download>Download code sample ↓</a></div></div>`;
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
    result.innerHTML = `<div class="machine"><h3>${issues.length ? "Citation check failed" : "Citation check passed"}</h3><p>${issues.length ? issues.map((i) => explanations[i]).join(" ") : "The source matches, the quote is exact and the notice was available in time."}</p></div>
  <div class="watch"><small>${original ? "Human review · Original example" : "Edited example"}</small><h3>${original ? sample.human : "A reviewer needs to check the meaning"}</h3>
  <p>${original ? sample.reason : "The checker only verifies the source, wording and time. Read the claim against the notice to judge the conclusion."}</p></div>`;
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
