// Retrospective notes. Date-specific context is kept separate from later updates.
const sec = "https://www.sec.gov/Archives/edgar/data/";
export const studies = {
  DAR: {
    name: "Darling Ingredients",
    short: "Cash flow",
    q: "Why did operating cash fall at DAR as profit recovered?",
    title: "A change in dividend timing outweighed the cash decline.",
    body: "Operating cash fell $96.0 million. A year earlier, Darling had received $129.5 million in distributions from businesses it partly owns. This quarter it received none. Take that line out of both periods and operating cash rose $33.5 million.",
    issue:
      "The timing of a dividend can change the picture. Darling disclosed that Diamond Green Diesel paid $68.7 million after the quarter ended. That money belongs to the next period.",
    watch:
      "Did the payments resume, and did cash from other sources hold up? Check both lines in the next cash flow statement.",
    chart: "Operating cash flow",
    unit: "$ millions",
    labels: ["As reported", "Excluding distributions"],
    bars: [
      [248.96, 152.958],
      [119.411, 152.958],
    ],
    math: "The earlier $248.960m less $129.549m gives $119.411m. This period’s $152.958m includes zero distributions. The $33.547m increase is a comparison that removes just one line. It is not a forecast or a substitute for reported cash.",
    source: "916540/000091654026000013/dar-20260404.htm",
    section: "Cash flows and the Diamond Green Diesel note",
    next: {
      date: "Aug 7, 2026",
      title: "Distributions resumed. Cash excluding them also rose.",
      body: "In the first six months, distributions reached $281.7m, up from $131.1m. Subtracting them from operating cash leaves $404.7m, up from $263.6m a year earlier. Both contributed to the recovery. These are six-month totals, including the quarter above.",
      url: sec + "916540/000091654026000023/dar-20260704.htm",
      label: "Six-month cash flow statement",
    },
  },
  AAL: {
    name: "American Airlines",
    short: "Fuel costs",
    q: "Why did American Airlines earn less on record sales?",
    title: "Higher fuel costs absorbed 95% of the extra revenue.",
    body: "Revenue rose $2.34 billion. Fuel and related taxes rose $2.22 billion. That left just $125 million of extra revenue to cover increases in other costs. Operating income fell from $1.14 billion to $446 million.",
    issue:
      "American reported stronger demand. The pressure came from how much each flight cost to operate. The fuel comparison alone does not explain every change in profit.",
    watch:
      "Would the rise in revenue outpace the next fuel increase by enough to restore a profit?",
    chart: "Sales and fuel expense",
    unit: "$ billions",
    labels: ["Revenue", "Fuel and related taxes"],
    bars: [
      [14.392, 16.735],
      [2.663, 4.881],
    ],
    math: "Fuel and taxes rose $2.218bn. Revenue rose $2.343bn. Dividing the first increase by the second gives 94.7%. The ratio compares the two dollar increases.",
    source: "6201/000000620126000052/aal-20260630.htm",
    section: "Group statements of operations",
    next: {
      date: "Oct 22, 2026",
      title: "Revenue grew faster than fuel expense. The airline still lost money.",
      body: "Third-quarter revenue rose $2.64 billion year over year. Fuel and related taxes rose $1.87 billion. That left $776 million more before other expenses. The group reported a $269 million net loss.",
      url: sec + "6201/000000620126000065/R2.htm",
      label: "Third-quarter operating results",
    },
  },
  NKE: {
    name: "Nike",
    short: "China sales",
    q: "How much of Nike’s sales decline came from Greater China?",
    title: "Greater China accounted for 65% of the total sales decline.",
    body: "Nike’s reported sales fell $507 million. Greater China alone accounted for $332 million of that drop. The region sold 26% fewer pairs of shoes while the average price per pair held steady on a currency-neutral basis.",
    issue:
      "The region’s gross margin improved from 47.2% to 47.5% even as operating earnings fell 34%. Selling fewer units deserves a closer look than price cutting alone.",
    watch:
      "Are footwear volumes recovering in Greater China, and can Nike sell those units without giving up margin?",
    chart: "Where sales fell",
    unit: "$ billions",
    labels: ["Worldwide", "Greater China"],
    bars: [
      [11.72, 11.213],
      [1.512, 1.18],
    ],
    math: "Greater China reported a $332m decline. Total reported revenue fell $507m. Their ratio is about 65.48%. Other regions can offset one another. The reported sales comparison includes currency effects.",
    source: "320187/000032018726000193/nke-20260831.htm",
    section: "Consolidated revenue and Greater China results",
  },
  NVDA: {
    name: "NVIDIA",
    short: "Cash vs. profit",
    q: "Did operating cash keep up with NVIDIA’s profit?",
    title: "Cash doubled alongside profit. Collections deserve a closer look.",
    body: "Operations generated $48.25 billion against $65.29 billion in net income. That works out to 74 cents of operating cash per dollar of profit, almost the same as a year earlier.",
    issue:
      "Receivables and inventory together used $26.2 billion of cash this quarter, versus $10.4 billion a year earlier. Growth can require more cash before customers pay. These figures alone do not establish a collection problem.",
    watch:
      "In the next report, did customers pay down the higher receivables? Compare cash from operations with profit again.",
    chart: "Profit and cash",
    unit: "$ billions",
    labels: ["Net income", "Operating cash"],
    bars: [
      [31.91, 65.287],
      [23.75, 48.253],
    ],
    math: "Operating cash divided by net income was 73.9% versus 74.4% a year earlier. Receivables used $18.052bn and inventory used $8.148bn during this quarter.",
    link: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/",
    section: "Quarterly cash flow statement",
  },
  TSLA: {
    name: "Tesla",
    short: "Costs",
    q: "Why did Tesla’s profit fall while sales grew?",
    title: "Operating expenses grew faster than gross profit.",
    body: "Tesla earned $873 million more in gross profit. Operating expenses increased $1.40 billion. The difference cut operating income by $525 million, even though sales rose 26%.",
    issue:
      "Research and development rose $782 million. That spending could support future products. The filing shows its cost today, while future sales from it remain uncertain.",
    watch:
      "Can gross profit growth cover the extra operating expenses? Track operating income separately from interest and other income.",
    chart: "The cost of growth",
    unit: "$ billions",
    labels: ["Gross profit", "Operating expenses"],
    bars: [
      [3.878, 4.751],
      [2.955, 4.353],
    ],
    math: "Gross profit less operating expenses was $398m, down from $923m. Operating income excludes interest, other income and taxes. Net profit in the table is attributable to common shareholders.",
    source: "1318605/000162828026049270/tsla-20260630.htm",
    section: "Statements of operations",
  },
  AAPL: {
    name: "Apple",
    short: "iPhone sales",
    q: "How dependent was Apple’s growth on the iPhone?",
    title: "The iPhone supplied 63% of Apple’s sales growth.",
    body: "Sales rose $15.38 billion. The iPhone contributed $9.67 billion of that increase. Apple said higher sales of Pro models were the main reason iPhone revenue rose.",
    issue:
      "The rest of the business still added $5.71 billion in revenue. Services accounted for $3.32 billion of that increase. Other categories supplied 37% of the increase.",
    watch:
      "If iPhone sales slow, how much revenue can Services and the other products add? Track their dollar growth separately.",
    chart: "Revenue by source",
    unit: "$ billions",
    labels: ["iPhone", "Everything else"],
    bars: [
      [44.582, 54.252],
      [49.454, 55.165],
    ],
    math: "The iPhone added $9.67bn out of $15.381bn in total growth. Dividing those amounts gives 62.9% of the increase.",
    source: "320193/000032019326000020/aapl-20260627.htm",
    section: "Products and services performance",
  },
};
for (const item of Object.values(studies)) if (!item.link) item.link = sec + item.source;
