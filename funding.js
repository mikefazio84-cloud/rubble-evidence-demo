// These notes use the dates of the company reports. Borrowing capacity and cash are different.
export const funding = {
  DAR: {
    title: "Darling could borrow enough to cover the payment.",
    body: "Darling owed $500 million by April 15, 2027. It had $116 million in cash it could use. That left a gap of $384 million. Its lenders had agreed to let it borrow up to another $1.12 billion.",
    issue:
      "Darling said it was meeting its lenders’ conditions. Borrowing would let it pay the old debt by taking on a new one. The company hadn’t decided how it would pay.",
    watch:
      "Did Darling arrange a new loan? How much will it cost, and can the company still borrow what it needs?",
    figures: [
      ["Cash it could use", 116],
      ["Debt due in April 2027", 500],
      ["Money it could still borrow", 1120],
    ],
    section: "Darling’s debt and borrowing terms",
    next: {
      date: "Aug 7, 2026",
      title: "Darling still had time to decide how to pay.",
      body: "The debt was still due in April 2027. Darling listed it as long-term debt on July 4 because it could borrow enough under an existing agreement to replace it. The report did not say it had done so.",
      url: "https://www.sec.gov/Archives/edgar/data/916540/000091654026000023/dar-20260704.htm",
      label: "Read how Darling described the debt",
    },
  },
  AAL: {
    title: "Nearly a third of American’s available money was credit it could borrow.",
    body: "American said it could draw on $11.28 billion. It held $7.77 billion in cash and short-term investments. The other $3.51 billion was money its lenders had agreed to lend it.",
    issue:
      "American pledged assets to secure some loans. If those assets lose value, lenders can ask for more assets or demand repayment.",
    watch:
      "As fuel bills and loan payments come due, how much cash does the airline have left? How much can it still borrow?",
    figures: [
      ["Cash and short-term investments", 7770],
      ["Money it could still borrow", 3510],
      ["Money set aside for specific uses", 709],
    ],
    section: "American’s cash and borrowing agreements",
    detail:
      "American left $709 million out of the $11.28 billion total because it could only use that money for specific purposes.",
  },
  NKE: {
    title: "Nike had enough cash for its next debt payments.",
    body: "Nike had about $6.90 billion in cash and investments it could turn into cash almost immediately. It owed $2 billion on long-term loans within the next year. It also held $1.47 billion in other short-term investments.",
    issue:
      "Those loan payments were only part of the $11.41 billion Nike owed within a year. Employees and suppliers also need to be paid. At the time of the report, Nike had not drawn on the extra money its banks had agreed to lend.",
    watch:
      "Is Nike bringing in enough cash to pay those bills? Has it started using the money its banks offered?",
    figures: [
      ["Cash and cash equivalents", 6903],
      ["Other short-term investments", 1465],
      ["Long-term debt due within a year", 2000],
    ],
    section: "Nike’s debts and borrowing agreements",
  },
  NVDA: {
    title: "NVIDIA reported no short-term debt. It still had bills to pay.",
    body: "NVIDIA had $29.09 billion in cash and investments it could quickly turn into cash, plus $24.42 billion in bonds and similar investments it could sell. Together that was $53.51 billion. It owed $54.36 billion in bills and other payments within a year.",
    issue:
      "Those bills come due at different times. Customers also pay NVIDIA throughout the year. The company held another $44.22 billion in stocks, whose value can fall.",
    watch:
      "Does cash from customers arrive fast enough to meet the bills without selling investments?",
    figures: [
      ["Cash and cash equivalents", 29089],
      ["Bonds and similar investments it could sell", 24423],
      ["Stocks it could sell", 44219],
    ],
    section: "NVIDIA’s balance sheet",
  },
  AAPL: {
    title: "Apple had more cash than it owed on debt due within a year.",
    body: "Apple had $39.54 billion in cash and investments it could turn into cash almost immediately. It held another $22.86 billion in investments it could sell soon. About $13 billion in debt was due within a year.",
    issue:
      "That $13 billion covers only borrowing. Add suppliers and other bills and the amount due within a year rises to $149.33 billion. Apple also collects money from customers during the year.",
    watch:
      "How much cash does Apple spend buying back its own shares? Does it borrow more as its bills come due?",
    figures: [
      ["Cash and cash equivalents", 39544],
      ["Other investments it could sell soon", 22855],
      ["Debt due within a year", 13004],
    ],
    section: "Apple’s balance sheet",
  },
  TSLA: {
    title: "Tesla had more cash and short-term investments than it owed within a year.",
    body: "Tesla had $43.52 billion in cash and short-term investments. Its bills due within a year came to $35.43 billion, including $1.42 billion in debt and lease payments.",
    issue:
      "Tesla also spends money on factories and equipment. Those projects can use some of the money available to pay bills.",
    watch:
      "How much cash does Tesla have left after paying for factories and equipment? Is that amount growing or shrinking?",
    figures: [
      ["Cash and cash equivalents", 15219],
      ["Short-term investments", 28305],
      ["Debt and finance leases due within a year", 1418],
    ],
    section: "Tesla’s balance sheet",
  },
};
