import { funding } from "./funding.js?v=plain3";
import { studies } from "./research.js?v=plain3";
export const title = {
  sales: "Sales",
  profit: "Net profit or loss",
  cash: "Cash from the business",
};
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
// Use the same rounding as the tables. Spell out the scale in sentences.
const inWords = (n, u) =>
  money(n, u)
    .replace(/([\d,.]+)K$/, (_, digits) =>
      Math.round(Number(digits.replaceAll(",", "")) * 1000).toLocaleString("en-US"),
    )
    .replace(
      /(\d)([MBT])$/,
      (_, digit, k) => digit + " " + { M: "million", B: "billion", T: "trillion" }[k],
    );
const amount = (n, u) => inWords(Math.abs(n), u);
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
  "A ABOUT ABOVE ACT ACTUALLY AFTER AGAIN AHEAD AI ALL AM AMOUNT AND ANY ANYONE ARE AS ASK ASSET AT BACK BAD BALANCE BANKS BE BEAR BEAT BECAUSE BEEN BEFORE BEST BET BETTER BIG BIGGER BILL BOTH BREAK BRING BROKE BULL BURN BUSINESS BUY BUYING BY CAN CAP CAR CARE CASH CASHFLOW CEO CFO CHANGE CHANGED CHECK CHINA CLOSE CO COMPANY COMPARE COMPARED CONCERN COST COSTS COULD CRASH CRASHED CRASHING CREDIT CRISIS CRUSH CURRENT CUT DANGER DATA DAY DEAL DEBT DECLINE DECLINED DEEP DESPITE DID DIP DO DOES DOING DONE DOWN DROP DUE DURING EARLIER EARLY EARN EARNED EARNINGS EASY END EPS ETF EVEN EXPECT EXPLAIN FALL FALLEN FALLING FALLS FAST FEAR FEEL FELL FINANCE FINANCIAL FINANCIALS FIND FINE FIRM FIRST FLAT FLOW FOCUS FOR FORWARD FREE FROM FUEL FULL FUND FUNDING FUTURE GAIN GAP GET GETTING GIVE GO GOES GOING GOOD GREAT GREATER GROW GROWTH HAD HAPPEN HAPPENED HAS HAVE HEALTH HEAVY HELD HELP HERE HIGH HIM HIT HOLD HOLDING HOW HOWEVER I IF IM IMPACT IMPORTANT IMPROVE IN INC INCLUDING INCREASE INTEREST INTERNATIONAL INTO IPO IS ISNT ISSUE IT ITS IVE JUST KEEP KEEPING LARGEST LAST LATER LATEST LEAD LESS LIKE LIQUIDITY LIVE LONG LOOK LOOKS LOSE LOSING LOSS LOST LOW LOWER MADE MAIN MAKE MAKING MARGIN MARKET MATTER MATTERS MAY ME MIND MONEY MORE MOST MOSTLY MOVE MOVES MOVING MUCH MUST MY NEAR NEED NET NEW NEWS NEXT NO NORMAL NOT NOW ODDS OF OFF OIL OK OLD ON ONCE ONE ONLY OPEN OR OTHER OUT OUTLOOK OVER OWE OWN PAID PANIC PART PAST PAY PAYS PERFORMANCE PICK PLAN POINT POSSIBLE POTENTIAL PREVIOUS PRICE PROBLEM PROFIT PROFITS PUT QUARTER QUICK RAISE RANGE RATE RATES READ REAL REALLY REASON RECENT RECORD RECOVER REPAIR REPORT REPORTS REVENUE REVIEW RIGHT RISING RISK RUN S SAFE SALES SAME SAY SEC SEE SELL SELLING SEND SET SHARE SHEET SHORT SHOULD SHOW SINCE SIT SITE SMALL SO SOLD SOON SOUND SPELL SPEND STAY STEP STILL STOCK STOCKS STOP STRONG SURE SURVIVAL SURVIVE TAKING TALK TARGET TELL THAN THAT THE THEIR THEM THERE THESE THEY THINK THIS THOSE THOUGHTS THREAT TIME TO TODAY TOMORROW TOO TOOK TOP TOTAL TRADE TREND TROUBLE TRUE TURN TWO UNIT UP UPDATE UPDATES US USD USES VALUE VERY VS WAIT WANT WAS WAY WE WELL WHAT WHEN WHERE WHILE WHO WHY WILL WITH WITHOUT WORK WORRIED WORRY WORSE WORST WORTH WOULD WOW YEAR YEARS YES YET YOU YOUR YOY".split(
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
  risk: "Can it pay its bills?",
  cash: "Did it bring in more cash?",
  profit: "Did profit change?",
  sales: "Did sales change?",
};
export function intent(s) {
  if (
    /\b(risk\w*|bankrupt\w*|in trouble|in danger|afford|bills|worried|funding|financial distress|credit line|enough cash|cash left|pay (its |their )?bills|cash on hand|cash balance|how much cash|cash reserves|available cash|solven\w*|default|debt|liquid\w*|going under|fail\w*|surviv\w*|running out|dilut\w*|ruin\w*|runway|safe)\b/i.test(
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
  const name = { sales: "Sales", profit: "Profit", cash: "Cash from running the business" }[metric];
  if (n < 0 && o < 0 && n !== o && (metric === "profit" || metric === "cash")) {
    const subject = metric === "profit" ? "The net loss" : "Cash used in operations";
    return (
      subject + (n > o ? " fell" : " rose") + " from " + amount(o, u) + " to " + amount(n, u) + "."
    );
  }
  if (metric === "profit" && n < 0 && o >= 0 && o != null)
    return (
      "The company lost " +
      amount(n, u) +
      " after " +
      (o === 0 ? "breaking even" : "earning " + amount(o, u)) +
      " a year earlier."
    );
  if (metric === "profit" && n >= 0 && o < 0)
    return (
      "The company " +
      (n === 0 ? "broke even" : "earned " + amount(n, u)) +
      " after losing " +
      amount(o, u) +
      " a year earlier."
    );
  if (metric === "cash" && n < 0 && o >= 0 && o != null)
    return (
      "The business spent " +
      amount(n, u) +
      " more than it brought in. A year earlier, it " +
      (o === 0 ? "broke even." : "brought in " + amount(o, u) + " more than it spent.")
    );
  if (metric === "cash" && n >= 0 && o < 0)
    return (
      "The business " +
      (n === 0 ? "broke even" : "brought in " + amount(n, u) + " more than it spent") +
      ". A year earlier it spent " +
      amount(o, u) +
      " more than it brought in."
    );
  if (o == null && n < 0 && metric === "profit") return "The company lost " + amount(n, u) + ".";
  if (o == null && n < 0 && metric === "cash")
    return "The business spent " + amount(n, u) + " more than it brought in.";
  if (o == null) return name + " came to " + inWords(n, u) + ".";
  if (o === n) return name + " stayed at " + inWords(n, u) + ".";
  return (
    name + (n > o ? " rose" : " fell") + " from " + inWords(o, u) + " to " + inWords(n, u) + "."
  );
}
function pct(n) {
  return num(n, 2) + "%";
}
function margins(s, p, u) {
  const a = (p[0] / s[0]) * 100,
    b = (p[1] / s[1]) * 100;
  const gap = p[0] - (s[0] * b) / 100;
  const perHundred = (value) => {
    const amt = Math.abs(value);
    const valueText =
      amt > 0 && amt < 0.01 ? "less than " + money(0.01, u) : money(+amt.toFixed(2), u);
    return value === 0 ? "broke even" : (value > 0 ? "earned " : "lost ") + valueText;
  };
  const earlierProfit = (s[0] * b) / 100;
  const comparison =
    Math.abs(gap) < 1
      ? "The company kept about the same share of each sale as a year earlier."
      : "The actual result was " +
        amount(gap, u) +
        (gap > 0 ? " above" : " below") +
        " what the company would have earned at last year’s profit rate.";
  return {
    body: say("sales", s, u) + " " + say("profit", p, u),
    issue:
      "For every " +
      money(100, u) +
      " in sales, the company " +
      perHundred(a) +
      ". A year earlier it " +
      perHundred(b) +
      ".",
    watch:
      "Did the cost of running the business change? Check whether interest, taxes or a one-time gain or loss also affected profit.",
    math:
      "The share of sales left as profit is called net profit margin. Divide profit by sales to get " +
      pct(a) +
      ", compared with " +
      pct(b) +
      " a year earlier. At the old rate, this period’s sales would mean " +
      (earlierProfit < 0 ? "a loss of " : "a profit of ") +
      amount(earlierProfit, u) +
      ". " +
      comparison,
  };
}
function describe(m, p, u) {
  const [a, b] = p,
    k = { cash: "Cash from the business", sales: "Sales", profit: "Profit" }[m];
  if (b == null) return say(m, p, u);
  if (b === a) return k + " held steady.";
  if (m === "profit" && a < 0 && b < 0)
    return "The net loss " + (a > b ? "narrowed" : "widened") + " by " + amount(a - b, u) + ".";
  if (m === "cash" && a < 0 && b < 0)
    return "Operations used " + amount(a - b, u) + (a > b ? " less" : " more") + " cash.";
  if (m === "profit" && a > 0 && b < 0) return "A loss turned into a profit.";
  if (m === "profit" && a < 0 && b > 0) return "A profit turned into a loss.";
  if (m === "cash" && a > 0 && b < 0)
    return "The business started bringing in more cash than it spent.";
  if (m === "cash" && a < 0 && b > 0) return "The business spent more cash than it brought in.";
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
    chart: "Compared with last year",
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
    title: ord.length ? describe(ord[0], d[ord[0]], u) : "See the company’s report.",
    body: summary,
    issue:
      "This report tells us how the business did. We can’t tell from this report alone why the stock price changed.",
    watch:
      "Compare the next report with the same period a year earlier. Did the company’s profit and cash from the business both rise or fall?",
  };
  if (mode === "risk" && Object.hasOwn(funding, t)) return { ...funding[t], link: study.link };
  if (mode === "risk")
    return {
      ...fallback,
      title: "We can’t tell yet if the company can pay its next bills.",
      body: exists(c)
        ? say("cash", c, u) +
          " That tells us how much cash moved through the business. We still need to know what’s in the bank and when the bills are due."
        : "This summary doesn’t show how much money the company can use today. " +
          (exists(p) ? say("profit", p, u) : "") +
          " Even a profitable company can run short of cash.",
      issue: bank
        ? "A bank needs money to cover withdrawals and absorb losses on loans. The cash it earned this period only tells part of that story."
        : "Compare the bills due soon with the cash the company can use. If it needs to borrow, check whether its lenders have agreed to lend the money.",
      watch: bank
        ? "How much room does the bank have above the minimum amounts it must keep to cover withdrawals and absorb losses?"
        : "Did the company arrange a new loan, change an old one or sell more shares? Selling new shares can leave each owner with a smaller share of the business.",
    };
  if (mode === "story" && study) return study;
  if (mode === "cash" && study && ["DAR", "NVDA"].includes(t)) return study;
  if (mode === "sales" && study && ["AAPL", "NKE", "AAL"].includes(t)) return study;
  if (mode === "profit" && study && ["TSLA", "AAL"].includes(t)) return study;
  if (mode === "cash" && t === "NKE")
    return {
      ...fallback,
      title: "Nike’s business brought in $87 million less cash.",
      body: "Nike brought in $135 million from running its business, down from $222 million in the same quarter a year earlier. Nike pointed to employee pay, taxes and money spent on goods it had yet to sell.",
      issue:
        "Some large bills arrive at specific times of year. One quarter may give a different picture from the full year.",
      watch: "Did Nike bring in more cash once those bills were paid?",
      math: "Profit fell $15 million. Adjustments for items that did not involve cash fell $123 million. Other changes in what Nike held, owed and was owed helped by $51 million. Together these explain the $87 million drop in cash from operations.",
      section: "Nike’s cash flow statement",
    };
  if (["cash", "sales", "profit"].includes(mode) && !exists(d[mode]))
    return {
      ...fallback,
      title:
        mode === "cash"
          ? "We can’t isolate cash from this period."
          : mode === "sales"
            ? "We couldn’t find a comparable sales figure."
            : "We couldn’t find a comparable profit figure.",
      body:
        "Rubble’s summary has no separate " +
        { cash: "operating cash flow", profit: "net income", sales: "sales" }[mode] +
        " figure for this period. " +
        summary,
      issue:
        mode === "cash"
          ? "Some companies give a total for six or nine months. Comparing that with three months of profit would give the wrong impression."
          : "Companies use different names for the same kinds of figures. A missing number doesn’t mean zero.",
      watch:
        mode === "cash"
          ? "Find “cash from operations” in the company’s report. Check how many months it covers before comparing it with last year."
          : "Open the company’s report and find the income statement. It lists what the company earned and spent.",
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
          ? "Profit rose"
          : "Profit fell";
      const operating = outflow
        ? betterProfit
          ? "operations used more cash"
          : "operations used less cash"
        : betterProfit
          ? "cash from the business fell"
          : "cash from the business rose";
      headline = earnings + " while " + operating + ".";
    }
    return {
      ...fallback,
      title: headline,
      body: say("cash", c, u) + (exists(p) ? " " + say("profit", p, u) : ""),
      issue: bank
        ? "For a lender, customer deposits and loans can move a lot of cash. Check how much money it can use to cover withdrawals and losses on loans."
        : exists(p)
          ? (c[0] === p[0]
              ? "Cash from the business matched the reported profit or loss."
              : "Cash from running the business was " +
                amount(c[0] - p[0], u) +
                (c[0] > p[0] ? " higher" : " lower") +
                " than the reported profit or loss.") +
            " A company can count a sale before the customer pays. It can also pay for goods before selling them."
          : "This cash figure leaves out most spending on new equipment and buildings. Paying for those still takes money.",
      watch:
        "In the cash flow statement, look for changes in unpaid customer bills and goods waiting to be sold. Did either explain the gap?",
    };
  }
  if (bank)
    return {
      ...fallback,
      title: exists(p) ? describe("profit", p, u) : fallback.title,
      body: exists(p) ? say("profit", p, u) : summary,
      issue:
        "A bank earns money from interest and fees. The sales figure in a summary can leave out part of that income.",
      watch:
        "How much did the bank earn in interest after paying depositors? How much did it lose on loans?",
    };
  if (complete && mode !== "sales") {
    let h = describe("profit", p, u);
    if (s[0] > s[1] && p[0] < p[1])
      h =
        p[0] < 0
          ? p[1] < 0
            ? "Sales rose and the loss grew."
            : "Sales rose, yet the company lost money."
          : "Sales rose, yet profit fell.";
    if (s[0] < s[1] && p[0] > p[1])
      h =
        p[0] < 0
          ? "Sales fell and the loss shrank."
          : p[1] < 0
            ? "The company turned a profit even as sales fell."
            : "Profit grew even as sales fell.";
    return { ...fallback, ...margins(s, p, u), title: h, ...graphic(d, u, ["sales", "profit"]) };
  }
  if (mode === "sales")
    return {
      ...fallback,
      issue:
        "A company can sell more items, charge a different price or buy another business. Exchange rates can also change the total. These figures alone can’t tell us which happened.",
      watch:
        "Did the company sell more items or change its prices? Look for the answer in the sales figures for each part of the business.",
    };
  return fallback;
}
