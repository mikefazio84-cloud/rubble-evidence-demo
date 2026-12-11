import { funding } from "./funding.js";
import { studies } from "./research.js";
export const title = { sales: "Sales", profit: "Net profit or loss", cash: "Operating cash" };
export const date = (d) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const num = (n, d = 1) =>
  Number(n.toFixed(d)).toLocaleString("en-US", { maximumFractionDigits: d });
const moneyFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumSignificantDigits: 4,
});
const raw = (n) => moneyFormat.format(Math.abs(n));
export const money = (n, u = "USD") =>
  n == null ? "—" : (n < 0 ? "−" : "") + (u === "USD" ? "$" : u + " ") + raw(n);
const amount = (n, u) => money(Math.abs(n), u);
const exists = (r) => r && Number.isFinite(r[0]);
const pair = (r) => exists(r) && Number.isFinite(r[1]);
const aliases = {
  "wells fargo": "WFC",
  boeing: "BA",
  oracle: "ORCL",
  gamestop: "GME",
  "united parcel service": "UPS",
  "johnson and johnson": "JNJ",
  "jpmorgan chase": "JPM",
  "jp morgan chase": "JPM",
  "lockheed martin": "LMT",
  "home depot": "HD",
  "walt disney": "DIS",
  "goldman sachs": "GS",
  "morgan stanley": "MS",
  "procter and gamble": "PG",
  "apple computer": "AAPL",
  "c3.ai": "AI",
  "j p morgan": "JPM",
  roblox: "RBLX",
  "coca cola": "KO",
  uber: "UBER",
  "microchip technology": "MCHP",
  "rocket lab": "RKLB",
  "united health": "UNH",
  unitedhealth: "UNH",
  "united airlines": "UAL",
  "taiwan semiconductor": "TSM",
  "unitedhealth group": "UNH",
  micron: "MU",
  qualcomm: "QCOM",
  cisco: "CSCO",
  "berkshire hathaway": "BRK-B",
  microstrategy: "MSTR",
  "general electric": "GE",
  "target corporation": "TGT",
  "novo nordisk": "NVO",
  "hims and hers": "HIMS",
  hims: "HIMS",
  "c3 ai": "AI",
  "eli lilly": "LLY",
  soundhound: "SOUN",
  "super micro": "SMCI",
  supermicro: "SMCI",
  "bank of america": "BAC",
  unitedhealthcare: "UNH",
  "warner bros": "WBD",
  disney: "DIS",
  "s and p 500": "SPY",

  microsoft: "MSFT",
  ford: "F",
  tesla: "TSLA",
  amazon: "AMZN",
  meta: "META",
  google: "GOOGL",
  alphabet: "GOOGL",
  nvidia: "NVDA",
  nike: "NKE",
  "american airlines": "AAL",
  "darling ingredients": "DAR",

  berkshire: "BRK-B",
  apple: "AAPL",
  palantir: "PLTR",
  netflix: "NFLX",
  "advanced micro devices": "AMD",
  walmart: "WMT",

  "jp morgan": "JPM",
  jpmorgan: "JPM",
  caterpillar: "CAT",
  coinbase: "COIN",
  sofi: "SOFI",
  darling: "DAR",
  costco: "COST",
  broadcom: "AVGO",
  intel: "INTC",

  salesforce: "CRM",
  "s&p 500": "SPY",
  robinhood: "HOOD",
  starbucks: "SBUX",
};
// A ticker on its own or prefixed by $ always wins. Ignore common words in prose.
const stop = new Set(
  "A ABOUT ABOVE ACT ACTUALLY AFTER AGAIN AHEAD AI ALL AM AMOUNT AND ANY ANYONE ARE AS ASK ASSET AT BACK BAD BALANCE BANKS BE BEAR BEAT BECAUSE BEEN BEFORE BEST BET BETTER BIG BIGGER BILL BOTH BREAK BRING BROKE BULL BURN BUSINESS BUY BUYING BY CAN CAP CAR CARE CASH CASHFLOW CEO CFO CHANGE CHECK CHINA CLOSE CO COMPANY COMPARE COMPARED CONCERN COST COSTS COULD CRASH CRASHED CRASHING CREDIT CRISIS CRUSH CURRENT CUT DANGER DATA DAY DEAL DEBT DECLINE DECLINED DEEP DESPITE DID DIP DO DOES DOING DONE DOWN DROP DUE DURING EARLIER EARLY EARN EARNED EARNINGS EASY END EPS ETF EVEN EXPECT EXPLAIN FALL FALLEN FALLING FALLS FAST FEAR FEEL FELL FINANCE FINANCIAL FINANCIALS FIND FINE FIRM FIRST FLAT FLOW FOCUS FOR FORWARD FREE FROM FUEL FULL FUND FUNDING FUTURE GAIN GAP GET GETTING GIVE GO GOES GOING GOOD GREAT GREATER GROW GROWTH HAD HAPPEN HAPPENED HAS HAVE HEALTH HEAVY HELD HELP HERE HIGH HIM HIT HOLD HOLDING HOW HOWEVER I IF IM IMPACT IMPORTANT IMPROVE IN INC INCLUDING INCREASE INTEREST INTERNATIONAL INTO IPO IS ISNT ISSUE IT ITS IVE JUST KEEP KEEPING LARGEST LAST LATER LATEST LEAD LESS LIKE LIQUIDITY LIVE LONG LOOK LOOKS LOSE LOSING LOSS LOST LOW LOWER MADE MAIN MAKE MAKING MARGIN MARKET MATTER MATTERS MAY ME MIND MONEY MORE MOST MOSTLY MOVE MOVES MOVING MUCH MUST MY NEAR NEED NET NEW NEWS NEXT NO NORMAL NOT NOW ODDS OF OFF OIL OK OLD ON ONCE ONE ONLY OPEN OR OTHER OUT OUTLOOK OVER OWE OWN PAID PANIC PART PAST PAY PAYS PERFORMANCE PICK PLAN POINT POSSIBLE POTENTIAL PREVIOUS PRICE PROBLEM PROFIT PROFITS PUT QUARTER QUICK RAISE RANGE RATE RATES READ REAL REALLY REASON RECENT RECORD RECOVER REPAIR REPORT REPORTS REVENUE REVIEW RIGHT RISING RISK RUN S SAFE SALES SAME SAY SEC SEE SELL SELLING SEND SET SHARE SHEET SHORT SHOULD SHOW SINCE SIT SITE SMALL SO SOLD SOON SOUND SPELL SPEND STAY STEP STILL STOCK STOCKS STOP STRONG SURE SURVIVAL SURVIVE TAKING TALK TARGET TELL THAN THAT THE THEIR THEM THERE THESE THEY THINK THIS THOSE THOUGHTS THREAT TIME TO TODAY TOMORROW TOO TOOK TOP TOTAL TRADE TREND TROUBLE TRUE TURN TWO UNIT UP UPDATE UPDATES US USD USES VALUE VERY VS WAIT WANT WAS WAY WE WELL WHAT WHEN WHERE WHILE WHO WHY WILL WITH WITHOUT WORK WORRIED WORRY WORSE WORST WORTH WOULD WOW YEAR YEARS YES YET YOU YOUR YOY".split(
    " ",
  ),
);
const clean = (s) =>
  s
    .toLowerCase()
    .replace(/[’']s\b/g, "")
    .replace(/[^a-z0-9&]+/g, " ")
    .trim();
export function index(db) {
  const ids = Object.keys(db),
    known = (t) => Object.hasOwn(db, t);
  const names = ids.map((t) => [
    t,
    clean(db[t][0].replace(/\s*\/[A-Z]{2,3}\/?$/, ""))
      .replace(
        /\b(incorporated|inc|corp|co|ltd|corporation|holdings?|group|company|plc|the)\b/g,
        " ",
      )
      .replace(/\s+/g, " ")
      .trim(),
  ]);
  // Prefer the longest complete company name before treating its words as symbols.
  // Otherwise "Rocket Lab" can be mistaken for the unrelated security LAB.
  const sym = (s) => s.toUpperCase().replace(/^\$/, "").replace(/\./g, "-");
  const companies = new Map();
  for (const [ticker, name] of names) {
    if (
      name.length < 4 ||
      stop.has(name.toUpperCase()) ||
      [
        "strategy",
        "capital",
        "group",
        "international",
        "investments",
        "beyond",
        "equity",
        "markets",
        "health",
        "holding",
        "energy",
        "trust",
        "global",
        "company",
        "technologies",
        "brands",
        "partners",
        "technology",
        "penny",
        "vision",
        "strong",
        "materials",
        "healthcare",
      ].includes(name)
    )
      continue;
    if (!companies.has(name)) companies.set(name, []);
    companies.get(name).push(ticker);
  }
  for (const [name, ticker] of Object.entries(aliases)) {
    if (known(ticker)) companies.set(clean(name), [ticker]);
  }
  function candidates(input) {
    const s = input.trim();
    const direct = s.replace(/^\$/, "").toUpperCase();
    if (known(direct)) return [direct];
    if (known(sym(s))) return [sym(s)];
    const full = companies.get(clean(s));
    if (full) return full.slice();
    const parts = s.replace(/[’']s\b/gi, "").match(/\$?[a-z0-9&]+(?:[.-][a-z0-9]+)*/gi) || [];
    const list = new Set();
    for (let i = 0; i < parts.length; i++) {
      const word = parts[i],
        t = sym(word);
      if (word.startsWith("$")) {
        if (known(t)) list.add(t);
        continue;
      }
      let matched = false;
      for (let length = Math.min(parts.length - i, 6); length > 0; length--) {
        const phrase = parts.slice(i, i + length);
        if (phrase.some((p) => p.startsWith("$"))) continue;
        const group = companies.get(clean(phrase.join(" ")));
        if (!group) continue;
        // Uppercase single symbols take precedence over an unrelated company name.
        if (length === 1 && word === t && known(t) && !stop.has(t)) break;
        for (const k of group) list.add(k);
        i += length - 1;
        matched = true;
        break;
      }
      if (matched || !known(t)) continue;
      const explicit =
        word === t &&
        s !== s.toUpperCase() &&
        [
          "COST",
          "NET",
          "ALL",
          "ON",
          "SO",
          "PAY",
          "NOW",
          "LOW",
          "CO",
          "REAL",
          "CASH",
          "GO",
          "FUEL",
          "OPEN",
          "BIG",
          "FAST",
          "GOOD",
          "BILL",
        ].includes(t);
      if (explicit || (!stop.has(t) && (t.length >= 3 || word === t))) list.add(t);
    }
    return [...list];
  }
  function suggest(s) {
    let v = sym(s.trim()),
      k = clean(s);
    if (!k) return [];
    const top = candidates(s);
    if (k.length <= 30)
      for (const [t, x] of names) {
        if (t.startsWith(v) || x.startsWith(k)) top.push(t);
        if (top.length >= 8) break;
      }
    if (!top.length && k.length >= 3)
      for (const [t, n] of names) {
        if (n.includes(k)) top.push(t);
        if (top.length > 7) break;
      }
    return [...new Set(top)].slice(0, 6);
  }
  return { candidates, suggest, known };
}
// Only reuse the active company when the question is about it or one of its metrics.
// Unknown names and explicit tickers should prompt the visitor to clarify.
export function followUp(s) {
  if (s.includes("$")) return false;
  const text = clean(s);
  if (!text) return false;
  const pronoun = /\b(it|its|they|their|them|the company|the business|the stock)\b/.test(text);
  const metric =
    /\b(cash|growth|risk|margin|safe|liquidity|survival|funding|earnings|debt|revenue|profit|profits|survive|sales|bankruptcy|price|dividends|loss|bills|profitability)\b/.test(
      text,
    );
  if (
    !(
      metric ||
      pronoun ||
      /^(what else|what changed|why|should i be worried|tell me more)$/.test(text)
    )
  )
    return false;
  return text
    .split(" ")
    .every(
      (w) =>
        stop.has(w.toUpperCase()) ||
        /^(operating|operations|enough|available|afford|bills|reserves|funded|running|flow|flows|decreasing|increasing|declining|getting|improved|paying|hand|runway|explain|recovered|dividends|bankruptcy|bankrupt|liquid|profitability|risks|margins|else|growing|price|hurt|falling|happening|during|surviving|slowing|happens|doing|paid|left|financing|cover|payments|loans|danger|worried|badly|generated|crash|holding|sustainable|are|likely|enough|downturn|recession)$/.test(
          w,
        ),
    );
}

export const questions = {
  story: "What changed?",
  risk: "Can it survive?",
  cash: "Is cash keeping up?",
  profit: "Is profit holding up?",
  sales: "What happened to sales?",
};
export function intent(s) {
  if (
    /\b(risk\w*|bankrupt\w*|in trouble|in danger|worried|funding|financial distress|credit line|enough cash|cash left|pay (its |their )?bills|cash on hand|cash balance|how much cash|cash reserves|available cash|solven\w*|default|debt|liquid\w*|going under|fail\w*|surviv\w*|running out|dilut\w*|ruin\w*|runway|safe)\b/i.test(
      s,
    )
  )
    return "risk";
  if (/\b(cash|cashflow|operations|operating cash)\b/i.test(s)) return "cash";
  if (/\b(money|profit\w*|earnings|earn|earned|eps|margin\w*|loss\w*)\b/i.test(s)) return "profit";
  if (/\b(sales|revenue\w*|demand|grow\w*)\b/i.test(s)) return "sales";
  return "story";
}
function say(metric, p, u) {
  const [n, o] = p;
  const name = { sales: "Sales", profit: "Net income", cash: "Operating cash" }[metric];
  if (n < 0 && o < 0 && n !== o && (metric === "profit" || metric === "cash")) {
    const subject = metric === "profit" ? "The net loss" : "Cash used in operations";
    return (
      subject + (n > o ? " fell" : " rose") + " from " + amount(o, u) + " to " + amount(n, u) + "."
    );
  }
  if (o == null) return name + " came to " + money(n, u) + ".";
  if (o === n) return name + " was unchanged at " + money(n, u) + ".";
  return name + (n > o ? " rose" : " fell") + " from " + money(o, u) + " to " + money(n, u) + ".";
}
function pct(n) {
  return num(n, 2) + "%";
}
function margins(s, p, u) {
  const a = (p[0] / s[0]) * 100,
    b = (p[1] / s[1]) * 100;
  const gap = p[0] - (s[0] * b) / 100;
  return {
    body:
      "Net margin moved from " +
      pct(b) +
      " to " +
      pct(a) +
      ". At the earlier margin, this period’s sales would imply " +
      money((s[0] * b) / 100, u) +
      " in net income. Reported net income was " +
      money(p[0], u) +
      ".",
    issue:
      Math.abs(gap) < 1
        ? "The margin was essentially unchanged. Look at how much of the sales change came from volume and how much from price."
        : "That is " +
          amount(gap, u) +
          (gap > 0 ? " above" : " below") +
          " the result at the earlier margin. Costs, taxes and one-time gains can all move this number. Check the income statement before attributing the difference to the business.",
    watch:
      "Compare operating profit with net income. Did the change happen in the business itself, or in interest, taxes and one-time items?",
    math: "The comparison holds the earlier net margin fixed and multiplies it by reported sales. Net margin is the tagged net result divided by tagged sales. The comparison cannot establish what caused the change.",
  };
}
function describe(m, p, u) {
  const [a, b] = p,
    k = { cash: "Operating cash", sales: "Sales", profit: "Net income" }[m];
  if (b == null) return k + " was " + money(a, u) + ".";
  if (b === a) return k + " held steady.";
  if (m === "profit" && a < 0 && b < 0)
    return "The net loss " + (a > b ? "narrowed" : "widened") + " by " + amount(a - b, u) + ".";
  if (m === "cash" && a < 0 && b < 0)
    return "Operations used " + amount(a - b, u) + (a > b ? " less" : " more") + " cash.";
  if (m === "profit" && a > 0 && b < 0) return "A loss turned into a profit.";
  if (m === "profit" && a < 0 && b > 0) return "A profit turned into a loss.";
  if (m === "cash" && a > 0 && b < 0) return "Operations started generating cash.";
  if (m === "cash" && a < 0 && b > 0) return "Operations used cash this period.";
  return (
    k +
    (a > b ? " rose " : " fell ") +
    (b > 0 && a >= 0 ? pct((100 * Math.abs(a - b)) / b) : amount(a - b, u)) +
    "."
  );
}
function graphic(data, u, order) {
  const keys = order.filter((k) => pair(data[k])).slice(0, 2);
  if (!keys.length) return {};
  return {
    labels: keys.map((k) => title[k]),
    bars: keys.map((k) => [data[k][1], data[k][0]]),
    unit: u,
    chart: "Year-over-year comparison",
  };
}
export function analyze(t, f, mode = "story") {
  const study = studies[t];
  const [, , , , u, d] = f,
    { sales: s, profit: p, cash: c } = d;
  const complete = pair(s) && pair(p) && s[0] > 0 && s[1] > 0;
  const bank = /^(JPM|BAC|SOFI|C|GS|WFC|USB|MS|COF|AXP|SCHW|PNC|BK|ALLY|TD|RY|HSBC)$/.test(t);
  const ord = [...new Set([mode, "profit", "cash", "sales"])].filter((k) => exists(d[k]));
  const g = graphic(d, u, ord),
    summary = ord.map((k) => say(k, d[k], u)).join(" ");
  const fallback = {
    ...g,
    title: ord.length ? describe(ord[0], d[ord[0]], u) : "Read the source filing.",
    body: summary,
    issue:
      "A single filing cannot establish what drove a stock move. Check events reported since this period before connecting the two.",
    watch:
      "Compare the next report with the same period a year earlier. Look for operating cash moving in the same direction as earnings.",
  };
  if (mode === "risk" && Object.hasOwn(funding, t)) return { ...funding[t], link: study.link };
  if (mode === "risk")
    return {
      ...fallback,
      title: "The funding question is still open.",
      body: exists(c)
        ? say("cash", c, u) +
          " Operating cash describes a period. It does not tell us the balance available to meet the next payment."
        : "The summary does not establish how long cash will last. " +
          (exists(p) ? say("profit", p, u) : "") +
          " Earnings and available cash can differ.",
      issue: bank
        ? "Check the capital ratios, deposits and funding disclosures in the filing. An operating cash comparison is not a bank liquidity test."
        : "Compare unrestricted cash and committed borrowing capacity with debt coming due. If borrowing depends on conditions, check those first.",
      watch: bank
        ? "Have capital or liquidity ratios moved closer to a required minimum?"
        : "Look for a signed refinancing, a change to loan conditions, or new shares that could reduce current owners’ percentage.",
    };
  if (mode === "story" && study) return study;
  if (mode === "cash" && study && ["DAR", "NVDA"].includes(t)) return study;
  if (mode === "sales" && study && ["AAPL", "NKE", "AAL"].includes(t)) return study;
  if (mode === "profit" && study && ["TSLA", "AAL"].includes(t)) return study;
  if (mode === "cash" && t === "NKE")
    return {
      ...fallback,
      title: "Operating cash fell $87 million.",
      body: "Cash fell from $222 million to $135 million. Profit fell $15 million and noncash adjustments fell $123 million. A $51 million improvement in the remaining operating balance changes cushioned the decline.",
      issue:
        "Nike identified employee compensation payments, taxes payable and inventory among the main cash uses. A seasonal quarter can look very different from a full year.",
      watch: "Does operating cash improve as the timing of those payments passes?",
      section: "Liquidity and capital resources",
    };
  if (["cash", "sales", "profit"].includes(mode) && !exists(d[mode]))
    return {
      ...fallback,
      title:
        mode === "cash"
          ? "Check the cash flow statement separately."
          : mode === "sales"
            ? "Sales need a separate check."
            : "Net income needs a separate check.",
      body:
        "This extract has no matching " +
        { cash: "operating cash flow", profit: "net income", sales: "sales" }[mode] +
        " figure for that period. " +
        summary,
      issue:
        mode === "cash"
          ? "Some quarterly filings show cumulative cash for six or nine months. Comparing it with one quarter of earnings would be misleading."
          : "Labels and units vary across industries and filings. Missing values do not mean zero.",
      watch:
        mode === "cash"
          ? "Look for cash from operations in two matching periods. If both reports are cumulative, subtract the previous quarter’s year-to-date amount."
          : "Check the consolidated income statement for the company’s own breakdown.",
    };
  if (
    mode === "cash" ||
    (mode === "story" && pair(c) && pair(p) && (c[0] - c[1]) * (p[0] - p[1]) < 0)
  ) {
    const dir = pair(c) && pair(p) ? Math.sign(c[0] - c[1]) * Math.sign(p[0] - p[1]) : 0;
    let headline = describe("cash", c, u);
    if (dir < 0) {
      const losses = p[0] < 0 && p[1] < 0;
      const outflow = c[0] < 0 && c[1] < 0;
      const betterProfit = p[0] > p[1];
      const earnings = losses
        ? betterProfit
          ? "The net loss narrowed"
          : "The net loss widened"
        : betterProfit
          ? "Net income rose"
          : "Net income fell";
      const operating = outflow
        ? betterProfit
          ? "operations used more cash"
          : "operations used less cash"
        : betterProfit
          ? "operating cash fell"
          : "operating cash rose";
      headline = earnings + " while " + operating + ".";
    }
    return {
      ...fallback,
      title: headline,
      body: say("cash", c, u) + (exists(p) ? " " + say("profit", p, u) : ""),
      issue: bank
        ? "For a lender, changes in funding and loan balances can dominate the cash statement. Check regulatory capital and liquidity directly."
        : exists(p)
          ? "The difference between operating cash and net income was " +
            money(c[0] - p[0], u) +
            ". Payment timing, noncash charges and inventory can move those numbers apart."
          : "Compare this with capital spending and the timing of payments. Cash from operations is measured before most investment spending.",
      watch:
        "Read the reconciliation of profit to cash. Which line explains the largest change, and did it reverse the next period?",
    };
  }
  if (bank)
    return {
      ...fallback,
      title: exists(p) ? describe("profit", p, u) : fallback.title,
      body: exists(p) ? say("profit", p, u) : summary,
      issue:
        "A single sales tag can represent just one source of financial income. It would be misleading to infer a conventional operating margin here.",
      watch: "Look at net interest income, credit losses and capital ratios in the full filing.",
    };
  if (complete && mode !== "sales") {
    let h = describe("profit", p, u);
    if (s[0] > s[1] && p[0] < p[1]) h = "Sales rose while net income fell.";
    if (s[0] < s[1] && p[0] > p[1]) h = "Net income improved on lower sales.";
    return { ...fallback, ...margins(s, p, u), title: h, ...graphic(d, u, ["sales", "profit"]) };
  }
  if (mode === "sales")
    return {
      ...fallback,
      issue:
        "Sales can move because of price changes, units sold, acquisitions or currency. The total alone cannot separate those effects.",
      watch:
        "Compare volumes with average prices and read the segment breakdown. Was the change broad or concentrated?",
    };
  return fallback;
}
