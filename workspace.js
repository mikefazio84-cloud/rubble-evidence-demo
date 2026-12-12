import { featuredTest, loadJSON, related, showRecord, showRole } from "./reports.js?v=plain3";
import {
  index,
  analyze,
  intent,
  followUp,
  questions,
  date,
  money,
  title,
} from "./engine.js?v=plain3";
import { studies } from "./research.js?v=plain3";
const $ = (s) => document.getElementById(s);
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const paths = {
  save: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z",
  link: "M9 5H5v14h14v-4M13 4h7v7M20 4l-9 9",
  clock: "M12 7v5l3 2M3 12a9 9 0 1 0 0-.01",
  next: "M6 9l6 6 6-6",
  print: "M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6z",
};
const icon = (k) =>
  '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>';
const ext = (url, txt) =>
  '<a class="out" href="' +
  esc(url) +
  '" target="_blank" rel="noopener noreferrer">' +
  esc(txt) +
  icon("link") +
  "</a>";
const q = $("q"),
  box = $("matches"),
  msg = $("msg"),
  ans = $("answer");
let db,
  ix,
  current = "",
  saved = [],
  selected = -1,
  choices = [],
  local = true;
const pretty = (t) =>
  studies[t]?.name ??
  {
    MSFT: "Microsoft",
    AMD: "Advanced Micro Devices",
    TSM: "Taiwan Semiconductor",
    F: "Ford Motor",
    GOOG: "Alphabet",
    GOOGL: "Alphabet",
    MS: "Morgan Stanley",
    META: "Meta Platforms",
    JPM: "JPMorgan Chase",
    AMZN: "Amazon",
    PLTR: "Palantir",
    SPY: "SPDR S&P 500 ETF Trust",
    QQQ: "Invesco QQQ Trust",
  }[t] ??
  db[t][0];
const archive = (cik) => "https://www.sec.gov/edgar/browse/?CIK=" + cik;
function doc(t) {
  let [, id, f] = db[t];
  if (!f) return archive(id);
  return (
    studies[t]?.link ||
    "https://www.sec.gov/Archives/edgar/data/" +
      id +
      "/" +
      f[3].replaceAll("-", "") +
      "/" +
      (f[6] || f[3] + "-index.htm")
  );
}
function fit() {
  q.style.height = "auto";
  q.style.height = Math.min(130, q.scrollHeight) + "px";
  $("clear").hidden = !q.value;
}
function populate(t) {
  q.value = t;
  fit();
  closeMatches();
}
function closeMatches() {
  choices = [];
  selected = -1;
  box.hidden = true;
  box.innerHTML = "";
  q.removeAttribute("aria-activedescendant");
}
function choose() {
  if (!db) return;
  closeMatches();
  let v = q.value.trim();
  if (!v) return;
  choices = ix.suggest(v);
  if (!choices.length) return;
  box.innerHTML = choices
    .map(
      (t, i) =>
        '<button id="option' +
        i +
        '" role="option" type="button" tabindex="-1" aria-selected="false" data-choice="' +
        t +
        '"><span class="label">' +
        t +
        "</span>" +
        esc(pretty(t)) +
        "</button>",
    )
    .join("");
  box.hidden = false;
}
function savedButton(t) {
  return (
    '<button class="iconBtn" data-save="' +
    t +
    '" aria-label="' +
    (saved.includes(t) ? "Remove saved report" : "Save report") +
    '" aria-pressed="' +
    saved.includes(t) +
    '">' +
    icon("save") +
    "<span>" +
    (saved.includes(t) ? "Saved" : "Save") +
    "</span></button>"
  );
}
function switchSaved(t) {
  saved = saved.includes(t) ? saved.filter((v) => v !== t) : [t, ...saved];
  try {
    localStorage.setItem("rubble.review.v1", JSON.stringify(saved));
  } catch {
    local = false;
  }
  $("count").textContent = saved.length;
  let btn = ans.querySelector("[data-save]");
  if (current === t && btn) btn.outerHTML = savedButton(t);
  if (!$("list").hidden) drawList();
  if (!local)
    msg.textContent = "This browser can only keep your saved reports until you close this page.";
}
function drawList() {
  const where = local
    ? "You can return to these reports in this browser."
    : "This list lasts until you close this page.";
  const empty = `<section class="empty">
    <h2>You haven’t saved any reports yet.</h2>
    <p>Open a company’s report and choose <strong>Save</strong>. It will appear here so you can read it again.</p>
    <div class="actions"><button id="more" class="primary">Find a company</button>
    <button data-t="DAR" class="outline sample">See a sample report</button></div>
    </section>`;
  const entries = saved
    .map((t) => {
      const f = db[t][2],
        r = f ? analyze(t, f) : null;
      return `<article class="listrow">
      <button class="view" data-t="${t}"><span>${esc(pretty(t))}</span><span class="label">${t}</span>
      <small>${f ? "Report from " + date(f[1]) : "Company records"}</small></button>
      <div><h3>${esc(r?.title || "Read the company’s original reports.")}</h3>
      <p>${esc(r?.watch || "Rubble has no matching figures for this symbol. The company’s reports are available from the SEC.")}</p>
      <button class="reopen" data-t="${t}" aria-label="Open report for ${esc(pretty(t))}">Open report →</button></div>
      <button class="remove" data-save="${t}" aria-label="Remove ${esc(pretty(t))} from saved reports">Remove</button>
    </article>`;
    })
    .join("");
  $("list").innerHTML =
    `<div class="listhead"><div><h1>Saved reports</h1>
    ${saved.length ? "<p>" + where + "</p>" : ""}</div>
    ${saved.length ? '<button class="outline" id="more">Find another company</button>' : ""}</div>` +
    (entries || empty);
  $("more").onclick = () => go("#search", { focus: true });
}
function showChart(v, f) {
  if (v.figures) {
    const max = Math.max(...v.figures.map((k) => k[1]));
    return (
      '<aside class="chart"><div class="charthead"><h3>Cash and bills</h3><small>$ millions</small></div><div class="legend">As of ' +
      date(f[0]) +
      "</div>" +
      v.figures
        .map(
          ([name, amt]) =>
            '<div class="plot"><div>' +
            esc(name) +
            '</div><div class="barrow"><div class="track"><div class="fill c1" style="width:' +
            (amt * 100) / max +
            '%"></div></div><span>$' +
            amt.toLocaleString("en-US") +
            "</span></div></div>",
        )
        .join("") +
      '<p class="figNote">' +
      (v.detail ||
        "The amounts come due at different times. Check when the company must pay each bill and what money it can use.") +
      "</p></aside>"
    );
  }
  if (!v.bars?.length)
    return '<aside class="chart"><div class="eyebrow">What we know</div><h3>We have one set of numbers.</h3><p>We don’t have matching numbers from a year earlier. The company’s full report may show how things changed.</p></aside>';
  const max = Math.max(1, ...v.bars.flat().map(Math.abs));
  const fmt = (n) =>
    v.unit.startsWith("$")
      ? "$" + (n >= 100 ? n.toFixed(1) : n.toLocaleString("en-US", { maximumFractionDigits: 2 }))
      : money(n, v.unit);
  return (
    '<aside class="chart"><div class="charthead"><h3>' +
    esc(v.chart) +
    "</h3><small>" +
    esc(v.unit) +
    "</small></div>" +
    '<div class="legend"><span><i></i>Year earlier</span><span><i></i>' +
    (f[2] === "10-Q" || f[2].startsWith("8-K") ? "Quarter" : "Year") +
    " ended " +
    date(f[0]) +
    "</span></div>" +
    v.bars
      .map(
        (p, i) =>
          '<div class="plot"><div>' +
          esc(v.labels[i]) +
          "</div>" +
          p
            .map(
              (n, j) =>
                '<div class="barrow"><div class="track"><div class="fill c' +
                j +
                '" style="width:' +
                (Math.abs(n) * 100) / max +
                '%"></div></div><span>' +
                esc(fmt(n)) +
                "</span></div>",
            )
            .join("") +
          "</div>",
      )
      .join("") +
    (v.bars.flat().some((n) => n < 0)
      ? "<small>A minus sign means a loss or cash going out. The bar shows the size of the amount.</small>"
      : "") +
    (v.math
      ? '<details class="math"><summary>Show the math ' +
        icon("next") +
        "</summary><p>" +
        esc(v.math) +
        "</p></details>"
      : "") +
    "</aside>"
  );
}
function showRows(t, f, v) {
  const u = f[4],
    rows = Object.keys(title).filter((k) => f[5][k]);
  return (
    '<section class="sources"><h2>Check the company’s numbers</h2><p>' +
    esc(f[2]) +
    " · " +
    (f[2] === "10-Q" || f[2].startsWith("8-K") ? "Quarter" : "Year") +
    " ended " +
    date(f[0]) +
    " · " +
    u +
    "</p>" +
    '<table><thead><tr><th scope="col">Reported figure</th><th scope="col">Year earlier</th><th scope="col">This period</th></tr></thead><tbody>' +
    rows
      .map(
        (k) =>
          '<tr><th scope="row">' +
          title[k] +
          "</th><td>" +
          esc(money(f[5][k][1], u)) +
          "</td><td>" +
          esc(money(f[5][k][0], u)) +
          "</td></tr>",
      )
      .join("") +
    "</tbody></table>" +
    '<details class="numbers glossary"><summary>What do these numbers mean?</summary><p>Sales are what the company charged for goods and services. Profit is what it earned after expenses. A loss means expenses were higher than income.</p><p>Cash from the business is the money that came in minus the money paid out to run it. Companies call this operating cash flow. A company can count a sale before the customer pays.</p><p>K means thousand, M means million and B means billion. A dash means a figure is missing. It doesn’t mean zero.</p>' +
    (v.section || studies[t]?.section
      ? "<p>In the original report, look for " + esc(v.section || studies[t]?.section) + ".</p>"
      : "") +
    "</details>" +
    '<div class="sourceLinks">' +
    ext(doc(t), "Read the original report") +
    ext(archive(db[t][1]), "Find newer reports") +
    "</div></section>"
  );
}
function unresolved(t, id) {
  const spy = t === "SPY",
    isFund = /ETF|FUND|TRUST/i.test(db[t][0]);
  return (
    '<section class="openNote"><h2>' +
    (spy
      ? "SPY is the fund Rubble compares its results with."
      : isFund
        ? "First, check what this fund or trust owns."
        : "Rubble found this symbol, but the numbers are missing.") +
    "</h2><p>" +
    (spy
      ? "SPY follows the S&amp;P 500, a group of large U.S. companies. A stock can make money and still do worse than the fund. Rubble compares the same amount of money over the same dates."
      : isFund
        ? "A fund can own many different investments. Its risks depend on what it owns, how much it has in each investment and what it charges. The company figures here can’t answer those questions."
        : "Open the company’s reports at the U.S. Securities and Exchange Commission (SEC). For a first check, look at how much cash the company can use and how much debt it must pay soon.") +
    '</p><div class="sourceLinks">' +
    ext(archive(id), "See reports on the SEC website") +
    (spy
      ? ext(
          "https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-500-etf-trust-spy",
          "Read how SPY works",
        )
      : "") +
    "</div></section>"
  );
}
function showReport(t, mode, question) {
  if (!ix.known(t)) return;
  current = t;
  const [, id, f] = db[t],
    study = studies[t],
    v = f ? analyze(t, f, mode) : null;
  const name = study?.name || (pretty(t).length < 32 && pretty(t) !== db[t][0] ? pretty(t) : t);
  const prompts = {
    story: study?.q || `What changed at ${name}?`,
    risk: `Can ${name} pay its bills?`,
    cash: `Did ${name} bring in more cash?`,
    profit: `How did profit change at ${name}?`,
    sales: `How did sales change at ${name}?`,
  };
  populate(question || prompts[mode]);
  const label = f ? "Report from " + date(f[1]) : "Company records";
  const shortTab = {
    story: "Overview",
    risk: "Bills",
    cash: "Cash",
    profit: "Profit",
    sales: "Sales",
  };
  const tabs = f
    ? '<div class="tabs" role="group" aria-label="Follow-up questions">' +
      Object.entries(questions)
        .map(
          ([k, txt]) =>
            '<button data-topic="' +
            k +
            '" aria-pressed="' +
            (mode === k) +
            '" aria-label="' +
            txt +
            '"><span class="wide">' +
            txt +
            '</span><span class="narrow">' +
            shortTab[k] +
            "</span></button>",
        )
        .join("") +
      "</div>"
    : "";
  const lead =
    '<div class="firm"><div class="co"><div class="nameline"><span class="label">' +
    t +
    "</span><h2>" +
    esc(pretty(t)) +
    '</h2></div><div class="tagline">' +
    esc(label) +
    " · " +
    (v?.link ? "Company report and analysis" : f ? "Past results" : "SEC website") +
    '</div></div><div class="actions">' +
    savedButton(t) +
    '<button class="iconBtn print" id="print" aria-label="Print report">' +
    icon("print") +
    "</button></div></div>";
  let warn = "";
  if (
    /\b(price|fell|falling|is down|down today|drop\w*|today|stock down|crash\w*|right now|news|market|tank\w*|stock fall|selloff|sell.off|plung\w*|latest|down today|recent|stock move|going down|up today)\b/i.test(
      question,
    )
  )
    warn = "Rubble can’t verify today’s price or why it moved. Here’s what the company reported.";
  if (
    /\b(buy(?:ing)?|sell(?:ing)?|worth|recover\w*|rebound\w*|trade|invest\w*|target|beat|forecast|hold|opinion)\b/i.test(
      question,
    ) &&
    question !== study?.q
  )
    warn =
      "Rubble can show how the business changed. It can’t predict the stock price or tell you whether to buy or sell.";
  if (
    !v?.figures &&
    /\b(cash on hand|cash balance|how much cash|cash reserves|available cash)\b/i.test(question)
  )
    warn =
      "This summary shows cash moving through the business. We don’t know how much the company has available today.";
  if (
    /\b(dividends?|stock split|outlook|employees|valuation|cheap|insider\w*|ceo|management|capitalization|p\/e|eps|lawsuits?|options|short interest)\b/i.test(
      question,
    ) &&
    !(t === "DAR" && /dividend/i.test(question))
  )
    warn =
      "These figures can’t answer that question. Here’s what we can check in the company’s report.";
  if (/\b(dilut\w*|issuing shares|share count|ownership|new shares)\b/i.test(question))
    warn =
      "We can’t tell from these numbers whether the company sold new shares. Look for changes in the number of shares in its reports.";
  if (f && f[1] < "2025-12-01")
    warn += " This report was already over a year old in December 2026.";
  if (!f && warn)
    warn =
      "You can read the original reports below. Rubble can’t verify a price change or say whether to trade.";
  const update = v?.next
    ? '<details class="update"><summary>' +
      icon("clock") +
      "<span>What happened in the next report?</span><small>" +
      v.next.date +
      "</small>" +
      icon("next") +
      "</summary><div><h3>" +
      esc(v.next.title) +
      "</h3><p>" +
      esc(v.next.body) +
      "</p>" +
      ext(v.next.url, v.next.label) +
      "</div></details>"
    : "";
  const body = f
    ? '<div class="grid"><section class="insight"><div class="eyebrow">' +
      (v.link ? "What Rubble found" : "What the numbers say") +
      "</div><h1>" +
      esc(v.title) +
      "</h1><p>" +
      esc(v.body) +
      "</p></section>" +
      showChart(v, f) +
      '<section class="notes"><div><h3>What this means</h3><p>' +
      esc(v.issue) +
      '</p></div><div class="watch"><h3>What to check next</h3><p>' +
      esc(v.watch) +
      "</p></div></section></div>" +
      update +
      showRows(t, f, v)
    : unresolved(t, id);
  ans.innerHTML =
    lead +
    tabs +
    (warn ? '<p class="warn" role="note">' + esc(warn.trim()) + "</p>" : "") +
    body +
    related(t);
  document
    .querySelectorAll(".examples button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t));
  $("print").onclick = () => window.print();
  document.title = t + " · Ask Rubble · Michael Fazio";
}
function run() {
  const s = q.value.trim();
  if (!s) {
    q.focus();
    return;
  }
  closeMatches();
  let found = ix.candidates(s);
  if (
    current &&
    (!found.length || s === "cash" || Object.values(questions).includes(s)) &&
    followUp(s)
  )
    found = [current];
  if (found.length !== 1) {
    revision++;
    $("highlight").hidden = true;
    ans.removeAttribute("aria-busy");
    if (location.hash !== "#today") history.replaceState(null, "", "#today");
    let opts = found.length ? found : ix.suggest(s);
    const title =
      found.length > 1 ? "Which company do you mean?" : "Which company are you asking about?";
    msg.innerHTML =
      '<div class="warn">' +
      title +
      " " +
      (opts.length ? "" : "Try its stock symbol or choose an example above.") +
      '<div class="choices">' +
      opts
        .slice(0, 6)
        .map((t) => '<button data-t="' + t + '">' + t + " · " + esc(pretty(t)) + "</button>")
        .join("") +
      "</div></div>";
    ans.innerHTML = "";
    current = "";
    document.title = "Ask Rubble · Company research";
    document
      .querySelectorAll(".examples button")
      .forEach((b) => b.setAttribute("aria-pressed", "false"));
    return;
  }
  const t = found[0];
  let mode = intent(s);
  if (s === studies[t]?.q || (s.toUpperCase() === t && s !== "cash")) mode = "story";
  render(t, mode, s);
  q.blur();
}
q.addEventListener("input", () => {
  fit();
  choose();
});
q.onkeydown = (e) => {
  if (e.key === "Escape") {
    closeMatches();
    return;
  }
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!db) return;
    if (selected >= 0) {
      box.children[selected].click();
    } else run();
    return;
  }
  if (choices.length && ["ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    selected =
      e.key === "ArrowDown"
        ? (selected + 1) % choices.length
        : selected <= 0
          ? choices.length - 1
          : selected - 1;
    [...box.children].forEach((el, i) => el.setAttribute("aria-selected", i === selected));
    q.setAttribute("aria-activedescendant", "option" + selected);
  }
};
$("ask").onsubmit = (e) => {
  e.preventDefault();
  if (db) run();
};
$("clear").onclick = () => {
  populate("");
  q.focus();
};
// A shared URL encodes a symbol and a topic, never the visitor's free text.
let directoryPromise,
  revision = 0;
const parts = new Map();
function directory() {
  if (!directoryPromise)
    directoryPromise = loadJSON("reports/directory.json")
      .then((names) => {
        db = Object.fromEntries(Object.entries(names).map(([t, name]) => [t, [name]]));
        ix = index(db);
        try {
          const list = JSON.parse(localStorage.getItem("rubble.review.v1") || "[]");
          saved = [...new Set(list.filter((t) => typeof t === "string" && ix.known(t)))];
        } catch {
          local = false;
        }
        $("count").textContent = saved.length;
        $("examples").innerHTML = Object.entries(studies)
          .map(
            ([t, r]) =>
              '<button data-t="' + t + '" title="' + esc(r.q) + '">' + esc(r.name) + "</button>",
          )
          .join("");
        $("submit").disabled = false;
      })
      .catch((err) => {
        directoryPromise = null;
        throw err;
      });
  return directoryPromise;
}
function fetchPart(t) {
  const letter = t[0];
  if (!parts.has(letter)) {
    const pending = loadJSON("reports/" + letter + ".json")
      .then((data) => {
        for (const [symbol, row] of Object.entries(data)) {
          if (ix.known(symbol)) db[symbol] = [db[symbol][0], ...row];
        }
      })
      .catch((err) => {
        parts.delete(letter);
        throw err;
      });
    parts.set(letter, pending);
  }
  return parts.get(letter).then(() => {
    if (db[t].length !== 3) throw Error("Incomplete symbol record");
  });
}
function panel(name) {
  const visible = { ask: ans, list: $("list"), record: $("recordPage"), build: $("rolePage") };
  for (const [key, el] of Object.entries(visible)) {
    el.hidden = key !== name;
    $(key + "Tab").setAttribute("aria-pressed", key === name);
  }
  $("searchArea").hidden = name !== "ask";
  msg.textContent = "";
  closeMatches();
  return visible[name];
}
function go(hash, options = {}) {
  if (location.hash !== hash) history.pushState(null, "", hash);
  return route(options);
}
function render(t, mode = "story", question = "", keepScroll = false) {
  return go("#today/" + encodeURIComponent(t) + (mode === "story" ? "" : "/" + mode), {
    question,
    keepScroll,
  });
}
async function route({ question = "", keepScroll = false, focus = false } = {}) {
  const ticket = ++revision;
  const active = () => ticket === revision;
  const [key, symbol, topic] = location.hash.slice(1).split("/");
  const page =
    key === "history" || key === "record"
      ? "record"
      : ["build", "lab", "cases"].includes(key)
        ? "build"
        : key === "list"
          ? "list"
          : "ask";
  const root = panel(page);
  const landing = page === "ask" && (!key || (key === "today" && !symbol));
  $("highlight").hidden = !landing;
  if (landing && !$("highlight").firstChild) $("highlight").innerHTML = featuredTest();
  const t = (symbol || "DAR").toUpperCase();
  // Do not show the last issuer under a new report URL, even for one frame.
  if (page === "ask" && (key === "search" || t !== current)) {
    current = "";
    populate(question || (ix?.known(t) ? t : ""));
    for (const button of document.querySelectorAll(".examples button")) {
      button.setAttribute("aria-pressed", button.dataset.t === t);
    }
    root.innerHTML = '<p class="loading" role="status">Opening the report…</p>';
  } else if (page !== "ask") {
    root.replaceChildren();
  }
  root.setAttribute("aria-busy", "true");
  if (!keepScroll) window.scrollTo(0, 0);
  document.title =
    {
      record: "Track record",
      build: "Michael Fazio · My role",
      list: "Saved reports",
      ask: "Stock research by Michael Fazio",
    }[page] + " · Rubble";
  const loading = setTimeout(() => {
    if (active()) root.innerHTML = '<p class="loading">Loading…</p>';
  }, 250);
  try {
    if (page === "record") {
      const mode =
        key === "history" || symbol === "history"
          ? "history"
          : symbol === "paper"
            ? "paper"
            : "replays";
      await showRecord(root, mode, active);
      return;
    }
    if (page === "build") {
      await showRole(
        root,
        key === "lab" ? symbol || "unsupported" : key === "cases" ? "unsupported" : "",
        active,
      );
      return;
    }
    await directory();
    if (!active()) return;
    if (page === "list") {
      await Promise.all(saved.map(fetchPart));
      if (active()) drawList();
      return;
    }
    if (key === "search") {
      current = "";
      populate("");
      ans.innerHTML = "";
      for (const b of document.querySelectorAll(".examples button"))
        b.setAttribute("aria-pressed", "false");
      if (focus) q.focus();
      return;
    }
    if (!ix.known(t)) {
      populate(t.slice(0, 190));
      current = "";
      ans.innerHTML = "";
      msg.textContent = "Check the symbol or choose an example below the search field.";
      return;
    }
    await fetchPart(t);
    if (!active()) return;
    const mode = Object.hasOwn(questions, topic) ? topic : "story";
    showReport(t, mode, question);
    if (focus) {
      q.focus();
      q.select();
    }
    if (keepScroll)
      ans.querySelector('.tabs [aria-pressed="true"]')?.focus({ preventScroll: true });
    document.fonts.ready.then(fit);
  } catch (e) {
    if (!active()) return;
    console.error(e);
    root.innerHTML =
      '<p class="loading">We couldn’t load this page. <button class="outline" id="retry">Retry</button></p>';
  } finally {
    clearTimeout(loading);
    if (active()) root.removeAttribute("aria-busy");
  }
}
window.addEventListener("popstate", () => route());
window.addEventListener("resize", () => {
  if (!$("searchArea").hidden) fit();
});
$("askTab").onclick = () => go(current ? "#today/" + current : "#today", { focus: true });
$("listTab").onclick = () => go("#list");
$("recordTab").onclick = () => go("#record/replays");
$("buildTab").onclick = () => go("#build");
$("home").onclick = () => go("#today");
$("method").onclick = $("coverage").onclick = () => $("info").showModal();
$("close").onclick = () => $("info").close();
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    go(link.getAttribute("href"));
    return;
  }
  const b = e.target.closest("button");
  if (b?.dataset.choice) {
    const t = b.dataset.choice,
      s = q.value.trim(),
      typed = ix.candidates(s).includes(t);
    render(
      t,
      typed && s.split(/\s+/).length > 1 && s !== studies[t]?.q ? intent(s) : "story",
      typed ? s : "",
    );
    q.blur();
  }
  if (!e.target.closest("#ask")) closeMatches();
  if (b?.dataset.t) render(b.dataset.t);
  if (b?.dataset.topic) render(current, b.dataset.topic, "", true);
  if (b?.dataset.save) switchSaved(b.dataset.save);
  if (b?.id === "retry") route();
});
route();
// Keep the saved count and search controls ready on direct links to other pages.
if ($("searchArea").hidden) directory().catch(() => {});
