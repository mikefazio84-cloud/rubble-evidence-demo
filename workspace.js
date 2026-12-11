import { loadJSON, related, showRecord, showRole } from "./reports.js";
import { index, analyze, intent, followUp, questions, date, money, title } from "./engine.js";
import { studies } from "./research.js";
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
    (saved.includes(t) ? "Remove from review list" : "Save to review list") +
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
  if (!local) msg.textContent = "The review list will last for this session only.";
}
function drawList() {
  $("list").innerHTML =
    '<div class="listhead"><div><h1>Review list</h1><p>Compare the questions to take into your next meeting. ' +
    (local ? "Saved on this device." : "Saved for this session.") +
    '</p></div><button class="outline" id="more">Find a company</button></div>' +
    (saved.length
      ? saved
          .map((t) => {
            let f = db[t][2],
              r = f ? analyze(t, f) : null;
            return (
              '<div class="listrow"><button class="view" data-t="' +
              t +
              '"><span class="label">' +
              t +
              "</span><span>" +
              esc(pretty(t)) +
              "</span><small>" +
              (f ? date(f[1]) : "SEC directory") +
              "</small></button><div><h3>" +
              esc(r?.title || "Review the underlying security.") +
              "</h3><p>" +
              esc(r?.watch || "Open the issuer record to see which reports are available.") +
              '</p></div><button class="remove" data-save="' +
              t +
              '" aria-label="Remove ' +
              t +
              ' from review list">Remove</button></div>'
            );
          })
          .join("")
      : '<div class="empty"><h2>Keep the companies you want to revisit.</h2><p>Use Save on a report to collect it here, along with the question to check next.</p><button data-t="DAR" class="primary">Explore Darling Ingredients</button></div>');
  $("more").onclick = () => {
    go("#today", { focus: true });
  };
}
function showChart(v, f) {
  if (v.figures) {
    const max = Math.max(...v.figures.map((k) => k[1]));
    return (
      '<aside class="chart"><div class="charthead"><h3>Funding snapshot</h3><small>$ millions</small></div><div class="legend">As of ' +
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
        "These balances have different uses and due dates. They are not a calculation of cash available to shareholders.") +
      "</p></aside>"
    );
  }
  if (!v.bars?.length)
    return '<aside class="chart"><div class="eyebrow">Comparison limit</div><h3>One period available</h3><p>This extract lacks a matching prior figure. Review the original report before drawing a trend.</p></aside>';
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
      ? "<small>Bar length shows magnitude. A minus sign indicates a negative value.</small>"
      : "") +
    (v.math
      ? '<details class="math"><summary>How Rubble calculated this ' +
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
    '<section class="sources"><h2>Check the filing</h2><p>' +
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
    '<div class="sourceLinks">' +
    ext(doc(t), v.section || studies[t]?.section || "Original filing") +
    ext(archive(db[t][1]), "Check for newer filings") +
    "</div></section>"
  );
}
function unresolved(t, id) {
  const spy = t === "SPY",
    isFund = /ETF|FUND|TRUST/i.test(db[t][0]);
  return (
    '<section class="openNote"><h2>' +
    (spy
      ? "SPY is Rubble’s market benchmark."
      : isFund
        ? "Start with the security’s structure."
        : "The SEC record is the next place to check.") +
    "</h2><p>" +
    (spy
      ? "SPY tracks the S&P 500 before expenses. To test a recovery, compare the same starting dollars on the same dates, including distributions and trading costs. A gain can still fall short of the index."
      : isFund
        ? "A pool of holdings may have very different risks from an operating company. Check its holdings, fees and concentration. This entry has no comparable set of company figures."
        : "Rubble matched the symbol to an issuer but could not extract a comparable set of accounts. Open the latest report and check the filing date, security class, debt due and available cash.") +
    '</p><div class="sourceLinks">' +
    ext(archive(id), "Open SEC record") +
    (spy
      ? ext(
          "https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-500-etf-trust-spy",
          "Fund objective",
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
  populate(
    question ||
      (mode === "story" ? study?.q || "What changed at " + t + "?" : t + " · " + questions[mode]),
  );
  const label = f
    ? (f[2].startsWith("8-K") ? "Released " : "Filed ") + date(f[1])
    : "Issuer directory";
  const shortTab = {
    story: "Overview",
    risk: "Survival",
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
    (v?.link ? "Research note" : f ? "Archived figures" : "SEC record") +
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
    warn =
      "This archive cannot verify a live price move or its cause. The figures below come from the dated report.";
  if (
    /\b(buy(?:ing)?|sell(?:ing)?|worth|recover\w*|rebound\w*|trade|invest\w*|target|beat|forecast|hold|opinion)\b/i.test(
      question,
    ) &&
    question !== study?.q
  )
    warn = "This review covers the business. It does not forecast returns or recommend a trade.";
  if (
    !v?.figures &&
    /\b(cash on hand|cash balance|how much cash|cash reserves|available cash)\b/i.test(question)
  )
    warn =
      "The extract does not give the available cash balance. Operating cash is a flow over time.";
  if (
    /\b(dividends?|stock split|outlook|employees|valuation|cheap|insider\w*|ceo|management|capitalization|p\/e|eps|lawsuits?|options|short interest)\b/i.test(
      question,
    ) &&
    !(t === "DAR" && /dividend/i.test(question))
  )
    warn = "This question goes beyond the available figures. Here is the related filing context.";
  if (/\b(dilut\w*|issuing shares|share count|ownership|new shares)\b/i.test(question))
    warn =
      "The extract cannot verify new share issuance. Check the stockholders’ equity statement and any later financing terms.";
  if (f && f[1] < "2025-12-01") warn += " This filing is over a year old as of December 2026.";
  if (!f && warn)
    warn =
      "This entry links to the issuer’s filings. The archive cannot assess a recent price change or make a trading recommendation.";
  const update = v?.next
    ? '<details class="update"><summary>' +
      icon("clock") +
      "<span>What did the next filing show?</span><small>" +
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
      (v.link ? "Rubble’s reading" : "What the numbers say") +
      "</div><h1>" +
      esc(v.title) +
      "</h1><p>" +
      esc(v.body) +
      "</p></section>" +
      showChart(v, f) +
      '<section class="notes"><div><h3>How to read it</h3><p>' +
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
  if (current && (!found.length || s === "cash") && followUp(s)) found = [current];
  if (found.length !== 1) {
    revision++;
    ans.removeAttribute("aria-busy");
    if (location.hash !== "#today") history.replaceState(null, "", "#today");
    let opts = found.length ? found : ix.suggest(s);
    const title =
      found.length > 1 ? "Which company do you mean?" : "Enter a ticker or choose a company.";
    msg.innerHTML =
      '<div class="warn">' +
      title +
      " " +
      (opts.length ? "" : "Check the spelling or try one of the examples above.") +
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
  if (s === studies[t]?.q || s.toUpperCase() === t) mode = "story";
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
              '<button data-t="' +
              t +
              '"><span>' +
              t +
              '</span> <span class="desc">' +
              esc(r.short) +
              "</span></button>",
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
  const t = (symbol || "DAR").toUpperCase();
  // Do not show the last issuer under a new report URL, even for one frame.
  if (page === "ask" && t !== current) {
    current = "";
    populate(question || (ix?.known(t) ? t : ""));
    for (const button of document.querySelectorAll(".examples button")) {
      button.setAttribute("aria-pressed", button.dataset.t === t);
    }
    root.innerHTML = '<p class="loading" role="status">Opening the filing archive…</p>';
  } else if (page !== "ask") {
    root.replaceChildren();
  }
  root.setAttribute("aria-busy", "true");
  if (!keepScroll) window.scrollTo(0, 0);
  document.title =
    {
      record: "Track record",
      build: "Michael Fazio · My role",
      list: "Review list",
      ask: "Stock research by Michael Fazio",
    }[page] + " · Rubble";
  const loading = setTimeout(() => {
    if (active()) root.innerHTML = '<p class="loading">Opening the archive…</p>';
  }, 250);
  try {
    if (page === "record") {
      const mode =
        key === "history" || symbol === "history"
          ? "history"
          : symbol === "replays"
            ? "replays"
            : "paper";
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
      '<p class="loading">This part of the archive could not load. <button class="outline" id="retry">Retry</button></p>';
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
$("recordTab").onclick = () => go("#history");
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
